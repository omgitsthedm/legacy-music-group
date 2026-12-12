import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { chmod, mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { NetlifyDB } from '@netlify/database-dev'

const root = fileURLToPath(new URL('../..', import.meta.url))
const privateDir = '/Users/davidmarsh/Library/Application Support/LFNYC/private/legacy-migration/2026-12-08'

const run = (command: string, args: string[], cwd = root) => new Promise<void>((resolve, reject) => {
  const child = spawn(command, args, { cwd, stdio: 'ignore' })
  child.once('error', reject)
  child.once('exit', (code) => code === 0 ? resolve() : reject(new Error(`${command} exited ${String(code)}`)))
})

test('Bookly private payload persists through the import endpoint and remains idempotent', { skip: !existsSync(privateDir) }, async () => {
  const temp = await mkdtemp(join(tmpdir(), 'legacy-bookly-import-'))
  const migrations = join(temp, 'migrations')
  const payloadPath = join(temp, 'bookly-import.json')
  const db = new NetlifyDB({ logger: () => {} })
  const previousUrl = process.env.NETLIFY_DB_URL
  const previousToken = process.env.BOOKLY_IMPORT_TOKEN
  try {
    await mkdir(migrations)
    const core = await readFile(join(root, 'netlify/database/migrations/20261208100000_legacy_booking_core.sql'), 'utf8')
    // PGlite does not ship btree_gist. Keep the rest of the production schema and import migration intact.
    const pgliteCore = core
      .replace('CREATE EXTENSION IF NOT EXISTS btree_gist;\n\n', '')
      .replace(/ALTER TABLE booking_reservations ADD CONSTRAINT booking_reservations_no_overlap[\s\S]*?;\n\n/, '')
    await writeFile(join(migrations, '20261208100000_legacy_booking_core.sql'), pgliteCore)
    await writeFile(join(migrations, '20261208110000_import_booking_history.sql'), await readFile(join(root, 'netlify/database/migrations/20261208110000_import_booking_history.sql'), 'utf8'))
    await run(process.execPath, ['--import', 'tsx', 'scripts/normalize-bookly-import.mts', '--input-dir', privateDir, '--output', payloadPath])
    assert.equal((await stat(payloadPath)).mode & 0o777, 0o600)
    const payload = JSON.parse(await readFile(payloadPath, 'utf8')) as Record<string, unknown>
    const bookly = JSON.parse(await readFile(join(privateDir, 'bookly-migration-private.json'), 'utf8')) as { services: Array<{ id: string; title: string; units_min: string; units_max: string }>; staff_services: Array<{ service_id: string }> }
    const serviceById = new Map(bookly.services.map((service) => [service.id, service]))
    const expectedOptions = bookly.staff_services.reduce((count, staffService) => {
      const service = serviceById.get(staffService.service_id)
      assert.ok(service)
      return count + Number(service.units_max) - Number(service.units_min) + 1
    }, 0)
    const future = (payload.futureBookings as Array<Record<string, unknown>>).map((row) => row.appointment as Record<string, string>)
    assert.equal((payload.catalog as Record<string, Array<unknown>>).services.length, 20)
    assert.equal((payload.catalog as Record<string, Array<unknown>>).staff.length, 6)
    assert.equal((payload.catalog as Record<string, Array<unknown>>).options.length, expectedOptions)
    const normalizedOptions = (payload.catalog as { options: Array<{ active: boolean; metadata: { importInactiveReason: string | null } }> }).options
    assert.equal(normalizedOptions.filter((option) => !option.active && option.metadata.importInactiveReason === 'explicit_bookly_zero_price_test_service').length, 3)
    assert.equal((payload.catalog as Record<string, Array<unknown>>).hours.length, 42)
    assert.equal((payload.catalog as Record<string, Array<unknown>>).timeOff.length, 95)
    assert.equal((payload.catalog as Record<string, Array<unknown>>).breaks.length, 3)
    assert.equal(future.length, 2)

    const url = await db.start()
    await db.applyMigrations(migrations)
    process.env.NETLIFY_DB_URL = url
    process.env.BOOKLY_IMPORT_TOKEN = 'local-import-test-token'
    await run(process.execPath, ['--import', 'tsx', 'tests/backend/bookly-import-child.mts', url, payloadPath])
    const counts = await db.query<{ name: string; count: number }>(`
      SELECT 'staff' AS name, count(*)::int AS count FROM studio_staff UNION ALL
      SELECT 'services', count(*)::int FROM studio_services UNION ALL
      SELECT 'options', count(*)::int FROM staff_service_options UNION ALL
      SELECT 'hours', count(*)::int FROM staff_weekly_hours UNION ALL
      SELECT 'holidays', count(*)::int FROM staff_time_off UNION ALL
      SELECT 'breaks', count(*)::int FROM staff_schedule_breaks UNION ALL
      SELECT 'future', count(*)::int FROM booking_reservations WHERE status='imported' UNION ALL
      SELECT 'customers', count(*)::int FROM legacy_customer_archive UNION ALL
      SELECT 'payments', count(*)::int FROM legacy_payment_archive UNION ALL
      SELECT 'appointments', count(*)::int FROM legacy_appointment_archive UNION ALL
      SELECT 'customer_appointments', count(*)::int FROM legacy_customer_appointment_archive UNION ALL
      SELECT 'orders', count(*)::int FROM legacy_order_archive UNION ALL
      SELECT 'series', count(*)::int FROM legacy_series_archive
    `)
    assert.deepEqual(Object.fromEntries(counts.rows.map((row) => [row.name, row.count])), {
      staff: 6, services: 20, options: expectedOptions, hours: 42, holidays: 95, breaks: 3, future: 2,
      customers: 1509, payments: 2175, appointments: 1168, customer_appointments: 455, orders: 1992, series: 0,
    })
    const importedTimes = await db.query<{ local_start: string; local_end: string }>(`SELECT to_char(starts_at AT TIME ZONE 'America/Chicago', 'YYYY-MM-DD HH24:MI:SS') AS local_start, to_char(ends_at AT TIME ZONE 'America/Chicago', 'YYYY-MM-DD HH24:MI:SS') AS local_end FROM booking_reservations WHERE status='imported' ORDER BY starts_at`)
    assert.deepEqual(importedTimes.rows, future.map((appointment) => ({ local_start: appointment.start_date, local_end: appointment.end_date })).sort((a, b) => a.local_start.localeCompare(b.local_start)))
    assert.equal((await db.query<{ count: number }>(`SELECT count(*)::int AS count FROM booking_reservations WHERE status='imported'`)).rows[0].count, 2)
    assert.equal((await db.query<{ count: number }>(`SELECT count(*)::int AS count FROM import_runs WHERE status='completed'`)).rows[0].count, 1)
  } finally {
    if (previousUrl === undefined) delete process.env.NETLIFY_DB_URL
    else process.env.NETLIFY_DB_URL = previousUrl
    if (previousToken === undefined) delete process.env.BOOKLY_IMPORT_TOKEN
    else process.env.BOOKLY_IMPORT_TOKEN = previousToken
    await db.stop().catch(() => undefined)
    await chmod(temp, 0o700).catch(() => undefined)
    await rm(temp, { recursive: true, force: true })
  }
})
