import assert from 'node:assert/strict'
import test from 'node:test'
import { ApiError } from '../../netlify/functions/_shared/api.mts'
import { parseCheckout, parseContact, requestHash } from '../../netlify/functions/_shared/validation.mts'

const futureStart = new Date(Date.now() + 86_400_000).toISOString()

test('booking fixture keeps customer notes and normalizes a timezone-aware slot', () => {
  const booking = parseCheckout({ customer: { name: 'Fixture Client', email: 'CLIENT@example.test', notes: 'Fixture note' }, serviceId: 'service-fixture', staffId: 'any', startIso: futureStart, durationMinutes: 60 })
  assert.equal(booking.customer.email, 'client@example.test')
  assert.equal(booking.customer.notes, 'Fixture note')
  assert.equal(booking.startIso, futureStart)
  assert.equal(requestHash(booking), requestHash(booking))
})

test('booking fixture rejects an unzoned or expired session', () => {
  assert.throws(() => parseCheckout({ customer: { name: 'Fixture', email: 'fixture@example.test' }, serviceId: 'service', staffId: 'any', startIso: '2030-01-01T10:00:00', durationMinutes: 60 }), ApiError)
  assert.throws(() => parseCheckout({ customer: { name: 'Fixture', email: 'fixture@example.test' }, serviceId: 'service', staffId: 'any', startIso: '2020-01-01T10:00:00Z', durationMinutes: 60 }), ApiError)
})

test('contact fixture requires an actual message before notification can be attempted', () => {
  const contact = parseContact({ name: 'Fixture', email: 'fixture@example.test', message: 'Please call me.' })
  assert.equal(contact.message, 'Please call me.')
  assert.throws(() => parseContact({ name: 'Fixture', email: 'fixture@example.test', message: '' }), ApiError)
})
