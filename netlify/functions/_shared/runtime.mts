import { ApiError } from './api.mts'

export function requiredEnv(name: string) {
  const value = Netlify.env.get(name)
  if (!value) throw new ApiError(503, 'service_configuration_unavailable', 'This service is being configured. Please contact the studio.')
  return value
}

export function requiredHttpsUrl(name: string) {
  const value = requiredEnv(name)
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:') throw new Error('not HTTPS')
    return url
  } catch {
    throw new ApiError(503, 'service_configuration_unavailable', 'This service is being configured. Please contact the studio.')
  }
}

export async function sendResendEmail(input: { to: string; subject: string; html: string; idempotencyKey: string }) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${requiredEnv('RESEND_API_KEY')}`, 'content-type': 'application/json', 'idempotency-key': input.idempotencyKey },
    body: JSON.stringify({ from: requiredEnv('LEGACY_NOTIFICATION_FROM'), to: [input.to], reply_to: requiredEnv('LEGACY_REPLY_TO'), subject: input.subject, html: input.html }),
  })
  if (!response.ok) throw new ApiError(502, 'notification_unavailable', 'Your message was saved, but delivery could not be confirmed. Please call the studio.')
  const result = await response.json() as { id?: string }
  if (!result.id) throw new ApiError(502, 'notification_unavailable', 'Your message was saved, but delivery could not be confirmed. Please call the studio.')
  return result.id
}
