import { timingSafeEqual } from 'node:crypto'
import type { Config, Context } from '@netlify/functions'
import { ApiError, apiError, asRecord, json, readJson, requireMethod } from './_shared/api.mts'
import { withTransaction } from './_shared/database.mts'
import { requiredEnv } from './_shared/runtime.mts'
import { newRecordId } from './_shared/validation.mts'

const rawJson = (value: unknown) => JSON.stringify(value)
const asRows = (value: unknown) => Array.isArray(value) ? value : []
const asNumber = (value: unknown) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function acceptedToken(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? ''
  const expected = requiredEnv('BOOKLY_IMPORT_TOKEN')
  const a = Buffer.from(token); const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

export default async (request: Request, _context: Context) => {
  try {
    requireMethod(request, 'POST')
    if (!acceptedToken(request)) throw new ApiError(401, 'import_auth_rejected', 'Import authorization was not accepted.')
    const body = asRecord(await readJson(request))
    const sourceChecksum = typeof body.sourceChecksum === 'string' ? body.sourceChecksum : ''
    const sourceLabel = typeof body.sourceLabel === 'string' ? body.sourceLabel : 'bookly-private-export'
    if (!sourceChecksum) throw new ApiError(400, 'invalid_import', 'The import source checksum is required.')
    const catalog = asRecord(body.catalog, 'A normalized catalog is required.')
    const staff = asRows(catalog.staff)
    const services = asRows(catalog.services)
    const options = asRows(catalog.options)
    const hours = asRows(catalog.hours)
    const timeOff = asRows(catalog.timeOff)
    const breaks = asRows(catalog.breaks)
    const futureBookings = asRows(body.futureBookings)
    const archives = asRecord(body.archives ?? {})
    const customers = asRows(archives.customers)
    const payments = asRows(archives.payments)
    const appointments = asRows(archives.appointments)
    const customerAppointments = asRows(archives.customerAppointments)
    const orders = asRows(archives.orders)
    const series = asRows(archives.series)
    const settings = asRecord(catalog.settings, 'Booking settings are required.')
    const timezone = typeof settings.timezone === 'string' && settings.timezone ? settings.timezone : 'America/Chicago'
    await withTransaction(async (client) => {
      const previous = await client.query<{ status: string }>('SELECT status FROM import_runs WHERE source_label=$1 AND source_checksum=$2', [sourceLabel, sourceChecksum])
      if (previous.rows[0]?.status === 'completed') return
      await client.query(`INSERT INTO import_runs (id,source_label,source_checksum,status) VALUES ($1,$2,$3,'started') ON CONFLICT (source_label,source_checksum) DO UPDATE SET status='started',completed_at=NULL`, [newRecordId(), sourceLabel, sourceChecksum])
      for (const row of staff) {
        const item = asRecord(row)
        await client.query(`INSERT INTO studio_staff (id,source_bookly_id,display_name,email,active,metadata) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO UPDATE SET display_name=EXCLUDED.display_name,email=EXCLUDED.email,active=EXCLUDED.active,metadata=EXCLUDED.metadata,updated_at=NOW()`, [item.id, item.sourceBooklyId ?? null, item.displayName, item.email ?? null, item.active !== false, rawJson(item.metadata ?? {})])
      }
      for (const row of services) {
        const item = asRecord(row)
        await client.query(`INSERT INTO studio_services (id,source_bookly_id,name,description,active,metadata) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name,description=EXCLUDED.description,active=EXCLUDED.active,metadata=EXCLUDED.metadata,updated_at=NOW()`, [item.id, item.sourceBooklyId ?? null, item.name, item.description ?? null, item.active !== false, rawJson(item.metadata ?? {})])
      }
      for (const row of options) {
        const item = asRecord(row)
        await client.query(`INSERT INTO staff_service_options (id,staff_id,service_id,duration_minutes,price_cents,currency,label,active,source_bookly_staff_service_id,metadata) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO UPDATE SET duration_minutes=EXCLUDED.duration_minutes,price_cents=EXCLUDED.price_cents,currency=EXCLUDED.currency,label=EXCLUDED.label,active=EXCLUDED.active,metadata=EXCLUDED.metadata`, [item.id, item.staffId, item.serviceId, item.durationMinutes, item.priceCents, item.currency, item.label ?? null, item.active !== false, item.sourceBooklyStaffServiceId ?? null, rawJson(item.metadata ?? {})])
      }
      for (const row of hours) {
        const item = asRecord(row)
        await client.query(`INSERT INTO staff_weekly_hours (id,staff_id,weekday,starts_at,ends_at,active,ends_next_day,metadata) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO UPDATE SET weekday=EXCLUDED.weekday,starts_at=EXCLUDED.starts_at,ends_at=EXCLUDED.ends_at,active=EXCLUDED.active,ends_next_day=EXCLUDED.ends_next_day,metadata=EXCLUDED.metadata`, [item.id, item.staffId, item.weekday, item.startsAt, item.endsAt, item.active !== false, item.endsNextDay === true, rawJson(item.metadata ?? {})])
      }
      for (const row of breaks) {
        const item = asRecord(row)
        await client.query(`INSERT INTO staff_schedule_breaks (id,staff_id,staff_weekly_hours_id,weekday,starts_at,ends_at,metadata) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (id) DO UPDATE SET staff_id=EXCLUDED.staff_id,staff_weekly_hours_id=EXCLUDED.staff_weekly_hours_id,weekday=EXCLUDED.weekday,starts_at=EXCLUDED.starts_at,ends_at=EXCLUDED.ends_at,metadata=EXCLUDED.metadata`, [item.id, item.staffId, item.staffScheduleItemId, item.weekday, item.startsAt, item.endsAt, rawJson(item.metadata ?? {})])
      }
      for (const row of timeOff) {
        const item = asRecord(row)
        await client.query(`INSERT INTO staff_time_off (id,staff_id,starts_at,ends_at,source_bookly_id,reason,metadata) VALUES ($1,$2,($3::date::timestamp AT TIME ZONE $7),(($3::date + 1)::timestamp AT TIME ZONE $7),$4,$5,$6) ON CONFLICT (id) DO UPDATE SET staff_id=EXCLUDED.staff_id,starts_at=EXCLUDED.starts_at,ends_at=EXCLUDED.ends_at,reason=EXCLUDED.reason,metadata=EXCLUDED.metadata`, [item.id, item.staffId ?? null, item.localDate, item.sourceBooklyId ?? null, item.reason ?? null, rawJson(item.metadata ?? {}), timezone])
      }
      for (const [key, value] of Object.entries(settings)) {
        await client.query(`INSERT INTO studio_settings (key,value,updated_at) VALUES ($1,$2,NOW()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()`, [key, rawJson(value)])
      }
      for (const row of appointments) {
        const item = asRecord(row)
        await client.query(`INSERT INTO legacy_appointment_archive (source_bookly_id,raw) VALUES ($1,$2) ON CONFLICT (source_bookly_id) DO UPDATE SET raw=EXCLUDED.raw`, [item.id, rawJson(item)])
      }
      for (const row of customerAppointments) {
        const item = asRecord(row)
        await client.query(`INSERT INTO legacy_customer_appointment_archive (source_bookly_id,source_appointment_id,source_customer_id,source_payment_id,source_order_id,raw) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (source_bookly_id) DO UPDATE SET source_appointment_id=EXCLUDED.source_appointment_id,source_customer_id=EXCLUDED.source_customer_id,source_payment_id=EXCLUDED.source_payment_id,source_order_id=EXCLUDED.source_order_id,raw=EXCLUDED.raw`, [item.id, item.appointment_id ?? null, item.customer_id ?? null, item.payment_id ?? null, item.order_id ?? null, rawJson(item)])
      }
      for (const row of orders) {
        const item = asRecord(row)
        await client.query(`INSERT INTO legacy_order_archive (source_bookly_id,raw) VALUES ($1,$2) ON CONFLICT (source_bookly_id) DO UPDATE SET raw=EXCLUDED.raw`, [item.id, rawJson(item)])
      }
      for (const row of series) {
        const item = asRecord(row)
        await client.query(`INSERT INTO legacy_series_archive (source_bookly_id,raw) VALUES ($1,$2) ON CONFLICT (source_bookly_id) DO UPDATE SET raw=EXCLUDED.raw`, [item.id, rawJson(item)])
      }
      for (const row of customers) {
        const item = asRecord(row)
        await client.query(`INSERT INTO legacy_customer_archive (source_bookly_id,full_name,email,phone,notes,created_at,raw) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (source_bookly_id) DO UPDATE SET full_name=EXCLUDED.full_name,email=EXCLUDED.email,phone=EXCLUDED.phone,notes=EXCLUDED.notes,created_at=EXCLUDED.created_at,raw=EXCLUDED.raw`, [item.id, item.full_name ?? null, item.email ?? null, item.phone ?? null, item.notes ?? null, item.created_at ?? null, rawJson(item)])
      }
      for (const row of payments) {
        const item = asRecord(row)
        await client.query(`INSERT INTO legacy_payment_archive (source_bookly_id,source_customer_appointment_id,payment_type,status,total,paid,tax,created_at,raw) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (source_bookly_id) DO UPDATE SET source_customer_appointment_id=EXCLUDED.source_customer_appointment_id,payment_type=EXCLUDED.payment_type,status=EXCLUDED.status,total=EXCLUDED.total,paid=EXCLUDED.paid,tax=EXCLUDED.tax,created_at=EXCLUDED.created_at,raw=EXCLUDED.raw`, [item.id, item.customer_appointment_id ?? null, item.type ?? null, item.status ?? null, item.total ?? null, item.paid ?? null, item.tax ?? null, item.created_at ?? null, rawJson(item)])
      }
      for (const row of futureBookings) {
        const item = asRecord(row)
        const appointment = asRecord(item.appointment)
        const joinedRows = asRows(item.customerAppointments)
        const joined = joinedRows[0] ? asRecord(joinedRows[0]) : null
        const customer = joined?.customer ? asRecord(joined.customer) : null
        const customerAppointment = joined?.customer_appointment ? asRecord(joined.customer_appointment) : null
        const payment = joined?.payment ? asRecord(joined.payment) : null
        const bookingId = newRecordId()
        const amount = asNumber(payment?.total)
        const serviceId = appointment.service_id === null || appointment.service_id === undefined ? null : `bookly-service-${String(appointment.service_id)}`
        await client.query(`INSERT INTO booking_reservations (id,source_bookly_appointment_id,source_bookly_customer_appointment_id,staff_id,service_id,service_option_id,customer_name,customer_email,customer_phone,customer_notes,starts_at,ends_at,status,source_status,amount_cents,currency) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,($11::timestamp AT TIME ZONE $16),($12::timestamp AT TIME ZONE $16),'imported',$13,$14,$15) ON CONFLICT (source_bookly_appointment_id) DO UPDATE SET source_bookly_customer_appointment_id=EXCLUDED.source_bookly_customer_appointment_id,staff_id=EXCLUDED.staff_id,service_id=EXCLUDED.service_id,service_option_id=EXCLUDED.service_option_id,customer_name=EXCLUDED.customer_name,customer_email=EXCLUDED.customer_email,customer_phone=EXCLUDED.customer_phone,customer_notes=EXCLUDED.customer_notes,starts_at=EXCLUDED.starts_at,ends_at=EXCLUDED.ends_at,source_status=EXCLUDED.source_status,amount_cents=EXCLUDED.amount_cents,currency=EXCLUDED.currency`, [bookingId, appointment.id, customerAppointment?.id ?? null, `bookly-staff-${String(appointment.staff_id)}`, serviceId, item.serviceOptionId ?? null, customer?.full_name ?? 'Legacy operational block', customer?.email ?? 'operations@legacy.invalid', customer?.phone ?? null, customerAppointment?.notes ?? appointment.internal_note ?? null, appointment.start_date, appointment.end_date, customerAppointment?.status ?? 'operational_block', amount === null ? null : Math.round(amount * 100), settings.currency ?? 'USD', timezone])
      }
      await client.query(`UPDATE import_runs SET status='completed',completed_at=NOW() WHERE source_label=$1 AND source_checksum=$2`, [sourceLabel, sourceChecksum])
    })
    return json({ imported: true })
  } catch (error) { return apiError(error) }
}

export const config: Config = { path: '/api/internal/bookly-import', method: ['POST'] }
