import type { Config, Context } from '@netlify/functions'
import { apiError, json, requireMethod } from './_shared/api.mts'
import { getAvailability } from './_shared/availability.mts'
import { parseDate, parsePositiveInteger } from './_shared/validation.mts'

export default async (request: Request, _context: Context) => {
  try {
    requireMethod(request, 'GET')
    const url = new URL(request.url)
    const serviceId = url.searchParams.get('serviceId')?.trim()
    const staffId = url.searchParams.get('staffId')?.trim()
    if (!serviceId || !staffId) return json({ error: { code: 'invalid_request', message: 'Choose a service and staff member.' } }, 400)
    return json(await getAvailability({
      serviceId,
      staffId,
      date: parseDate(url.searchParams.get('date')),
      durationMinutes: parsePositiveInteger(url.searchParams.get('durationMinutes'), 'durationMinutes'),
    }))
  } catch (error) {
    return apiError(error)
  }
}

export const config: Config = { path: '/api/booking/availability', method: ['GET'] }
