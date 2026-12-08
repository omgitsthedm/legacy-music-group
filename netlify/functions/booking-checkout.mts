import type { Config, Context } from '@netlify/functions'
import { apiError, json, readJson, requireMethod } from './_shared/api.mts'
import { createBookingCheckout } from './_shared/bookings.mts'
import { parseCheckout, requestHash, requireIdempotencyKey } from './_shared/validation.mts'
import { ApiError } from './_shared/api.mts'

export default async (request: Request, _context: Context) => {
  try {
    requireMethod(request, 'POST')
    if (Netlify.env.get('LEGACY_CHECKOUT_ENABLED') !== 'true') throw new ApiError(503, 'booking_activation_pending', 'Online payment is being activated. Please call or email the studio to reserve your session.')
    const input = parseCheckout(await readJson(request))
    const idempotencyKey = requireIdempotencyKey(request)
    return json(await createBookingCheckout(input, idempotencyKey, requestHash(input)), 201)
  } catch (error) {
    return apiError(error)
  }
}

export const config: Config = { path: '/api/booking/checkout', method: ['POST'], rateLimit: { aggregateBy: 'ip', windowSize: 60, windowLimit: 8 } }
