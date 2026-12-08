import assert from 'node:assert/strict'
import test from 'node:test'
import { calendarBusyIntervals, calendarEventId, excludeBusySlots, parseGoogleCalendarConfig, putCalendarEvent } from '../../netlify/functions/_shared/google-calendar.mts'
import { bookingCheckoutSessionParams, bookingHoldRemainsReserved, canBookCalendar, checkoutHoldMinutes, expectedStripeAccountMatches } from '../../netlify/functions/_shared/bookings.mts'

test('calendar fixture parses only a two-way configuration with unique staff', () => {
  const config = parseGoogleCalendarConfig(JSON.stringify({ version: 1, syncMode: '2-way', clientId: 'fixture-client', clientSecret: 'fixture-secret', eventTitleTemplate: '{service_name}', eventDescriptionTemplate: '{staff_name}', staff: [{ staffId: 'bookly-staff-10', calendarId: 'fixture-calendar', refreshToken: 'fixture-refresh' }] }))
  assert.equal(config.staff.length, 1)
  assert.throws(() => parseGoogleCalendarConfig(JSON.stringify({ ...config, syncMode: '1-way' })))
})

test('calendar fixture removes overlapping Google busy time but retains boundary slots', () => {
  const slots = [
    { staffId: 'bookly-staff-10', startIso: '2031-01-01T10:00:00.000Z' },
    { staffId: 'bookly-staff-10', startIso: '2031-01-01T11:00:00.000Z' },
  ]
  const free = excludeBusySlots(slots, new Map([['bookly-staff-10', [{ startIso: '2031-01-01T10:30:00.000Z', endIso: '2031-01-01T11:00:00.000Z' }]]]), 60)
  assert.deepEqual(free, [slots[1]])
})

test('calendar event IDs are deterministic and checkout holds allow Stripe minimum expiry', () => {
  assert.equal(calendarEventId('123e4567-e89b-12d3-a456-426614174000'), 'legacy123e4567e89b12d3a456426614174000')
  assert.equal(checkoutHoldMinutes(30), 35)
  assert.equal(checkoutHoldMinutes(45), 45)
  assert.equal(expectedStripeAccountMatches('acct_fixture', 'acct_fixture'), true)
  assert.equal(expectedStripeAccountMatches('acct_other', 'acct_fixture'), false)
})

test('checkout fixture captures card-only payment and a valid hold expiry', () => {
  const params = bookingCheckoutSessionParams({ customerEmail: 'fixture@example.test', bookingId: '123e4567-e89b-12d3-a456-426614174000', holdExpiresAt: new Date(Date.now() + checkoutHoldMinutes(30) * 60_000), priceCents: 12000, currency: 'USD', serviceName: 'Fixture Session', siteUrl: new URL('https://example.test') })
  assert.deepEqual(params.allowed_payment_method_types, ['card'])
  assert.equal(params.cancel_url, 'https://example.test/book')
  assert.ok((params.expires_at ?? 0) >= Math.floor(Date.now() / 1000) + 30 * 60)
})

test('Stripe-backed holds remain reserved until Stripe reports an unpaid expiry', () => {
  const expired = new Date('2031-01-01T10:00:00Z')
  const afterExpiry = new Date('2031-01-01T10:01:00Z')
  assert.equal(bookingHoldRemainsReserved({ holdExpiresAt: expired, stripePaymentStatus: 'open' }, afterExpiry), true)
  assert.equal(bookingHoldRemainsReserved({ holdExpiresAt: expired, stripePaymentStatus: 'paid' }, afterExpiry), true)
  assert.equal(bookingHoldRemainsReserved({ holdExpiresAt: expired, stripePaymentStatus: 'expired' }, afterExpiry), false)
})

test('checkout runtime rechecks the selected staff calendar and fails closed only for that provider', async () => {
  const calls: Array<{ staffIds: string[]; startIso: string; endIso: string }> = []
  const busyReader = async (input: { staffIds: string[]; startIso: string; endIso: string }) => {
    calls.push(input)
    return { busyByStaff: new Map(), blockedStaffIds: new Set(['bookly-staff-provider-failed']) }
  }
  assert.equal(await canBookCalendar({ staffId: 'bookly-staff-no-calendar', startIso: '2031-01-01T10:00:00.000Z', durationMinutes: 60 }, busyReader), 'available')
  assert.equal(await canBookCalendar({ staffId: 'bookly-staff-provider-failed', startIso: '2031-01-01T10:00:00.000Z', durationMinutes: 60 }, busyReader), 'provider_unavailable')
  assert.equal(calls.length, 2)
  assert.equal(calls[0].endIso, '2031-01-01T11:00:00.000Z')
})

test('calendar free-busy fixture gives checkout a current conflict window', async () => {
  const config = parseGoogleCalendarConfig(JSON.stringify({ version: 1, syncMode: '2-way', clientId: 'fixture-client', clientSecret: 'fixture-secret', eventTitleTemplate: '{service_name}', eventDescriptionTemplate: '{staff_name}', staff: [{ staffId: 'bookly-staff-10', calendarId: 'fixture-calendar', refreshToken: 'fixture-refresh' }] }))
  let calls = 0
  const fetchFixture = async () => {
    calls += 1
    return calls === 1 ? Response.json({ access_token: 'fixture-access' }) : Response.json({ calendars: { 'fixture-calendar': { busy: [{ start: '2031-01-01T10:00:00.000Z', end: '2031-01-01T11:00:00.000Z' }] } } })
  }
  const result = await calendarBusyIntervals({ staffIds: ['bookly-staff-10'], startIso: '2031-01-01T09:00:00.000Z', endIso: '2031-01-01T12:00:00.000Z' }, config, fetchFixture as typeof fetch)
  assert.equal(excludeBusySlots([{ staffId: 'bookly-staff-10', startIso: '2031-01-01T10:00:00.000Z' }], result.busyByStaff, 60).length, 0)
  assert.equal(result.blockedStaffIds.size, 0)
})

test('calendar fixture writes the deterministic event identity with no attendee notification', async () => {
  const config = parseGoogleCalendarConfig(JSON.stringify({ version: 1, syncMode: '2-way', clientId: 'fixture-client', clientSecret: 'fixture-secret', eventTitleTemplate: '{service_name}', eventDescriptionTemplate: '{staff_name}', staff: [{ staffId: 'bookly-staff-10', calendarId: 'fixture-calendar', refreshToken: 'fixture-refresh' }] }))
  const calls: Array<{ url: string; init?: RequestInit }> = []
  const eventId = calendarEventId('123e4567-e89b-12d3-a456-426614174000')
  const fetchFixture = async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init })
    return calls.length === 1 ? Response.json({ access_token: 'fixture-access' }) : Response.json({ id: eventId, etag: 'fixture-etag' })
  }
  const result = await putCalendarEvent(config, config.staff[0], { id: '123e4567-e89b-12d3-a456-426614174000', staff_id: 'bookly-staff-10', staff_name: 'Fixture Staff', service_name: 'Fixture Session', customer_name: 'Fixture Client', customer_email: 'fixture@example.test', customer_phone: null, starts_at: new Date('2031-01-01T10:00:00Z'), ends_at: new Date('2031-01-01T11:00:00Z') }, fetchFixture as typeof fetch)
  assert.deepEqual(result, { eventId, eventEtag: 'fixture-etag' })
  assert.match(calls[1].url, new RegExp(`/events/${eventId}\\?sendUpdates=none$`))
  assert.equal(calls[1].init?.method, 'PUT')
})
