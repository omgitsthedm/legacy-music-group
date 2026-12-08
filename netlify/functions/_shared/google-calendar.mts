import { ApiError } from './api.mts'
import { databaseClient, withTransaction } from './database.mts'
import { requiredEnv } from './runtime.mts'

type CalendarStaffConfig = { staffId: string; calendarId: string; refreshToken: string }
export type GoogleCalendarConfig = {
  version: 1
  syncMode: '2-way'
  clientId: string
  clientSecret: string
  eventTitleTemplate: string
  eventDescriptionTemplate: string
  staff: CalendarStaffConfig[]
  unresolvedStaffIds: string[]
}

export type BusyInterval = { startIso: string; endIso: string }
type FetchLike = typeof fetch

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function requiredString(record: Record<string, unknown>, key: string) {
  const value = record[key]
  if (typeof value !== 'string' || !value) throw new Error(`Missing ${key}`)
  return value
}

export function parseGoogleCalendarConfig(raw: string): GoogleCalendarConfig {
  const value: unknown = JSON.parse(raw)
  if (!isRecord(value) || value.version !== 1 || value.syncMode !== '2-way') throw new Error('Invalid calendar parity configuration.')
  const staff = value.staff
  if (!Array.isArray(staff) || staff.length === 0) throw new Error('Invalid calendar parity staff configuration.')
  const parsedStaff = staff.map((item) => {
    if (!isRecord(item)) throw new Error('Invalid calendar parity staff configuration.')
    return { staffId: requiredString(item, 'staffId'), calendarId: requiredString(item, 'calendarId'), refreshToken: requiredString(item, 'refreshToken') }
  })
  if (new Set(parsedStaff.map((item) => item.staffId)).size !== parsedStaff.length) throw new Error('Duplicate calendar parity staff configuration.')
  const unresolved = value.unresolvedStaffIds ?? []
  if (!Array.isArray(unresolved) || unresolved.some((item) => typeof item !== 'string' || !item) || new Set(unresolved).size !== unresolved.length || unresolved.some((item) => parsedStaff.some((configured) => configured.staffId === item))) throw new Error('Invalid unresolved calendar parity staff configuration.')
  return {
    version: 1,
    syncMode: '2-way',
    clientId: requiredString(value, 'clientId'),
    clientSecret: requiredString(value, 'clientSecret'),
    eventTitleTemplate: requiredString(value, 'eventTitleTemplate'),
    eventDescriptionTemplate: requiredString(value, 'eventDescriptionTemplate'),
    staff: parsedStaff,
    unresolvedStaffIds: unresolved,
  }
}

export function calendarEventId(bookingId: string) {
  const compact = bookingId.replace(/-/g, '').toLowerCase()
  if (!/^[a-f0-9]{32}$/.test(compact)) throw new Error('Invalid booking identifier for calendar event.')
  return `legacy${compact}`
}

export function excludeBusySlots<T extends { startIso: string; staffId: string }>(slots: T[], busyByStaff: Map<string, BusyInterval[]>, durationMinutes: number) {
  return slots.filter((slot) => {
    const startsAt = new Date(slot.startIso).valueOf()
    const endsAt = startsAt + durationMinutes * 60_000
    return !(busyByStaff.get(slot.staffId) ?? []).some((busy) => new Date(busy.startIso).valueOf() < endsAt && new Date(busy.endIso).valueOf() > startsAt)
  })
}

function unavailable(cause?: unknown): ApiError {
  return new ApiError(503, 'booking_configuration_unavailable', 'Live calendar availability is being configured. Please contact the studio.', cause ? { provider: 'google_calendar' } : undefined)
}

function staffConfig(config: GoogleCalendarConfig, staffId: string) {
  return config.staff.find((item) => item.staffId === staffId)
}

async function accessToken(config: GoogleCalendarConfig, staff: CalendarStaffConfig, fetchImpl: FetchLike) {
  const response = await fetchImpl('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: config.clientId, client_secret: config.clientSecret, refresh_token: staff.refreshToken, grant_type: 'refresh_token' }),
  })
  if (!response.ok) throw unavailable()
  const body = await response.json() as { access_token?: unknown }
  if (typeof body.access_token !== 'string' || !body.access_token) throw unavailable()
  return body.access_token
}

async function googleFetch(config: GoogleCalendarConfig, staff: CalendarStaffConfig, path: string, init: RequestInit, fetchImpl: FetchLike) {
  const token = await accessToken(config, staff, fetchImpl)
  const response = await fetchImpl(`https://www.googleapis.com/calendar/v3${path}`, {
    ...init,
    headers: { authorization: `Bearer ${token}`, ...(init.headers ?? {}) },
  })
  if (!response.ok) throw unavailable()
  return response
}

function configuredCalendar() {
  try { return parseGoogleCalendarConfig(requiredEnv('LEGACY_GOOGLE_CALENDAR_CONFIG')) } catch (error) { throw unavailable(error) }
}

export async function calendarBusyIntervals(input: { staffIds: string[]; startIso: string; endIso: string }, config = configuredCalendar(), fetchImpl: FetchLike = fetch) {
  const busyByStaff = new Map<string, BusyInterval[]>()
  const blockedStaffIds = new Set<string>()
  for (const staffId of [...new Set(input.staffIds)]) {
    const staff = staffConfig(config, staffId)
    if (config.unresolvedStaffIds.includes(staffId)) { blockedStaffIds.add(staffId); continue }
    // Bookly had no Google configuration for this staff member, so there is no external calendar to query.
    if (!staff) continue
    try {
      const response = await googleFetch(config, staff, '/freeBusy', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ timeMin: input.startIso, timeMax: input.endIso, items: [{ id: staff.calendarId }] }),
      }, fetchImpl)
      const body = await response.json() as { calendars?: Record<string, { busy?: Array<{ start?: string; end?: string }> }> }
      const busy = body.calendars?.[staff.calendarId]?.busy
      if (!Array.isArray(busy)) throw unavailable()
      busyByStaff.set(staffId, busy.filter((item): item is { start: string; end: string } => typeof item.start === 'string' && typeof item.end === 'string').map((item) => ({ startIso: item.start, endIso: item.end })))
    } catch { blockedStaffIds.add(staffId) }
  }
  return { busyByStaff, blockedStaffIds }
}

export type ConfirmedCalendarBooking = { id: string; staff_id: string; staff_name: string; service_name: string; customer_name: string; customer_email: string; customer_phone: string | null; starts_at: Date; ends_at: Date }

function replaceTokens(template: string, booking: ConfirmedCalendarBooking) {
  const values: Record<string, string> = {
    '{service_name}': booking.service_name,
    '{staff_name}': booking.staff_name,
    '{participant.client_name}': booking.customer_name,
    '{participant.client_email}': booking.customer_email,
    '{participant.client_phone}': booking.customer_phone ?? '',
    '{appointment_date}': booking.starts_at.toISOString().slice(0, 10),
    '{appointment_time}': booking.starts_at.toISOString().slice(11, 16),
    '{participant.extras}': '',
  }
  return template.replace(/\{#each participants as participant\}|\{\/each\}|\{[^}]+\}/g, (token) => values[token] ?? '')
}

export async function putCalendarEvent(config: GoogleCalendarConfig, staff: CalendarStaffConfig, booking: ConfirmedCalendarBooking, fetchImpl: FetchLike = fetch) {
  const eventId = calendarEventId(booking.id)
  const response = await googleFetch(config, staff, `/calendars/${encodeURIComponent(staff.calendarId)}/events/${eventId}?sendUpdates=none`, {
    method: 'PUT', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: eventId, summary: replaceTokens(config.eventTitleTemplate, booking), description: replaceTokens(config.eventDescriptionTemplate, booking), start: { dateTime: booking.starts_at.toISOString() }, end: { dateTime: booking.ends_at.toISOString() }, extendedProperties: { private: { legacyBookingId: booking.id } } }),
  }, fetchImpl)
  const event = await response.json() as { id?: unknown; etag?: unknown }
  if (event.id !== eventId) throw unavailable()
  return { eventId, eventEtag: typeof event.etag === 'string' ? event.etag : null }
}

export async function syncConfirmedBookingCalendar(bookingId: string, config = configuredCalendar(), fetchImpl: FetchLike = fetch) {
  const client = await databaseClient()
  let booking: ConfirmedCalendarBooking | undefined
  try {
    const result = await client.query<ConfirmedCalendarBooking>(
      `SELECT reservation.id, reservation.staff_id, staff.display_name AS staff_name, service.name AS service_name,
              reservation.customer_name, reservation.customer_email, reservation.customer_phone, reservation.starts_at, reservation.ends_at
       FROM booking_reservations reservation
       JOIN studio_staff staff ON staff.id = reservation.staff_id
       JOIN studio_services service ON service.id = reservation.service_id
       WHERE reservation.id = $1 AND reservation.status = 'confirmed'`, [bookingId],
    )
    booking = result.rows[0]
  } finally { client.release() }
  if (!booking) return
  const staff = staffConfig(config, booking.staff_id)
  if (config.unresolvedStaffIds.includes(booking.staff_id)) throw unavailable()
  if (!staff) return
  const event = await putCalendarEvent(config, staff, booking, fetchImpl)
  await withTransaction(async (transaction) => {
    await transaction.query(
      `INSERT INTO booking_calendar_events (booking_id, staff_id, calendar_id, event_id, event_etag, sync_state, synced_at)
       VALUES ($1,$2,$3,$4,$5,'synced',NOW())
       ON CONFLICT (booking_id) DO UPDATE SET event_etag=EXCLUDED.event_etag, sync_state='synced', last_error=NULL, synced_at=NOW(), updated_at=NOW()`,
      [booking.id, booking.staff_id, staff.calendarId, event.eventId, event.eventEtag],
    )
  })
}
