import { getDatabase } from '@netlify/database'
import { ApiError } from './api.mts'

export function database() {
  return getDatabase()
}

type QueryResult<Row> = { rows: Row[] }
export type DatabaseClient = {
  query<Row = Record<string, unknown>>(query: string, values?: readonly unknown[]): Promise<QueryResult<Row>>
  release(): void
}

type DatabasePool = { connect(): Promise<DatabaseClient> }

export async function databaseClient() {
  const pool = database().pool as unknown as DatabasePool
  return pool.connect()
}

export async function withTransaction<T>(operation: (client: DatabaseClient) => Promise<T>) {
  // Both documented Netlify drivers expose this node-postgres-compatible shape.
  const client = await databaseClient()
  try {
    await client.query('BEGIN')
    const result = await operation(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export type BookingSettings = {
  timezone: string
  slotIntervalMinutes: number
  checkoutHoldMinutes: number
  minPriorBookingSeconds: number
  maxDaysForBooking: number
}

export async function bookingSettings(client: Pick<DatabaseClient, 'query'>): Promise<BookingSettings> {
  const result = await client.query<{ key: string; value: unknown }>(
    "SELECT key, value FROM studio_settings WHERE key IN ('timezone', 'slot_interval_minutes', 'checkout_hold_minutes', 'min_prior_booking_seconds', 'max_days_for_booking')",
  )
  const settings = new Map(result.rows.map((row) => [row.key, row.value]))
  const timezone = settings.get('timezone')
  const slotIntervalMinutes = settings.get('slot_interval_minutes')
  const checkoutHoldMinutes = settings.get('checkout_hold_minutes')
  const minPriorBookingSeconds = settings.get('min_prior_booking_seconds')
  const maxDaysForBooking = settings.get('max_days_for_booking')
  if (typeof timezone !== 'string' || !timezone) throw new ApiError(503, 'booking_configuration_unavailable', 'Booking is being configured. Please contact the studio.')
  if (typeof slotIntervalMinutes !== 'number' || !Number.isInteger(slotIntervalMinutes) || slotIntervalMinutes <= 0) throw new ApiError(503, 'booking_configuration_unavailable', 'Booking is being configured. Please contact the studio.')
  if (typeof checkoutHoldMinutes !== 'number' || !Number.isInteger(checkoutHoldMinutes) || checkoutHoldMinutes < 30 || checkoutHoldMinutes > 1440) throw new ApiError(503, 'booking_configuration_unavailable', 'Booking is being configured. Please contact the studio.')
  if (typeof minPriorBookingSeconds !== 'number' || minPriorBookingSeconds < 0 || typeof maxDaysForBooking !== 'number' || !Number.isInteger(maxDaysForBooking) || maxDaysForBooking < 1) throw new ApiError(503, 'booking_configuration_unavailable', 'Booking is being configured. Please contact the studio.')
  return { timezone, slotIntervalMinutes, checkoutHoldMinutes, minPriorBookingSeconds, maxDaysForBooking }
}

export async function expireHolds(client: Pick<DatabaseClient, 'query'>) {
  await client.query(
    `UPDATE booking_reservations reservation
     SET status = 'expired', updated_at = NOW()
     WHERE reservation.status = 'hold'
       AND reservation.hold_expires_at <= NOW()
       AND NOT EXISTS (
         SELECT 1 FROM stripe_checkout_sessions session
         WHERE session.booking_id = reservation.id
           AND session.payment_status IN ('open', 'paid')
       )`,
  )
}
