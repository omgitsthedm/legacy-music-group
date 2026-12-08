import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'

const args = new Map(process.argv.slice(2).map((arg, index, all) => [arg, all[index + 1]]))
const input = args.get('--input-dir')
const output = args.get('--output')
if (!input || !output) throw new Error('Usage: tsx scripts/normalize-bookly-import.mts --input-dir <private-dir> --output <private-json>')

const read = async (name: string) => JSON.parse(await readFile(`${input}/${name}`, 'utf8'))
const [bookly, future, options, history] = await Promise.all([read('bookly-migration-private.json'), read('future-bookings-private.json'), read('wordpress-options-private.json'), read('bookly-history-private.json')])
const option = new Map(options.options.map((row: { option_name: string; option_value: string }) => [row.option_name, row.option_value]))
const cents = (value: string | number) => Math.round(Number(value) * 100)
const secondsToMinutes = (value: string | number) => Math.round(Number(value) / 60)
const services = bookly.services.map((row: Record<string, unknown>) => ({ id: `bookly-service-${row.id}`, sourceBooklyId: row.id, name: row.title, description: row.info || null, active: row.visibility !== 'private', metadata: { categoryId: row.category_id, slotLengthSeconds: row.slot_length, paddingLeftSeconds: row.padding_left, paddingRightSeconds: row.padding_right } }))
const staff = bookly.staff.map((row: Record<string, unknown>) => ({ id: `bookly-staff-${row.id}`, sourceBooklyId: row.id, displayName: row.full_name, email: row.email || null, active: row.visibility !== 'private', metadata: { timeZone: row.time_zone || 'America/Chicago' } }))
const serviceById = new Map(bookly.services.map((row: Record<string, unknown>) => [String(row.id), row]))
const catalog = {
  settings: { timezone: option.get('timezone_string'), slot_interval_minutes: secondsToMinutes(option.get('bookly_gen_time_slot_length') ?? 3600), min_prior_booking_seconds: Number(option.get('bookly_gen_min_time_prior_booking')) * 3600, max_days_for_booking: Number(option.get('bookly_gen_max_days_for_booking')), checkout_hold_minutes: 30 },
  staff,
  services,
  options: bookly.staff_services.map((row: Record<string, unknown>) => { const service = serviceById.get(String(row.service_id)); return { id: `bookly-staff-service-${row.id}`, sourceBooklyStaffServiceId: row.id, staffId: `bookly-staff-${row.staff_id}`, serviceId: `bookly-service-${row.service_id}`, durationMinutes: secondsToMinutes(service.duration), priceCents: cents(row.price || service.price), currency: option.get('bookly_pmt_currency') || 'USD', active: true, metadata: { capacityMin: row.capacity_min, capacityMax: row.capacity_max } } }),
  hours: bookly.staff_schedule_items.map((row: Record<string, unknown>) => ({ id: `bookly-hours-${row.id}`, staffId: `bookly-staff-${row.staff_id}`, weekday: Number(row.day_index), startsAt: row.start_time, endsAt: row.end_time })),
  timeOff: bookly.holidays.map((row: Record<string, unknown>) => ({ id: `bookly-holiday-${row.id}`, staffId: row.staff_id ? `bookly-staff-${row.staff_id}` : null, sourceBooklyId: row.id, startsAt: `${row.date}T00:00:00Z`, endsAt: `${row.date}T23:59:59Z`, reason: 'Imported Bookly holiday' })),
}
const futureBookings = future.bookings.map((row: Record<string, unknown>) => ({ appointment: row.appointment, customerAppointments: row.customer_appointments }))
const payload = { sourceLabel: 'bookly-private-export', sourceChecksum: createHash('sha256').update(JSON.stringify({ generated: bookly.generated_from, future: future.generated_from })).digest('hex'), catalog, futureBookings, archives: { customerCount: history.customers.length, paymentCount: history.payments.length } }
await writeFile(output, JSON.stringify(payload), { mode: 0o600 })
console.log(JSON.stringify({ services: catalog.services.length, staff: catalog.staff.length, options: catalog.options.length, hours: catalog.hours.length, timeOff: catalog.timeOff.length, futureBookings: futureBookings.length, historyCustomers: history.customers.length, historyPayments: history.payments.length }))
