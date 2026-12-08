import Stripe from 'stripe'
import type { Config, Context } from '@netlify/functions'
import { apiError, json, requireMethod } from './_shared/api.mts'
import { withTransaction } from './_shared/database.mts'
import { syncConfirmedBookingCalendar } from './_shared/bookings.mts'
import { dispatchOutbox, enqueueBookingMail, type ConfirmedBookingMail } from './_shared/mail-outbox.mts'
import { expectedStripeAccountId, requiredEnv } from './_shared/runtime.mts'

let verifiedStripeAccount: Promise<void> | undefined

async function verifyStripeAccount(stripe: Stripe) {
  if (!verifiedStripeAccount) {
    verifiedStripeAccount = (async () => {
      const expectedAccountId = expectedStripeAccountId()
      const account = await stripe.accounts.retrieve(expectedAccountId)
      if (account.id !== expectedAccountId) throw new Error('Stripe account binding mismatch')
    })()
  }
  await verifiedStripeAccount
}

type BookingRow = ConfirmedBookingMail & { amount_cents: number; currency: string; status: string }

export function isNativePaidSession(session: Stripe.Checkout.Session, booking: BookingRow) {
  return session.payment_status === 'paid'
    && session.client_reference_id === booking.id
    && session.metadata?.booking_id === booking.id
    && session.amount_total === booking.amount_cents
    && session.currency?.toLowerCase() === booking.currency.toLowerCase()
}

export default async (request: Request, _context: Context) => {
  try {
    requireMethod(request, 'POST')
    const signature = request.headers.get('stripe-signature')
    if (!signature) return json({ error: { code: 'invalid_webhook', message: 'Missing webhook signature.' } }, 400)
    const stripe = new Stripe(requiredEnv('STRIPE_SECRET_KEY'))
    const event = stripe.webhooks.constructEvent(await request.text(), signature, requiredEnv('STRIPE_WEBHOOK_SECRET'))
    await verifyStripeAccount(stripe)
    const expectedAccount = expectedStripeAccountId()
    if (event.account && event.account !== expectedAccount) return json({ error: { code: 'invalid_webhook', message: 'Webhook account does not match this service.' } }, 400)
    let bookingIdForDispatch: string | undefined
    await withTransaction(async (client) => {
      const seen = await client.query<{ id: string }>('SELECT id FROM stripe_webhook_events WHERE id=$1', [event.id])
      if (seen.rows[0]) {
        if (event.type === 'checkout.session.completed') bookingIdForDispatch = (event.data.object as Stripe.Checkout.Session).metadata?.booking_id
        return
      }
      await client.query('INSERT INTO stripe_webhook_events (id,event_type) VALUES ($1,$2)', [event.id, event.type])
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session
        const bookingId = session.metadata?.booking_id
        if (!bookingId || session.client_reference_id !== bookingId) throw new Error('Stripe session does not identify a native booking')
        const booking = await client.query<BookingRow>(
          `SELECT reservation.id, reservation.customer_name AS "customerName", reservation.customer_email AS "customerEmail",
                  reservation.customer_phone AS "customerPhone", reservation.customer_notes AS "customerNotes",
                  reservation.starts_at AS "startsAt", reservation.ends_at AS "endsAt", reservation.amount_cents, reservation.currency,
                  reservation.status, service.name AS "serviceName"
           FROM stripe_checkout_sessions checkout
           JOIN booking_reservations reservation ON reservation.id = checkout.booking_id
           JOIN studio_services service ON service.id = reservation.service_id
           WHERE checkout.id=$1 AND checkout.booking_id=$2 FOR UPDATE`,
          [session.id, bookingId],
        )
        if (!booking.rows[0] || !isNativePaidSession(session, booking.rows[0])) throw new Error('Stripe session does not match the native booking')
        const confirmed = await client.query<{ id: string }>(
          `UPDATE booking_reservations SET status='confirmed', hold_expires_at=NULL, updated_at=NOW()
           WHERE id=$1 AND status IN ('hold','expired') RETURNING id`,
          [bookingId],
        )
        // A late paid event is never silently discarded. If a conflicting hold
        // exists, the exclusion constraint fails and Stripe retries this event.
        if (!confirmed.rows[0] && booking.rows[0].status !== 'confirmed') throw new Error('Paid booking could not be confirmed')
        await client.query("UPDATE stripe_checkout_sessions SET payment_status='paid', updated_at=NOW() WHERE id=$1", [session.id])
        await enqueueBookingMail(client, booking.rows[0])
        bookingIdForDispatch = bookingId
      }
      if (event.type === 'checkout.session.expired') {
        const session = event.data.object as Stripe.Checkout.Session
        await client.query("UPDATE booking_reservations SET status='expired', updated_at=NOW() WHERE id=(SELECT booking_id FROM stripe_checkout_sessions WHERE id=$1) AND status='hold'", [session.id])
        await client.query("UPDATE stripe_checkout_sessions SET payment_status='expired', updated_at=NOW() WHERE id=$1", [session.id])
      }
      await client.query('UPDATE stripe_webhook_events SET processed_at=NOW() WHERE id=$1', [event.id])
    })
    if (bookingIdForDispatch) {
      // This deterministic PUT is intentionally outside the database
      // transaction. Replayed Stripe events repeat it if a post-commit
      // calendar delivery failed, while the outbox prevents duplicate mail.
      await syncConfirmedBookingCalendar(bookingIdForDispatch)
      await dispatchOutbox({ limit: 2, entity: { type: 'booking', id: bookingIdForDispatch } })
    }
    return json({ received: true })
  } catch (error) { return apiError(error) }
}

export const config: Config = { path: '/api/stripe/webhook', method: ['POST'] }
