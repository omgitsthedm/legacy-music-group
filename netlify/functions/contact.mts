import type { Config, Context } from '@netlify/functions'
import { ApiError, apiError, json, readJson, requireMethod } from './_shared/api.mts'
import { withTransaction } from './_shared/database.mts'
import { dispatchOutbox, enqueueContactMail } from './_shared/mail-outbox.mts'
import { newRecordId, parseContact, requestHash, requireIdempotencyKey } from './_shared/validation.mts'

export default async (request: Request, _context: Context) => {
  try {
    requireMethod(request, 'POST')
    const input = parseContact(await readJson(request))
    const idempotencyKey = requireIdempotencyKey(request)
    const payloadHash = requestHash(input)
    const submission = await withTransaction(async (client) => {
      const existing = await client.query<{ id: string; request_hash: string; notification_state: string }>('SELECT id,request_hash,notification_state FROM contact_submissions WHERE idempotency_key = $1', [idempotencyKey])
      if (existing.rows[0]) {
        if (existing.rows[0].request_hash !== payloadHash) throw new ApiError(409, 'idempotency_conflict', 'This request key was already used for different contact details.')
        return { ...existing.rows[0], existing: true }
      }
      const id = newRecordId()
      await client.query(`INSERT INTO contact_submissions (id,idempotency_key,request_hash,name,email,phone,message,notification_state) VALUES ($1,$2,$3,$4,$5,$6,$7,'pending')`, [id, idempotencyKey, payloadHash, input.name, input.email, input.phone ?? null, input.message])
      await enqueueContactMail(client, { id, name: input.name, email: input.email, phone: input.phone, message: input.message })
      return { id, notification_state: 'pending', existing: false }
    })
    // Missing mail configuration, a timeout, or an existing replay are all
    // truthful pending states. The durable outbox and hourly recovery own
    // delivery; the inquiry itself has already been safely recorded.
    const delivery = await dispatchOutbox({ limit: 1, entity: { type: 'contact', id: submission.id } })
    const notificationState = delivery.accepted || submission.notification_state === 'accepted' ? 'accepted' : 'pending'
    return json({
      id: submission.id,
      accepted: true,
      notificationState,
      message: notificationState === 'accepted'
        ? 'Thanks — your message is saved with the studio.'
        : 'Your message is saved. Email notification is pending; please call the studio if you need a quick answer.',
    }, submission.existing ? 200 : 201)
  } catch (error) {
    return apiError(error)
  }
}

export const config: Config = { path: '/api/contact', method: ['POST'], rateLimit: { aggregateBy: 'ip', windowSize: 60, windowLimit: 5 } }
