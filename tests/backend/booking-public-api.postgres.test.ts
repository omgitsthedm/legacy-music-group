import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { Pool } from 'pg'
import { postgresBinaries } from '../support/postgres-binaries.ts'

const root = fileURLToPath(new URL('../..', import.meta.url))
const migrations = join(root, 'netlify/database/migrations')
const chicago = 'America/Chicago'

const run = (cmd: string, args: string[]) => new Promise<void>((resolve, reject) => {
  const child = spawn(cmd, args, { stdio: 'ignore' })
  child.once('error', reject)
  child.once('exit', (code) => code === 0 ? resolve() : reject(new Error(`${cmd} exited ${String(code)}`)))
})

async function postgres() {
  const binaries = postgresBinaries()
  const directory = await mkdtemp(join(tmpdir(), 'legacy-public-api-'))
  const port = 55_000 + Math.floor(Math.random() * 400)
  const data = join(directory, 'data')
  await run(binaries.initdb, ['-D', data, '-A', 'trust', '-U', 'legacy_test', '--no-locale'])
  const server = spawn(binaries.postgres, ['-D', data, '-h', '127.0.0.1', '-k', directory, '-p', String(port)], { stdio: 'ignore' })
  const connectionString = `postgres://legacy_test@127.0.0.1:${port}/postgres`
  const pool = new Pool({ connectionString })
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try { await pool.query('SELECT 1'); break } catch (error) { if (attempt === 49) throw error; await delay(100) }
  }
  for (const name of (await readdir(migrations)).filter((file) => file.endsWith('.sql')).sort()) await pool.query(await readFile(join(migrations, name), 'utf8'))
  return {
    connectionString,
    query: <T extends Record<string, unknown> = Record<string, unknown>>(sql: string, values?: unknown[]) => pool.query<T>(sql, values),
    stop: async () => { await pool.end(); server.kill('SIGTERM'); await new Promise<void>((resolve) => server.once('exit', resolve)); await rm(directory, { recursive: true, force: true }) },
  }
}

test('catalog, availability, and checkout execute against synthetic PostgreSQL data', async () => {
  const db = await postgres()
  const previous = new Map<string, string | undefined>()
  const keys = ['NETLIFY_DB_URL', 'PUBLIC_SITE_URL', 'STRIPE_SECRET_KEY', 'STRIPE_EXPECTED_ACCOUNT_ID', 'LEGACY_GOOGLE_CALENDAR_CONFIG'] as const
  const originalFetch = globalThis.fetch
  let restoreStripe = () => undefined
  try {
    for (const key of keys) previous.set(key, process.env[key])
    Object.assign(process.env, { NETLIFY_DB_URL: db.connectionString, PUBLIC_SITE_URL: 'https://legacy.example.test', STRIPE_SECRET_KEY: 'sk_test_synthetic', STRIPE_EXPECTED_ACCOUNT_ID: 'acct_synthetic', LEGACY_GOOGLE_CALENDAR_CONFIG: JSON.stringify({ version: 1, syncMode: '2-way', clientId: 'id', clientSecret: 'secret', eventTitleTemplate: '{service_name}', eventDescriptionTemplate: '{staff_name}', staff: [{ staffId: 'staff', calendarId: 'calendar', refreshToken: 'refresh' }] }) })
    ;(globalThis as typeof globalThis & { Netlify: unknown }).Netlify = { env: { get: (name: string) => process.env[name] } } as never
    const googleRequests: string[] = []
    globalThis.fetch = async (input) => {
      const url = String(input); googleRequests.push(url)
      if (url === 'https://oauth2.googleapis.com/token') return Response.json({ access_token: 'token' })
      if (url.endsWith('/freeBusy')) return Response.json({ calendars: { calendar: { busy: [] } } })
      throw new Error(`unexpected fixture fetch ${url}`)
    }
    const resource = await import('../../node_modules/stripe/esm/StripeResource.js') as unknown as { StripeResource: { prototype: { _makeRequest: (method: string, path: string, params: Record<string, unknown>) => Promise<unknown> } } }
    const stripeRequests: Array<{ path: string; params: Record<string, unknown> }> = []
    const originalStripe = resource.StripeResource.prototype._makeRequest
    resource.StripeResource.prototype._makeRequest = async (method, path, params) => {
      stripeRequests.push({ path, params })
      if (method === 'GET' && path === '/v1/account') return { id: 'acct_synthetic' }
      if (method === 'POST' && path === '/v1/checkout/sessions') return { id: 'cs_synthetic', url: 'https://checkout.example.test/session', expires_at: Math.floor(Date.now() / 1000) + 3600 }
      throw new Error(`unexpected synthetic Stripe request ${method} ${path}`)
    }
    restoreStripe = () => { resource.StripeResource.prototype._makeRequest = originalStripe }

    await db.query(`INSERT INTO studio_settings (key,value) VALUES ('timezone',$1),('slot_interval_minutes','60'),('min_prior_booking_seconds','28800'),('max_days_for_booking','7'),('checkout_hold_minutes','30')`, [JSON.stringify(chicago)])
    await db.query(`INSERT INTO studio_staff (id,display_name,active) VALUES ('staff','Synthetic Staff',TRUE),('archived','Archived',FALSE)`)
    await db.query(`INSERT INTO studio_services (id,name,active) VALUES ('service','Synthetic Service',TRUE)`)
    await db.query(`INSERT INTO staff_service_options (id,staff_id,service_id,duration_minutes,price_cents,currency) VALUES ('option','staff','service',60,12500,'USD'),('archived-option','archived','service',60,12500,'USD')`)
    const workDate = (await db.query<{ date: string }>(`SELECT to_char((CURRENT_TIMESTAMP AT TIME ZONE '${chicago}')::date + 2, 'YYYY-MM-DD') AS date`)).rows[0].date
    const followingDate = (await db.query<{ date: string }>(`SELECT to_char($1::date + 1, 'YYYY-MM-DD') AS date`, [workDate])).rows[0].date
    await db.query(`INSERT INTO staff_weekly_hours (id,staff_id,weekday,starts_at,ends_at,active,ends_next_day) VALUES ('day','staff',EXTRACT(DOW FROM $1::date)::int,'10:00','15:00',TRUE,FALSE),('overnight','staff',EXTRACT(DOW FROM $1::date)::int,'22:00','02:00',TRUE,TRUE)`, [workDate])
    await db.query(`INSERT INTO staff_schedule_breaks (id,staff_id,staff_weekly_hours_id,weekday,starts_at,ends_at) VALUES ('day-break','staff','day',EXTRACT(DOW FROM $1::date)::int,'11:00','12:00'),('overnight-break','staff','overnight',EXTRACT(DOW FROM $1::date)::int,'22:30','23:30')`, [workDate])
    await db.query(`INSERT INTO booking_reservations (id,staff_id,service_id,customer_name,customer_email,starts_at,ends_at,status) VALUES ('00000000-0000-4000-8000-000000000021','staff','service','Synthetic','synthetic@example.test',(($1::date + TIME '12:00') AT TIME ZONE $2),(($1::date + TIME '13:00') AT TIME ZONE $2),'imported'),('00000000-0000-4000-8000-000000000022','staff','service','Synthetic','synthetic@example.test',(($3::date + TIME '01:00') AT TIME ZONE $2),(($3::date + TIME '02:00') AT TIME ZONE $2),'imported')`, [workDate, chicago, followingDate])

    const { getBookingCatalog } = await import('../../netlify/functions/_shared/catalog.mts')
    const { getAvailability } = await import('../../netlify/functions/_shared/availability.mts')
    const { createBookingCheckout } = await import('../../netlify/functions/_shared/bookings.mts')
    assert.deepEqual((await getBookingCatalog()).staff.map((staff) => staff.id), ['staff'])
    const hour = (slot: { startIso: string }) => new Intl.DateTimeFormat('en-CA', { timeZone: chicago, hour: '2-digit', hourCycle: 'h23' }).format(new Date(slot.startIso))
    assert.deepEqual((await getAvailability({ serviceId: 'service', staffId: 'staff', date: workDate, durationMinutes: 60 })).slots.map(hour), ['10', '13', '14'])
    assert.deepEqual((await getAvailability({ serviceId: 'service', staffId: 'staff', date: followingDate, durationMinutes: 60 })).slots.map(hour), ['00'])
    assert.equal(googleRequests.filter((url) => url === 'https://oauth2.googleapis.com/token').length, 2)
    assert.equal(googleRequests.filter((url) => url.endsWith('/freeBusy')).length, 2)
    const booking = { customer: { name: 'Synthetic Client', email: 'client@example.test' }, serviceId: 'service', staffId: 'staff', durationMinutes: 60 }
    await assert.rejects(() => createBookingCheckout({ ...booking, startIso: new Date(Date.now() + 60 * 60_000).toISOString() }, '00000000-0000-4000-8000-000000000031', 'lead'), (error: unknown) => typeof error === 'object' && error !== null && 'status' in error && error.status === 409)
    await assert.rejects(() => createBookingCheckout({ ...booking, startIso: new Date(Date.now() + 8 * 86_400_000).toISOString() }, '00000000-0000-4000-8000-000000000032', 'horizon'), (error: unknown) => typeof error === 'object' && error !== null && 'status' in error && error.status === 409)
    const startIso = (await db.query<{ start: Date }>(`SELECT (($1::date + TIME '10:00') AT TIME ZONE $2) AS start`, [workDate, chicago])).rows[0].start.toISOString()
    assert.equal((await createBookingCheckout({ ...booking, startIso }, '00000000-0000-4000-8000-000000000033', 'valid')).sessionId, 'cs_synthetic')
    const stripeSession = stripeRequests.find((request) => request.path === '/v1/checkout/sessions')
    assert.deepEqual(stripeSession?.params.allowed_payment_method_types, ['card'])
    assert.equal((stripeSession?.params.line_items as Array<{ price_data: { unit_amount: number } }>)[0].price_data.unit_amount, 12500)
  } finally {
    restoreStripe(); globalThis.fetch = originalFetch
    for (const [key, value] of previous) { if (value === undefined) delete process.env[key]; else process.env[key] = value }
    await delay(10_100)
    await db.stop()
  }
})
