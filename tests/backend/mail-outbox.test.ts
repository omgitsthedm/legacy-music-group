import assert from 'node:assert/strict'
import test from 'node:test'
import { bookingMailRecords, contactMailRecords } from '../../netlify/functions/_shared/mail-outbox.mts'
import { mailConfigurationFrom, sendResendEmail, type MailConfiguration } from '../../netlify/functions/_shared/runtime.mts'
import { isNativePaidSession } from '../../netlify/functions/stripe-webhook.mts'

const configuration: MailConfiguration = {
  apiKey: 'test-key',
  from: 'Legacy Music Group <booking@example.test>',
  replyTo: 'studio@example.test',
  operatorRecipients: ['operator@example.test'],
}

const booking = {
  id: '00000000-0000-4000-8000-000000000001',
  customerName: 'Fixture Artist',
  customerEmail: 'artist@example.test',
  serviceName: 'Studio Session',
  startsAt: '2027-02-03T18:00:00.000Z',
  endsAt: '2027-02-03T19:00:00.000Z',
}

test('a paid booking has exactly one deterministic operator notice and customer confirmation', () => {
  const first = bookingMailRecords(booking)
  const replay = bookingMailRecords(booking)
  assert.deepEqual(first.map((message) => message.idempotencyKey), [
    'booking:00000000-0000-4000-8000-000000000001:operator',
    'booking:00000000-0000-4000-8000-000000000001:customer',
  ])
  assert.deepEqual(replay.map((message) => message.idempotencyKey), first.map((message) => message.idempotencyKey))
  assert.equal(first[0].recipientKind, 'operator')
  assert.equal(first[1].recipientEmail, 'artist@example.test')
})

test('a contact submission only queues the operator notice', () => {
  const messages = contactMailRecords({
    id: '00000000-0000-4000-8000-000000000002', name: 'Fixture Artist', email: 'artist@example.test', message: 'Need studio time.',
  })
  assert.equal(messages.length, 1)
  assert.equal(messages[0].idempotencyKey, 'contact:00000000-0000-4000-8000-000000000002:operator')
  assert.equal(messages[0].recipientKind, 'operator')
})

test('incomplete mail configuration cannot turn a queued notification into a send', () => {
  assert.equal(mailConfigurationFrom((name) => name === 'RESEND_API_KEY' ? 'fixture-key' : undefined), undefined)
})

test('unknown provider outcomes retain the same key for a safe replay', async () => {
  const keys: string[] = []
  const timeout = async (_url: string | URL | Request, init?: RequestInit) => {
    keys.push(new Headers(init?.headers).get('idempotency-key') ?? '')
    throw new Error('fixture timeout')
  }
  const input = { to: ['artist@example.test'], subject: 'Fixture', html: '<p>Fixture</p>', idempotencyKey: 'booking:fixture:customer' }
  assert.deepEqual(await sendResendEmail(configuration, input, timeout), { state: 'unknown' })
  assert.deepEqual(await sendResendEmail(configuration, input, timeout), { state: 'unknown' })
  assert.deepEqual(keys, ['booking:fixture:customer', 'booking:fixture:customer'])
})

test('accepted provider response records the provider identifier', async () => {
  const accepted = await sendResendEmail(configuration, {
    to: ['artist@example.test'], subject: 'Fixture', html: '<p>Fixture</p>', idempotencyKey: 'contact:fixture:operator',
  }, async () => new Response(JSON.stringify({ id: 'email_fixture' }), { status: 200, headers: { 'content-type': 'application/json' } }))
  assert.deepEqual(accepted, { state: 'accepted', providerMessageId: 'email_fixture' })
})

test('only an exact paid native checkout session may confirm a booking', () => {
  const nativeBooking = { ...booking, amount_cents: 12500, currency: 'usd', status: 'hold' }
  const session = {
    payment_status: 'paid', client_reference_id: booking.id, metadata: { booking_id: booking.id }, amount_total: 12500, currency: 'usd',
  }
  assert.equal(isNativePaidSession(session as never, nativeBooking), true)
  assert.equal(isNativePaidSession({ ...session, amount_total: 1 } as never, nativeBooking), false)
  assert.equal(isNativePaidSession({ ...session, metadata: { booking_id: 'other-booking' } } as never, nativeBooking), false)
})
