import Stripe from 'stripe'
import { ApiError } from './api.mts'
import { bookingSettings, withTransaction } from './database.mts'
import { requiredEnv, requiredHttpsUrl } from './runtime.mts'
import type { CheckoutInput } from './contracts.mts'
import { newRecordId } from './validation.mts'

type HeldBooking = { id: string; priceCents: number; currency: string; serviceName: string; holdExpiresAt: Date; existingCheckoutUrl?: string; existingSessionId?: string }

function stripeClient() {
  return new Stripe(requiredEnv('STRIPE_SECRET_KEY'))
}

export async function createBookingCheckout(input: CheckoutInput, idempotencyKey: string, requestHash: string) {
  const held = await withTransaction(async (client): Promise<HeldBooking> => {
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [idempotencyKey])
    const existing = await client.query<{ id: string; request_hash: string; price_cents: number; currency: string; service_name: string; hold_expires_at: Date; checkout_url: string | null; session_id: string | null }>(
      `SELECT reservation.id, reservation.request_hash, reservation.amount_cents AS price_cents, reservation.currency,
              service.name AS service_name, reservation.hold_expires_at, session.checkout_url, session.id AS session_id
       FROM booking_reservations reservation
       JOIN studio_services service ON service.id = reservation.service_id
       LEFT JOIN stripe_checkout_sessions session ON session.booking_id = reservation.id
       WHERE reservation.idempotency_key = $1`, [idempotencyKey],
    )
    if (existing.rows[0]) {
      const row = existing.rows[0]
      if (row.request_hash !== requestHash) throw new ApiError(409, 'idempotency_conflict', 'This request key was already used for different booking details.')
      if (!row.hold_expires_at || row.hold_expires_at <= new Date()) throw new ApiError(409, 'checkout_expired', 'This payment hold has expired. Choose availability again.')
      return { id: row.id, priceCents: row.price_cents, currency: row.currency, serviceName: row.service_name, holdExpiresAt: row.hold_expires_at, ...(row.checkout_url && row.session_id ? { existingCheckoutUrl: row.checkout_url, existingSessionId: row.session_id } : {}) }
    }

    const settings = await bookingSettings(client)
    const requestedStart = new Date(input.startIso)
    const earliest = Date.now() + settings.minPriorBookingSeconds * 1000
    const latest = Date.now() + settings.maxDaysForBooking * 86_400_000
    if (requestedStart.valueOf() < earliest || requestedStart.valueOf() > latest) throw new ApiError(409, 'unavailable', 'That session time is outside the current booking window.')
    const candidates = await client.query<{ option_id: string; staff_id: string; price_cents: number; currency: string; service_name: string }>(
      `SELECT option.id AS option_id, option.staff_id, option.price_cents, option.currency, service.name AS service_name
       FROM staff_service_options option
       JOIN studio_services service ON service.id = option.service_id
       JOIN studio_staff staff ON staff.id = option.staff_id
       WHERE option.service_id = $1 AND option.duration_minutes = $2 AND option.active = TRUE AND service.active = TRUE AND staff.active = TRUE
         AND ($3 = 'any' OR option.staff_id = $3)
       ORDER BY option.staff_id
       FOR UPDATE`, [input.serviceId, input.durationMinutes, input.staffId],
    )
    if (!candidates.rows.length) throw new ApiError(409, 'unavailable', 'That service option is no longer available.')
    const start = new Date(input.startIso)
    const end = new Date(start.valueOf() + input.durationMinutes * 60_000)
    for (const candidate of candidates.rows) {
      const withinHours = await client.query(
        `SELECT 1 FROM staff_weekly_hours hours
         WHERE hours.staff_id = $1
           AND hours.weekday = EXTRACT(DOW FROM ($2::timestamptz AT TIME ZONE $3))
           AND ($2::timestamptz AT TIME ZONE $3)::time >= hours.starts_at
           AND ($4::timestamptz AT TIME ZONE $3)::time <= hours.ends_at`,
        [candidate.staff_id, start.toISOString(), settings.timezone, end.toISOString()],
      )
      if (!withinHours.rows.length) continue
      const timeOff = await client.query(
        `SELECT 1 FROM staff_time_off WHERE (staff_id IS NULL OR staff_id = $1)
         AND tstzrange(starts_at, ends_at, '[)') && tstzrange($2::timestamptz, $3::timestamptz, '[)') LIMIT 1`,
        [candidate.staff_id, start.toISOString(), end.toISOString()],
      )
      if (timeOff.rows.length) continue
      const id = newRecordId()
      try {
        const inserted = await client.query<{ hold_expires_at: Date }>(
          `INSERT INTO booking_reservations
            (id, staff_id, service_id, service_option_id, customer_name, customer_email, customer_phone, customer_notes, starts_at, ends_at, status, hold_expires_at, idempotency_key, request_hash, amount_cents, currency)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'hold',NOW() + make_interval(mins => $11),$12,$13,$14,$15)
           RETURNING hold_expires_at`,
          [id, candidate.staff_id, input.serviceId, candidate.option_id, input.customer.name, input.customer.email, input.customer.phone ?? null, input.customer.notes ?? null, start.toISOString(), end.toISOString(), settings.checkoutHoldMinutes, idempotencyKey, requestHash, candidate.price_cents, candidate.currency],
        )
        return { id, priceCents: candidate.price_cents, currency: candidate.currency, serviceName: candidate.service_name, holdExpiresAt: inserted.rows[0].hold_expires_at }
      } catch (error: unknown) {
        if (typeof error === 'object' && error && 'code' in error && error.code === '23P01') continue
        throw error
      }
    }
    throw new ApiError(409, 'unavailable', 'That session time is no longer available.')
  })

  if (held.existingCheckoutUrl && held.existingSessionId) return { bookingId: held.id, sessionId: held.existingSessionId, checkoutUrl: held.existingCheckoutUrl }
  const siteUrl = requiredHttpsUrl('PUBLIC_SITE_URL')
  const stripe = stripeClient()
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: input.customer.email,
    client_reference_id: held.id,
    success_url: new URL('/booking/confirmation?session_id={CHECKOUT_SESSION_ID}', siteUrl).toString(),
    cancel_url: new URL('/booking', siteUrl).toString(),
    expires_at: Math.floor(held.holdExpiresAt.valueOf() / 1000),
    line_items: [{ price_data: { currency: held.currency.toLowerCase(), unit_amount: held.priceCents, product_data: { name: held.serviceName } }, quantity: 1 }],
    metadata: { booking_id: held.id },
  }, { idempotencyKey })
  if (!session.url) throw new ApiError(502, 'checkout_unavailable', 'The payment service did not return a checkout URL.')
  await withTransaction(async (client) => {
    await client.query(
      `INSERT INTO stripe_checkout_sessions (id, booking_id, checkout_url, expires_at)
       VALUES ($1,$2,$3,to_timestamp($4))
       ON CONFLICT (booking_id) DO NOTHING`,
      [session.id, held.id, session.url, session.expires_at],
    )
  })
  return { bookingId: held.id, sessionId: session.id, checkoutUrl: session.url }
}
