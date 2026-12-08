import type { Config, Context } from '@netlify/functions'
import { dispatchOutbox } from './_shared/mail-outbox.mts'

// The scheduled invocation is deliberately hourly: the transactional paths
// dispatch their own new records, while this is only durable recovery.
export default async (_request: Request, _context: Context) => {
  await dispatchOutbox({ limit: 25 })
  return new Response(null, { status: 204 })
}

export const config: Config = { schedule: '@hourly' }
