import { databaseClient, expireHolds } from './database.mts'
import { ApiError } from './api.mts'
import type { AvailabilitySlot } from './contracts.mts'
import { calendarBusyIntervals, excludeBusySlots } from './google-calendar.mts'

type SlotRow = { starts_at: Date; staff_id: string }

export async function getAvailability(input: { serviceId: string; staffId: string; date: string; durationMinutes: number }) {
  const client = await databaseClient()
  try {
    await client.query('BEGIN')
    await expireHolds(client)
    const settings = await client.query<{ timezone: string; slot_interval_minutes: number; min_prior_booking_seconds: number; max_days_for_booking: number }>(
      "SELECT MAX(value #>> '{}') FILTER (WHERE key = 'timezone') AS timezone, MAX((value #>> '{}')::integer) FILTER (WHERE key = 'slot_interval_minutes') AS slot_interval_minutes, MAX((value #>> '{}')::integer) FILTER (WHERE key = 'min_prior_booking_seconds') AS min_prior_booking_seconds, MAX((value #>> '{}')::integer) FILTER (WHERE key = 'max_days_for_booking') AS max_days_for_booking FROM studio_settings WHERE key IN ('timezone', 'slot_interval_minutes', 'min_prior_booking_seconds', 'max_days_for_booking')",
    )
    const timezone = settings.rows[0]?.timezone
    const interval = settings.rows[0]?.slot_interval_minutes
    const lead = settings.rows[0]?.min_prior_booking_seconds; const horizon = settings.rows[0]?.max_days_for_booking
    if (!timezone || !interval || interval <= 0 || lead === undefined || !horizon) throw new Error('Native booking availability is not configured.')
    const result = await client.query<SlotRow>(
      `WITH eligible_staff AS (
         SELECT option.staff_id
         FROM staff_service_options option
         JOIN studio_services service ON service.id = option.service_id
         JOIN studio_staff staff ON staff.id = option.staff_id
         WHERE option.service_id = $1
           AND option.duration_minutes = $2
           AND option.active = TRUE
           AND service.active = TRUE
           AND staff.active = TRUE
           AND ($3 = 'any' OR option.staff_id = $3)
       ), working_slots AS (
         SELECT hours.staff_id, slot.starts_at
         FROM staff_weekly_hours hours
         JOIN eligible_staff eligible ON eligible.staff_id = hours.staff_id
         CROSS JOIN LATERAL (
           SELECT
             CASE WHEN hours.weekday = EXTRACT(DOW FROM $4::date) THEN $4::date ELSE $4::date - 1 END AS source_date,
             CASE WHEN hours.weekday = EXTRACT(DOW FROM $4::date)
               THEN (($4::date + hours.starts_at) AT TIME ZONE $5)
               ELSE ($4::date::timestamp AT TIME ZONE $5)
             END AS window_starts_at,
             CASE WHEN hours.weekday = EXTRACT(DOW FROM $4::date)
               THEN ((($4::date + CASE WHEN hours.ends_next_day THEN 1 ELSE 0 END) + hours.ends_at) AT TIME ZONE $5)
               ELSE (($4::date + hours.ends_at) AT TIME ZONE $5)
             END AS window_ends_at
         ) booking_window
         CROSS JOIN LATERAL generate_series(
           booking_window.window_starts_at,
           booking_window.window_ends_at - make_interval(mins => $2),
           make_interval(mins => $6)
         ) AS slot(starts_at)
         WHERE hours.active = TRUE
           AND (hours.weekday = EXTRACT(DOW FROM $4::date)
             OR (hours.ends_next_day = TRUE AND hours.weekday = EXTRACT(DOW FROM ($4::date - 1))))
           -- A requested date includes slots that begin on that calendar date only. Overnight
           -- carryover is generated from the previous schedule row when the following date is requested.
           AND (slot.starts_at AT TIME ZONE $5)::date = $4::date
           AND NOT EXISTS (
             SELECT 1 FROM staff_schedule_breaks break_time
             WHERE break_time.staff_weekly_hours_id = hours.id
               AND tstzrange(((booking_window.source_date + break_time.starts_at) AT TIME ZONE $5), ((booking_window.source_date + break_time.ends_at) AT TIME ZONE $5), '[)')
                 && tstzrange(slot.starts_at, slot.starts_at + make_interval(mins => $2), '[)')
           )
       )
       SELECT slot.starts_at, slot.staff_id
       FROM working_slots slot
       WHERE slot.starts_at >= NOW() + make_interval(secs => $7)
         AND slot.starts_at <= NOW() + make_interval(days => $8)
         AND NOT EXISTS (
           SELECT 1 FROM booking_reservations reservation
           WHERE reservation.staff_id = slot.staff_id
             AND reservation.slot && tstzrange(slot.starts_at, slot.starts_at + make_interval(mins => $2), '[)')
             AND (reservation.status IN ('confirmed', 'imported') OR (reservation.status = 'hold' AND (
               reservation.hold_expires_at > NOW() OR EXISTS (
                 SELECT 1 FROM stripe_checkout_sessions session
                 WHERE session.booking_id = reservation.id AND session.payment_status IN ('open', 'paid')
               )
             )))
         )
         AND NOT EXISTS (
           SELECT 1 FROM staff_time_off time_off
           WHERE (time_off.staff_id IS NULL OR time_off.staff_id = slot.staff_id)
             AND tstzrange(time_off.starts_at, time_off.ends_at, '[)') && tstzrange(slot.starts_at, slot.starts_at + make_interval(mins => $2), '[)')
         )
         AND NOT EXISTS (
           SELECT 1 FROM operator_blocks block
           WHERE (block.staff_id IS NULL OR block.staff_id = slot.staff_id)
             AND tstzrange(block.starts_at, block.ends_at, '[)') && tstzrange(slot.starts_at, slot.starts_at + make_interval(mins => $2), '[)')
         )
       ORDER BY slot.starts_at, slot.staff_id`,
      [input.serviceId, input.durationMinutes, input.staffId, input.date, timezone, interval, lead, horizon],
    )
    await client.query('COMMIT')
    const candidateSlots: AvailabilitySlot[] = result.rows.map((row) => ({ startIso: row.starts_at.toISOString(), staffId: row.staff_id }))
    const earliestSlot = candidateSlots.at(0)
    const latestSlot = candidateSlots.at(-1)
    const calendar = earliestSlot && latestSlot
      ? await calendarBusyIntervals({ staffIds: candidateSlots.map((slot) => slot.staffId), startIso: earliestSlot.startIso, endIso: new Date(new Date(latestSlot.startIso).valueOf() + input.durationMinutes * 60_000).toISOString() })
      : { busyByStaff: new Map(), blockedStaffIds: new Set<string>() }
    const calendarEligibleSlots = candidateSlots.filter((slot) => !calendar.blockedStaffIds.has(slot.staffId))
    if (candidateSlots.length && calendarEligibleSlots.length === 0) throw new ApiError(503, 'booking_configuration_unavailable', 'Live calendar availability is being configured. Please contact the studio.')
    const slots = excludeBusySlots(calendarEligibleSlots, calendar.busyByStaff, input.durationMinutes)
    return { timezone, date: input.date, serviceId: input.serviceId, durationMinutes: input.durationMinutes, slots }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
