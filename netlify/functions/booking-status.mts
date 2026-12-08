import type { Config, Context } from '@netlify/functions'
import { ApiError, apiError, json, requireMethod } from './_shared/api.mts'
import { databaseClient } from './_shared/database.mts'

// A Checkout session ID is an unguessable receipt token. Only the public session
// summary is returned; names, email, phone, notes, credentials and payment data
// remain inside the authenticated studio dashboard.
export default async (request: Request, _context: Context) => {
  try {
    requireMethod(request, 'GET')
    const sessionId = new URL(request.url).searchParams.get('session_id') ?? ''
    if (!/^cs_(live|test)_[A-Za-z0-9]{12,250}$/.test(sessionId)) throw new ApiError(400, 'invalid_session', 'Use the confirmation link from your checkout.')
    const client = await databaseClient()
    try {
      const result = await client.query<{
        status: string; payment_status: string; service_name: string; staff_name: string;
        starts_at: Date; duration_minutes: number;
      }>(`SELECT booking.status, checkout.payment_status, service.name AS service_name,
          staff.display_name AS staff_name, booking.starts_at,
          (EXTRACT(EPOCH FROM (booking.ends_at-booking.starts_at))/60)::int AS duration_minutes
        FROM stripe_checkout_sessions checkout
        JOIN booking_reservations booking ON booking.id=checkout.booking_id
        JOIN studio_services service ON service.id=booking.service_id
        JOIN studio_staff staff ON staff.id=booking.staff_id
        WHERE checkout.id=$1`, [sessionId])
      const booking = result.rows[0]
      if (!booking) throw new ApiError(404, 'session_not_found', 'We could not find this checkout. Contact the studio before starting another payment.')
      if (booking.status === 'cancelled') throw new ApiError(409, 'booking_cancelled', 'This booking has been cancelled. Contact the studio about any payment.')
      const status = booking.status === 'confirmed' && booking.payment_status === 'paid' ? 'paid'
        : booking.status === 'expired' || booking.payment_status === 'expired' ? 'expired'
        : booking.payment_status === 'failed' ? 'failed' : 'pending'
      return json({ status, booking: { serviceName: booking.service_name, staffName: booking.staff_name, startIso: new Date(booking.starts_at).toISOString(), durationMinutes: booking.duration_minutes } })
    } finally { client.release() }
  } catch (error) { return apiError(error) }
}

export const config: Config = { path: '/api/booking/status', method: ['GET'], rateLimit: { aggregateBy: 'ip', windowSize: 60, windowLimit: 60 } }
