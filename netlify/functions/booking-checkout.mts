import type { Config, Context } from '@netlify/functions'
import { apiError, json, readJson, requireMethod } from './_shared/api.mts'
import { createBookingCheckout } from './_shared/bookings.mts'
import { parseCheckout, requestHash, requireIdempotencyKey } from './_shared/validation.mts'

export default async (request: Request, _context: Context) => {
  try {
    requireMethod(request, 'POST')
    const input = parseCheckout(await readJson(request))
    const idempotencyKey = requireIdempotencyKey(request)
    return json(await createBookingCheckout(input, idempotencyKey, requestHash(input)), 201)
  } catch (error) {
    return apiError(error)
  }
}

export const config: Config = { path: '/api/booking/checkout', method: ['POST'], rateLimit: { aggregateBy: 'ip', windowSize: 60, windowLimit: 8 } }
