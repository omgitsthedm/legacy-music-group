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

export function expectedStripeAccountId() {
  const accountId = requiredEnv('STRIPE_EXPECTED_ACCOUNT_ID')
  if (!/^acct_[A-Za-z0-9]+$/.test(accountId)) throw new ApiError(503, 'service_configuration_unavailable', 'This service is being configured. Please contact the studio.')
  return accountId
}

export type MailConfiguration = {
  apiKey: string
  from: string
  replyTo: string
  operatorRecipients: string[]
}

export type MailDeliveryAttempt =
  | { state: 'accepted'; providerMessageId: string }
  | { state: 'unknown' }
  | { state: 'rejected' }

function optionalEnv(name: string) {
  const value = Netlify.env.get(name)?.trim()
  return value || undefined
}

/**
 * Mail configuration is intentionally optional at dispatch time. A completed
 * booking or inquiry stays in the durable outbox until all mail settings are
 * present; callers must never treat a missing sender as a delivered message.
 */
export function mailConfigurationFrom(read: (name: string) => string | undefined): MailConfiguration | undefined {
  const apiKey = read('RESEND_API_KEY')?.trim()
  const from = read('LEGACY_NOTIFICATION_FROM')?.trim()
  const replyTo = read('LEGACY_REPLY_TO')?.trim()
  const operatorRecipients = read('LEGACY_NOTIFICATION_TO')?.trim()
    ?.split(',')
    .map((address) => address.trim())
    .filter(Boolean)
  if (!apiKey || !from || !replyTo || !operatorRecipients?.length) return undefined
  return { apiKey, from, replyTo, operatorRecipients }
}

export function mailConfiguration(): MailConfiguration | undefined {
  return mailConfigurationFrom(optionalEnv)
}

/**
 * Resend keys make a later retry safe when a network timeout leaves the first
 * attempt's result unknown. Never generate a key at send time: it is stored in
 * the outbox before a provider request is attempted.
 */
export async function sendResendEmail(
  configuration: MailConfiguration,
  input: { to: string[]; subject: string; html: string; idempotencyKey: string },
  request: typeof fetch = fetch,
): Promise<MailDeliveryAttempt> {
  let response: Response
  try {
    response = await request('https://api.resend.com/emails', {
    method: 'POST',
      headers: { authorization: `Bearer ${configuration.apiKey}`, 'content-type': 'application/json', 'idempotency-key': input.idempotencyKey },
      body: JSON.stringify({ from: configuration.from, to: input.to, reply_to: configuration.replyTo, subject: input.subject, html: input.html }),
    })
  } catch {
    return { state: 'unknown' }
  }
  if (!response.ok) return response.status === 408 || response.status === 429 || response.status >= 500 ? { state: 'unknown' } : { state: 'rejected' }
  try {
    const result = await response.json() as { id?: string }
    return result.id ? { state: 'accepted', providerMessageId: result.id } : { state: 'unknown' }
  } catch {
    return { state: 'unknown' }
  }
}
