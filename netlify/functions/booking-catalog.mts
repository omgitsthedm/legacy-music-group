import type { Config, Context } from '@netlify/functions'
import { apiError, json, requireMethod } from './_shared/api.mts'
import { getBookingCatalog } from './_shared/catalog.mts'

export default async (request: Request, _context: Context) => {
  try {
    requireMethod(request, 'GET')
    return json(await getBookingCatalog())
  } catch (error) {
    return apiError(error)
  }
}

export const config: Config = { path: '/api/booking/catalog', method: ['GET'] }
