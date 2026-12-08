import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'

type Row = Record<string, unknown>

const args = new Map(process.argv.slice(2).map((arg, index, all) => [arg, all[index + 1]]))
const input = args.get('--input-dir')
const output = args.get('--output')
if (!input || !output) throw new Error('Usage: tsx scripts/normalize-bookly-import.mts --input-dir <private-dir> --output <private-json>')

const read = async <T,>(name: string): Promise<T> => JSON.parse(await readFile(`${input}/${name}`, 'utf8')) as T
const [bookly, future, options, history] = await Promise.all([
  read<Row>('bookly-migration-private.json'),
  read<Row>('future-bookings-private.json'),
  read<Row>('wordpress-options-private.json'),
  read<Row>('bookly-history-private.json'),
])
const rows = (value: unknown) => Array.isArray(value) ? value.filter((row): row is Row => Boolean(row) && typeof row === 'object') : []
const string = (value: unknown) => typeof value === 'string' ? value : null
const number = (value: unknown) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}
const cents = (value: unknown) => {
  const parsed = number(value)
  return parsed === null ? null : Math.round(parsed * 100)
}
const secondsToMinutes = (value: unknown) => {
  const parsed = number(value)
  return parsed === null ? null : Math.round(parsed / 60)
}
const bookingTime = (value: string) => {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(value)
  if (!match) throw new Error(`Bookly schedule time ${value} is not supported.`)
  const hour = Number(match[1])
  const minute = Number(match[2])
  const second = Number(match[3] ?? '0')
  if (hour > 47 || minute > 59 || second > 59) throw new Error(`Bookly schedule time ${value} is not supported.`)
  return { time: `${String(hour % 24).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`, nextDay: hour >= 24 }
}
const asBooklyId = (prefix: string, value: unknown) => `${prefix}-${String(value)}`
const rawServices = rows(bookly.services)
const rawStaff = rows(bookly.staff)
const rawStaffServices = rows(bookly.staff_services)
const rawHours = rows(bookly.staff_schedule_items)
const rawHolidays = rows(bookly.holidays)
const rawBreaks = rows(bookly.schedule_item_breaks)
const option = new Map(rows(options.options).map((row) => [string(row.option_name), string(row.option_value)]))
const serviceById = new Map(rawServices.map((row) => [String(row.id), row]))
const staffById = new Map(rawStaff.map((row) => [String(row.id), row]))
const hoursById = new Map(rawHours.map((row) => [String(row.id), row]))
// Resolve this exact Bookly test-service source ID from the private export. Its
// $0 options are historical data, not public payment inventory.
const zeroPriceTestServiceId = rawServices.find((row) => row.title === 'Testing (Med)')?.id
if (zeroPriceTestServiceId === undefined) throw new Error('The expected private Bookly test service is missing.')

const services = rawServices.map((row) => ({
  id: asBooklyId('bookly-service', row.id),
  sourceBooklyId: row.id,
  name: row.title,
  description: row.info || null,
  active: row.visibility !== 'private',
  metadata: {
    categoryId: row.category_id,
    durationSeconds: row.duration,
    slotLengthSeconds: row.slot_length,
    paddingLeftSeconds: row.padding_left,
    paddingRightSeconds: row.padding_right,
    capacityMin: row.capacity_min,
    capacityMax: row.capacity_max,
    oneBookingPerSlot: row.one_booking_per_slot,
    unitsMin: row.units_min,
    unitsMax: row.units_max,
    source: row,
  },
}))
const staff = rawStaff.map((row) => ({
  id: asBooklyId('bookly-staff', row.id),
  sourceBooklyId: row.id,
  displayName: row.full_name,
  email: row.email || null,
  // Bookly archive is historical staff, not a public booking resource.
  active: row.visibility === 'public',
  metadata: { timeZone: string(row.time_zone) || 'America/Chicago', source: row },
}))
const serviceOptions = rawStaffServices.flatMap((row) => {
  const service = serviceById.get(String(row.service_id))
  const priceCents = cents(row.price)
  const fallbackPriceCents = cents(service?.price)
  const durationMinutes = secondsToMinutes(service?.duration)
  const unitsMin = number(service?.units_min)
  const unitsMax = number(service?.units_max)
  if (durationMinutes === null || durationMinutes <= 0) throw new Error(`Bookly staff service ${String(row.id)} has no supported service duration.`)
  if (priceCents === null && fallbackPriceCents === null) throw new Error(`Bookly staff service ${String(row.id)} has no numeric price.`)
  if (unitsMin === null || unitsMax === null || !Number.isInteger(unitsMin) || !Number.isInteger(unitsMax) || unitsMin < 1 || unitsMax < unitsMin) throw new Error(`Bookly service ${String(row.service_id)} has invalid unit limits.`)
  const basePriceCents = priceCents ?? fallbackPriceCents
  if (basePriceCents === null) throw new Error(`Bookly staff service ${String(row.id)} has no numeric price.`)
  const isExplicitZeroPriceTestOption = String(row.service_id) === String(zeroPriceTestServiceId) && staffById.get(String(row.staff_id))?.visibility === 'public' && basePriceCents === 0
  return Array.from({ length: unitsMax - unitsMin + 1 }, (_, offset) => {
    const units = unitsMin + offset
    return {
      id: `${asBooklyId('bookly-staff-service', row.id)}-units-${units}`,
      // The native source column is unique. The raw source ID is still retained
      // for every unit option in metadata below.
      sourceBooklyStaffServiceId: units === unitsMin ? row.id : null,
      staffId: asBooklyId('bookly-staff', row.staff_id),
      serviceId: asBooklyId('bookly-service', row.service_id),
      durationMinutes: durationMinutes * units,
      priceCents: basePriceCents * units,
      currency: option.get('bookly_pmt_currency') || 'USD',
      active: !isExplicitZeroPriceTestOption,
      metadata: {
        booklyUnits: units,
        booklyUnitsMin: unitsMin,
        booklyUnitsMax: unitsMax,
        sourceBooklyStaffServiceId: row.id,
        importInactiveReason: isExplicitZeroPriceTestOption ? 'explicit_bookly_zero_price_test_service' : null,
        capacityMin: row.capacity_min,
        capacityMax: row.capacity_max,
        deposit: row.deposit,
        serviceDurationSeconds: service?.duration,
        servicePaddingLeftSeconds: service?.padding_left,
        servicePaddingRightSeconds: service?.padding_right,
        source: row,
      },
    }
  })
})
const hours = rawHours.flatMap((row) => {
  const dayIndex = number(row.day_index)
  const startsAt = string(row.start_time)
  const endsAt = string(row.end_time)
  // Bookly Monday=1 through Sunday=7; native Sunday=0 through Saturday=6.
  if (dayIndex === null || dayIndex < 1 || dayIndex > 7) throw new Error(`Bookly schedule item ${String(row.id)} has an invalid weekday.`)
  return [{
    id: asBooklyId('bookly-hours', row.id),
    staffId: asBooklyId('bookly-staff', row.staff_id),
    weekday: dayIndex % 7,
    // A null Bookly window means unavailable. Native time columns are non-null,
    // so retain a non-bookable sentinel instead of silently dropping the record.
    startsAt: startsAt ? bookingTime(startsAt).time : '00:00:00',
    endsAt: endsAt ? bookingTime(endsAt).time : '00:00:01',
    endsNextDay: endsAt ? bookingTime(endsAt).nextDay : false,
    active: Boolean(startsAt && endsAt),
    metadata: { booklyUnavailable: !startsAt || !endsAt, source: row },
  }]
})
const timeOff = rawHolidays.map((row) => ({
  id: asBooklyId('bookly-holiday', row.id),
  staffId: row.staff_id === null ? null : asBooklyId('bookly-staff', row.staff_id),
  sourceBooklyId: row.id,
  localDate: row.date,
  reason: 'Imported Bookly holiday',
  metadata: {
    parentBooklyId: row.parent_id,
    repeatAnnually: row.repeat_event === '1',
    // Parent/child rows are retained even when this export has materialized yearly instances.
    annualRecurrenceParent: row.parent_id === null ? null : row.parent_id,
    source: row,
  },
}))
const breaks = rawBreaks.map((row) => {
  const schedule = hoursById.get(String(row.staff_schedule_item_id))
  if (!schedule) throw new Error(`Bookly break ${String(row.id)} references a missing schedule item.`)
  const weekday = number(schedule.day_index)
  if (weekday === null || weekday < 1 || weekday > 7) throw new Error(`Bookly break ${String(row.id)} references an invalid schedule weekday.`)
  return {
    id: asBooklyId('bookly-break', row.id),
    staffId: asBooklyId('bookly-staff', schedule.staff_id),
    staffScheduleItemId: asBooklyId('bookly-hours', row.staff_schedule_item_id),
    weekday: weekday % 7,
    startsAt: row.start_time,
    endsAt: row.end_time,
    metadata: { source: row },
  }
})

const catalog = {
  settings: {
    timezone: option.get('timezone_string') || 'America/Chicago',
    slot_interval_minutes: secondsToMinutes(option.get('bookly_gen_time_slot_length')) ?? 60,
    min_prior_booking_seconds: (number(option.get('bookly_gen_min_time_prior_booking')) ?? 0) * 3600,
    max_days_for_booking: number(option.get('bookly_gen_max_days_for_booking')) ?? 365,
    checkout_hold_minutes: 30,
    currency: option.get('bookly_pmt_currency') || 'USD',
  },
  staff,
  services,
  options: serviceOptions,
  hours,
  timeOff,
  breaks,
}
const futureBookings = rows(future.bookings).map((row) => {
  const appointment = rows([row.appointment])[0]
  const customerAppointments = rows(row.customer_appointments)
  const customerAppointment = customerAppointments[0]?.customer_appointment
  const joined = customerAppointment && typeof customerAppointment === 'object' ? customerAppointment as Row : null
  const units = number(joined?.units) ?? 1
  const matchingStaffService = rawStaffServices.find((item) => String(item.staff_id) === String(appointment?.staff_id) && String(item.service_id) === String(appointment?.service_id))
  return {
    appointment: row.appointment,
    customerAppointments,
    serviceOptionId: matchingStaffService ? `${asBooklyId('bookly-staff-service', matchingStaffService.id)}-units-${units}` : null,
  }
})
const archives = {
  customers: rows(history.customers),
  payments: rows(history.payments),
  appointments: rows(history.appointments),
  customerAppointments: rows(history.customer_appointments),
  orders: rows(history.orders),
  series: rows(history.series),
}
const sourceChecksum = createHash('sha256').update(JSON.stringify({
  bookly: bookly.generated_from,
  future: future.generated_from,
  options: options.generated_from,
  history: history.generated_from,
})).digest('hex')
const payload = { sourceLabel: 'bookly-private-export', sourceChecksum, catalog, futureBookings, archives }
await writeFile(output, JSON.stringify(payload), { mode: 0o600 })
console.log(JSON.stringify({ services: services.length, staff: staff.length, options: serviceOptions.length, hours: hours.length, holidays: timeOff.length, breaks: breaks.length, futureBookings: futureBookings.length, historyCustomers: archives.customers.length, historyPayments: archives.payments.length, historyAppointments: archives.appointments.length, historyCustomerAppointments: archives.customerAppointments.length, historyOrders: archives.orders.length, historySeries: archives.series.length }))
