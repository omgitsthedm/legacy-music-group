import type { Config, Context } from '@netlify/functions'
import { ApiError, apiError, json, readJson, requireMethod } from './_shared/api.mts'
import { withTransaction } from './_shared/database.mts'
import { requiredEnv, sendResendEmail } from './_shared/runtime.mts'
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
      return { id, notification_state: 'pending', existing: false }
    })
    if (submission.existing) return json({ id: submission.id, notificationState: submission.notification_state })
    const to = requiredEnv('LEGACY_NOTIFICATION_TO')
    const text = `<p><strong>${escapeHtml(input.name)}</strong> (${escapeHtml(input.email)}) sent an inquiry.</p><p>${escapeHtml(input.message).replace(/\n/g, '<br>')}</p>`
    const receipt = `<p>Legacy Music Group received your inquiry. The studio will follow up using this email address.</p>`
    const staffMessageId = await sendResendEmail({ to, subject: 'New Legacy Music Group inquiry', html: text, idempotencyKey: `${submission.id}:staff` })
    const customerMessageId = await sendResendEmail({ to: input.email, subject: 'Legacy Music Group received your inquiry', html: receipt, idempotencyKey: `${submission.id}:customer` })
    await withTransaction(async (client) => {
      await client.query(`UPDATE contact_submissions SET notification_state='accepted', notification_reference=$2, updated_at=NOW() WHERE id=$1`, [submission.id, `${staffMessageId},${customerMessageId}`])
    })
    return json({ id: submission.id, notificationState: 'accepted' }, 201)
  } catch (error) {
    return apiError(error)
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character] ?? character))
}

export const config: Config = { path: '/api/contact', method: ['POST'], rateLimit: { aggregateBy: 'ip', windowSize: 60, windowLimit: 5 } }
