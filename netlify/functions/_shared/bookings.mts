import Stripe from 'stripe'
import { ApiError } from './api.mts'
import { bookingSettings, expireHolds, withTransaction } from './database.mts'
import { requiredEnv, requiredHttpsUrl } from './runtime.mts'
import type { CheckoutInput } from './contracts.mts'
import { newRecordId } from './validation.mts'
import { calendarBusyIntervals, excludeBusySlots, type BusyInterval } from './google-calendar.mts'
export { syncConfirmedBookingCalendar } from './google-calendar.mts'

type HeldBooking = { id: string; priceCents: number; currency: string; serviceName: string; holdExpiresAt: Date; existingCheckoutUrl?: string; existingSessionId?: string }

export function checkoutHoldMinutes(minutes: number) { return Math.max(minutes, 35) }

export function expectedStripeAccountMatches(actualAccountId: string, expectedAccountId: string) {
  return Boolean(actualAccountId) && actualAccountId === expectedAccountId
}

export function bookingHoldRemainsReserved(input: { holdExpiresAt: Date; stripePaymentStatus?: string | null }, now = new Date()) {
  return input.holdExpiresAt > now || input.stripePaymentStatus === 'open' || input.stripePaymentStatus === 'paid'
}

type CalendarBusyReader = (input: { staffIds: string[]; startIso: string; endIso: string }) => Promise<{ busyByStaff: Map<string, BusyInterval[]>; blockedStaffIds: Set<string> }>
export type CalendarBookingCheck = 'available' | 'busy' | 'provider_unavailable'

export async function canBookCalendar(input: { staffId: string; startIso: string; durationMinutes: number }, readBusy: CalendarBusyReader = calendarBusyIntervals): Promise<CalendarBookingCheck> {
  const endIso = new Date(new Date(input.startIso).valueOf() + input.durationMinutes * 60_000).toISOString()
  const calendar = await readBusy({ staffIds: [input.staffId], startIso: input.startIso, endIso })
  if (calendar.blockedStaffIds.has(input.staffId)) return 'provider_unavailable'
  return excludeBusySlots([{ staffId: input.staffId, startIso: input.startIso }], calendar.busyByStaff, input.durationMinutes).length ? 'available' : 'busy'
}

let verifiedStripeAccountUntil = 0

async function verifiedStripeClient() {
  const stripe = stripeClient()
  if (Date.now() < verifiedStripeAccountUntil) return stripe
  const account = await stripe.accounts.retrieveCurrent()
  if (!expectedStripeAccountMatches(account.id, requiredEnv('STRIPE_EXPECTED_ACCOUNT_ID'))) throw new ApiError(503, 'payment_configuration_unavailable', 'Online payment is being configured. Please contact the studio.')
  verifiedStripeAccountUntil = Date.now() + 5 * 60_000
  return stripe
}

export function bookingCheckoutSessionParams(input: { customerEmail: string; bookingId: string; holdExpiresAt: Date; priceCents: number; currency: string; serviceName: string; siteUrl: URL }): Stripe.Checkout.SessionCreateParams {
  return {
    mode: 'payment',
    allowed_payment_method_types: ['card'],
    customer_email: input.customerEmail,
    client_reference_id: input.bookingId,
    success_url: new URL('/booking/confirmation?session_id={CHECKOUT_SESSION_ID}', input.siteUrl).toString(),
    cancel_url: new URL('/book', input.siteUrl).toString(),
    expires_at: Math.floor(input.holdExpiresAt.valueOf() / 1000),
    line_items: [{ price_data: { currency: input.currency.toLowerCase(), unit_amount: input.priceCents, product_data: { name: input.serviceName } }, quantity: 1 }],
    metadata: { booking_id: input.bookingId },
  }
}

function stripeClient() {
  return new Stripe(requiredEnv('STRIPE_SECRET_KEY'))
}

export async function createBookingCheckout(input: CheckoutInput, idempotencyKey: string, requestHash: string) {
  const stripe = await verifiedStripeClient()
  const held = await withTransaction(async (client): Promise<HeldBooking> => {
    await expireHolds(client)
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [idempotencyKey])
    const existing = await client.query<{ id: string; request_hash: string; price_cents: number; currency: string; service_name: string; hold_expires_at: Date; checkout_url: string | null; session_id: string | null; payment_status: string | null }>(
      `SELECT reservation.id, reservation.request_hash, reservation.amount_cents AS price_cents, reservation.currency,
              service.name AS service_name, reservation.hold_expires_at, session.checkout_url, session.id AS session_id, session.payment_status
       FROM booking_reservations reservation
       JOIN studio_services service ON service.id = reservation.service_id
       LEFT JOIN stripe_checkout_sessions session ON session.booking_id = reservation.id
       WHERE reservation.idempotency_key = $1`, [idempotencyKey],
    )
    if (existing.rows[0]) {
      const row = existing.rows[0]
      if (row.request_hash !== requestHash) throw new ApiError(409, 'idempotency_conflict', 'This request key was already used for different booking details.')
      if (!row.hold_expires_at || !bookingHoldRemainsReserved({ holdExpiresAt: row.hold_expires_at, stripePaymentStatus: row.payment_status })) throw new ApiError(409, 'checkout_expired', 'This payment hold has expired. Choose availability again.')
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
    let calendarProviderUnavailable = false
    for (const candidate of candidates.rows) {
      const withinHours = await client.query(
        `WITH requested AS (
           SELECT ($2::timestamptz AT TIME ZONE $3) AS local_starts_at,
                  ($4::timestamptz AT TIME ZONE $3) AS local_ends_at
         ), windows AS (
           SELECT hours.id, hours.staff_id,
             CASE WHEN hours.weekday = EXTRACT(DOW FROM requested.local_starts_at)
               THEN requested.local_starts_at::date ELSE requested.local_starts_at::date - 1 END AS source_date,
             CASE WHEN hours.weekday = EXTRACT(DOW FROM requested.local_starts_at)
               THEN requested.local_starts_at::date + hours.starts_at
               ELSE requested.local_starts_at::date
             END AS starts_at,
             CASE WHEN hours.weekday = EXTRACT(DOW FROM requested.local_starts_at)
               THEN requested.local_starts_at::date + CASE WHEN hours.ends_next_day THEN 1 ELSE 0 END + hours.ends_at
               ELSE requested.local_starts_at::date + hours.ends_at
             END AS ends_at
           FROM staff_weekly_hours hours CROSS JOIN requested
           WHERE hours.staff_id = $1 AND hours.active = TRUE
             AND (hours.weekday = EXTRACT(DOW FROM requested.local_starts_at)
               OR (hours.ends_next_day = TRUE AND hours.weekday = EXTRACT(DOW FROM (requested.local_starts_at::date - 1))))
         )
         SELECT 1 FROM windows CROSS JOIN requested
         WHERE requested.local_starts_at >= windows.starts_at AND requested.local_ends_at <= windows.ends_at
           AND NOT EXISTS (
             SELECT 1 FROM staff_schedule_breaks break_time
             WHERE break_time.staff_weekly_hours_id = windows.id
               AND tsrange((windows.source_date + break_time.starts_at), (windows.source_date + break_time.ends_at), '[)')
                 && tsrange(requested.local_starts_at, requested.local_ends_at, '[)')
           )`,
        [candidate.staff_id, start.toISOString(), settings.timezone, end.toISOString()],
      )
      if (!withinHours.rows.length) continue
      const timeOff = await client.query(
        `SELECT 1 FROM staff_time_off WHERE (staff_id IS NULL OR staff_id = $1)
         AND tstzrange(starts_at, ends_at, '[)') && tstzrange($2::timestamptz, $3::timestamptz, '[)') LIMIT 1`,
        [candidate.staff_id, start.toISOString(), end.toISOString()],
      )
      if (timeOff.rows.length) continue
      const operatorBlock = await client.query(
        `SELECT 1 FROM operator_blocks WHERE (staff_id IS NULL OR staff_id = $1)
         AND tstzrange(starts_at, ends_at, '[)') && tstzrange($2::timestamptz, $3::timestamptz, '[)') LIMIT 1`,
        [candidate.staff_id, start.toISOString(), end.toISOString()],
      )
      if (operatorBlock.rows.length) continue
      const calendarCheck = await canBookCalendar({ staffId: candidate.staff_id, startIso: start.toISOString(), durationMinutes: input.durationMinutes })
      if (calendarCheck === 'provider_unavailable') { calendarProviderUnavailable = true; continue }
      if (calendarCheck === 'busy') continue
      const id = newRecordId()
      await client.query('SAVEPOINT booking_slot')
      try {
        const inserted = await client.query<{ hold_expires_at: Date }>(
          `INSERT INTO booking_reservations
            (id, staff_id, service_id, service_option_id, customer_name, customer_email, customer_phone, customer_notes, starts_at, ends_at, status, hold_expires_at, idempotency_key, request_hash, amount_cents, currency)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'hold',NOW() + make_interval(mins => $11),$12,$13,$14,$15)
           RETURNING hold_expires_at`,
          [id, candidate.staff_id, input.serviceId, candidate.option_id, input.customer.name, input.customer.email, input.customer.phone ?? null, input.customer.notes ?? null, start.toISOString(), end.toISOString(), checkoutHoldMinutes(settings.checkoutHoldMinutes), idempotencyKey, requestHash, candidate.price_cents, candidate.currency],
        )
        await client.query('RELEASE SAVEPOINT booking_slot')
        return { id, priceCents: candidate.price_cents, currency: candidate.currency, serviceName: candidate.service_name, holdExpiresAt: inserted.rows[0].hold_expires_at }
      } catch (error: unknown) {
        await client.query('ROLLBACK TO SAVEPOINT booking_slot')
        if (typeof error === 'object' && error && 'code' in error && error.code === '23P01') continue
        throw error
      }
    }
    if (calendarProviderUnavailable) throw new ApiError(503, 'booking_configuration_unavailable', 'Live calendar availability is being configured. Please contact the studio.')
    throw new ApiError(409, 'unavailable', 'That session time is no longer available.')
  })

  if (held.existingCheckoutUrl && held.existingSessionId) return { bookingId: held.id, sessionId: held.existingSessionId, checkoutUrl: held.existingCheckoutUrl }
  const siteUrl = requiredHttpsUrl('PUBLIC_SITE_URL')
  const session = await stripe.checkout.sessions.create(bookingCheckoutSessionParams({ customerEmail: input.customer.email, bookingId: held.id, holdExpiresAt: held.holdExpiresAt, priceCents: held.priceCents, currency: held.currency, serviceName: held.serviceName, siteUrl }), { idempotencyKey })
  if (!session.url) throw new ApiError(502, 'checkout_unavailable', 'The payment service did not return a checkout URL.')
  await withTransaction(async (client) => {
    await client.query(
      `INSERT INTO stripe_checkout_sessions (id, booking_id, checkout_url, expires_at)
       VALUES ($1,$2,$3,to_timestamp($4))
       ON CONFLICT (booking_id) DO NOTHING`,
      [session.id, held.id, session.url, session.expires_at],
    )
    await client.query(
      "UPDATE booking_reservations SET hold_expires_at=to_timestamp($2), updated_at=NOW() WHERE id=$1 AND status='hold'",
      [held.id, session.expires_at],
    )
  })
  return { bookingId: held.id, sessionId: session.id, checkoutUrl: session.url }
}
