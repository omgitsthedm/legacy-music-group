import type { Config, Context } from '@netlify/functions'
import { dispatchOutbox } from './_shared/mail-outbox.mts'

// Transactional paths dispatch newly queued mail. Recovery is intentionally
// infrequent and stays well inside Resend's 24-hour idempotency window.
export default async (_request: Request, _context: Context) => {
  await dispatchOutbox({ limit: 25 })
  return new Response(null, { status: 204 })
}

export const config: Config = { schedule: '0 */6 * * *' }
