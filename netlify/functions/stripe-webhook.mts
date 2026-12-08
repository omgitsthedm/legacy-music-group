import Stripe from 'stripe'
import type { Config, Context } from '@netlify/functions'
import { apiError, json, requireMethod } from './_shared/api.mts'
import { withTransaction } from './_shared/database.mts'
import { requiredEnv } from './_shared/runtime.mts'

export default async (request: Request, _context: Context) => {
  try {
    requireMethod(request, 'POST')
    const signature = request.headers.get('stripe-signature')
    if (!signature) return json({ error: { code: 'invalid_webhook', message: 'Missing webhook signature.' } }, 400)
    const stripe = new Stripe(requiredEnv('STRIPE_SECRET_KEY'))
    const event = stripe.webhooks.constructEvent(await request.text(), signature, requiredEnv('STRIPE_WEBHOOK_SECRET'))
    await withTransaction(async (client) => {
      const seen = await client.query<{ id: string }>('SELECT id FROM stripe_webhook_events WHERE id=$1', [event.id])
      if (seen.rows[0]) return
      await client.query('INSERT INTO stripe_webhook_events (id,event_type) VALUES ($1,$2)', [event.id, event.type])
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session
        const bookingId = session.metadata?.booking_id
        if (bookingId && session.payment_status === 'paid') {
          await client.query("UPDATE booking_reservations SET status='confirmed', hold_expires_at=NULL, updated_at=NOW() WHERE id=$1 AND status='hold'", [bookingId])
          await client.query("UPDATE stripe_checkout_sessions SET payment_status='paid', updated_at=NOW() WHERE id=$1", [session.id])
        }
      }
      if (event.type === 'checkout.session.expired') {
        const session = event.data.object as Stripe.Checkout.Session
        await client.query("UPDATE booking_reservations SET status='expired', updated_at=NOW() WHERE id=(SELECT booking_id FROM stripe_checkout_sessions WHERE id=$1) AND status='hold'", [session.id])
        await client.query("UPDATE stripe_checkout_sessions SET payment_status='expired', updated_at=NOW() WHERE id=$1", [session.id])
      }
      await client.query('UPDATE stripe_webhook_events SET processed_at=NOW() WHERE id=$1', [event.id])
    })
    return json({ received: true })
  } catch (error) { return apiError(error) }
}

export const config: Config = { path: '/api/stripe/webhook', method: ['POST'] }
