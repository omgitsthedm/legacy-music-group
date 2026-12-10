import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import test from 'node:test'
import { NetlifyDB } from '@netlify/database-dev'
import { Pool } from 'pg'
import { postgresBinaries } from '../support/postgres-binaries.ts'

const root = fileURLToPath(new URL('../..', import.meta.url))
const migrations = join(root, 'netlify/database/migrations')

type QueryResult<Row> = { rows: Row[] }
type LocalDatabase = {
  connectionString: string
  query<Row = Record<string, unknown>>(sql: string, values?: unknown[]): Promise<QueryResult<Row>>
  stop(): Promise<void>
}

function run(command: string, args: string[]) {
  return new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, { stdio: 'ignore' })
    child.once('error', reject)
    child.once('exit', (code) => code === 0 ? resolve() : reject(new Error(`${command} exited ${String(code)}`)))
  })
}

async function openNativePostgres(): Promise<LocalDatabase> {
  const binaries = postgresBinaries()
  const directory = await mkdtemp(join(tmpdir(), 'legacy-native-postgres-'))
  const data = join(directory, 'data')
  const port = 54_320 + Math.floor(Math.random() * 500)
  await run(binaries.initdb, ['-D', data, '-A', 'trust', '-U', 'legacy_test', '--no-locale'])
  const server = spawn(binaries.postgres, ['-D', data, '-h', '127.0.0.1', '-k', directory, '-p', String(port)], { stdio: 'ignore' })
  const pool = new Pool({ connectionString: `postgres://legacy_test@127.0.0.1:${port}/postgres` })
  try {
    for (let attempt = 0; attempt < 50; attempt += 1) {
      try {
        await pool.query('SELECT 1')
        break
      } catch {
        if (attempt === 49) throw new Error('Temporary PostgreSQL did not become ready.')
        await delay(100)
      }
    }
    for (const name of (await readdir(migrations)).filter((file) => file.endsWith('.sql')).sort()) {
      const source = await (await import('node:fs/promises')).readFile(join(migrations, name), 'utf8')
      await pool.query(source)
    }
    const connectionString = `postgres://legacy_test@127.0.0.1:${port}/postgres`
    return {
      connectionString,
      query: async <Row>(sql: string, values?: unknown[]) => {
        const result = await pool.query(sql, values)
        return { rows: result.rows as Row[] }
      },
      stop: async () => {
        await pool.end()
        server.kill('SIGTERM')
        await new Promise<void>((resolve) => server.once('exit', () => resolve()))
        await rm(directory, { recursive: true, force: true })
      },
    }
  } catch (error) {
    await pool.end().catch(() => undefined)
    server.kill('SIGTERM')
    await new Promise<void>((resolve) => server.once('exit', () => resolve()))
    await rm(directory, { recursive: true, force: true })
    throw error
  }
}

async function openDatabase(): Promise<LocalDatabase> {
  // Use the documented Netlify local database first. Its PGlite build does not
  // provide btree_gist, so the production exclusion constraint correctly falls
  // back to a disposable locally installed PostgreSQL instance.
  const netlify = new NetlifyDB({ logger: () => {} })
  try {
    const connectionString = await netlify.start()
    await netlify.applyMigrations(migrations)
    return { connectionString, query: (sql, values) => netlify.query(sql, values), stop: () => netlify.stop() }
  } catch {
    await netlify.stop().catch(() => undefined)
    return openNativePostgres()
  }
}

async function expectDatabaseError(operation: () => Promise<unknown>, code: string) {
  await assert.rejects(operation, (error: unknown) => typeof error === 'object' && error !== null && 'code' in error && error.code === code)
}

test('native schema enforces booking, mail, and authorization invariants', async () => {
  const database = await openDatabase()
  const previous = new Map<string, string | undefined>()
  const environment = {
    NETLIFY_DB_URL: 'NETLIFY_DB_URL',
    NETLIFY_DB_DRIVER: 'NETLIFY_DB_DRIVER',
    PUBLIC_SITE_URL: 'PUBLIC_SITE_URL',
    ADMIN_OPERATOR_SECRET: 'ADMIN_OPERATOR_SECRET',
    ADMIN_SESSION_TTL_MINUTES: 'ADMIN_SESSION_TTL_MINUTES',
    BOOKLY_IMPORT_TOKEN: 'BOOKLY_IMPORT_TOKEN',
    RESEND_API_KEY: 'RESEND_API_KEY',
    LEGACY_NOTIFICATION_FROM: 'LEGACY_NOTIFICATION_FROM',
    LEGACY_REPLY_TO: 'LEGACY_REPLY_TO',
    LEGACY_NOTIFICATION_TO: 'LEGACY_NOTIFICATION_TO',
  } as const
  for (const key of Object.values(environment)) previous.set(key, process.env[key])
  const originalFetch = globalThis.fetch
  let mailAttemptCount = 0
  try {
    process.env.NETLIFY_DB_URL = database.connectionString
    // @netlify/database reads the connection setting from the runtime helper.
    // Keep this process-environment mirror for functions executed outside dev.
    const databaseUrl = await database.query<{ current_database: string }>('SELECT current_database()')
    assert.equal(databaseUrl.rows.length, 1)
    process.env.PUBLIC_SITE_URL = 'https://legacy.example.test'
    process.env.ADMIN_OPERATOR_SECRET = 'fixture-admin-secret'
    process.env.ADMIN_SESSION_TTL_MINUTES = '30'
    process.env.BOOKLY_IMPORT_TOKEN = 'fixture-import-token'
    process.env.RESEND_API_KEY = 'fixture-resend-key'
    process.env.LEGACY_NOTIFICATION_FROM = 'Legacy Music Group <mail@example.test>'
    process.env.LEGACY_REPLY_TO = 'studio@example.test'
    process.env.LEGACY_NOTIFICATION_TO = 'operator@example.test'
    ;(globalThis as typeof globalThis & { Netlify: unknown }).Netlify = { env: { get: (name: string) => process.env[name] } } as never
    globalThis.fetch = async () => {
      mailAttemptCount += 1
      throw new Error('fixture timeout')
    }

    await database.query(`INSERT INTO studio_staff (id,display_name) VALUES ('staff-fixture','Fixture Engineer')`)
    await database.query(`INSERT INTO studio_services (id,name) VALUES ('service-fixture','Fixture Session')`)
    await database.query(`INSERT INTO booking_reservations (id,staff_id,service_id,customer_name,customer_email,starts_at,ends_at,status,hold_expires_at,idempotency_key,request_hash,amount_cents,currency)
      VALUES ('00000000-0000-4000-8000-000000000001','staff-fixture','service-fixture','Fixture One','one@example.test','2030-01-01T10:00:00Z','2030-01-01T11:00:00Z','hold',NOW() + INTERVAL '1 hour','00000000-0000-4000-8000-000000000101','fixture-hash',10000,'USD')`)
    await expectDatabaseError(() => database.query(`INSERT INTO booking_reservations (id,staff_id,service_id,customer_name,customer_email,starts_at,ends_at,status,hold_expires_at,idempotency_key,request_hash)
      VALUES ('00000000-0000-4000-8000-000000000002','staff-fixture','service-fixture','Fixture Two','two@example.test','2030-01-01T10:30:00Z','2030-01-01T11:30:00Z','hold',NOW() + INTERVAL '1 hour','00000000-0000-4000-8000-000000000102','fixture-hash')`), '23P01')
    await expectDatabaseError(() => database.query(`INSERT INTO booking_reservations (id,staff_id,service_id,customer_name,customer_email,starts_at,ends_at,status,hold_expires_at,idempotency_key,request_hash)
      VALUES ('00000000-0000-4000-8000-000000000003','staff-fixture','service-fixture','Fixture Three','three@example.test','2030-01-01T11:00:00Z','2030-01-01T12:00:00Z','hold',NOW() + INTERVAL '1 hour','00000000-0000-4000-8000-000000000101','fixture-hash')`), '23505')

    const { enqueueContactMail, dispatchOutbox } = await import('../../netlify/functions/_shared/mail-outbox.mts')
    const contactId = '00000000-0000-4000-8000-000000000004'
    await database.query(`INSERT INTO contact_submissions (id,idempotency_key,request_hash,name,email,message,notification_state)
      VALUES ($1,$2,'fixture-hash','Fixture Contact','contact@example.test','Synthetic inquiry only.','pending')`, [contactId, '00000000-0000-4000-8000-000000000103'])
    const client = { query: database.query.bind(database) }
    await enqueueContactMail(client, { id: contactId, name: 'Fixture Contact', email: 'contact@example.test', message: 'Synthetic inquiry only.' })
    await enqueueContactMail(client, { id: contactId, name: 'Fixture Contact', email: 'contact@example.test', message: 'Synthetic inquiry only.' })
    assert.equal((await database.query<{ count: number }>('SELECT count(*)::int AS count FROM notification_outbox WHERE entity_id=$1', [contactId])).rows[0].count, 1)
    await dispatchOutbox({ entity: { type: 'contact', id: contactId }, limit: 1 })
    const unknown = await database.query<{ state: string; idempotency_key: string }>('SELECT state,idempotency_key FROM notification_outbox WHERE entity_id=$1', [contactId])
    assert.deepEqual(unknown.rows, [{ state: 'dispatching', idempotency_key: `contact:${contactId}:operator` }])
    await database.query("UPDATE notification_outbox SET locked_at=NOW() - INTERVAL '7 hours' WHERE entity_id=$1", [contactId])
    await dispatchOutbox({ entity: { type: 'contact', id: contactId }, limit: 1 })
    const retried = await database.query<{ state: string; attempt_count: number }>('SELECT state,attempt_count FROM notification_outbox WHERE entity_id=$1', [contactId])
    assert.deepEqual(retried.rows, [{ state: 'dispatching', attempt_count: 2 }])
    assert.equal(mailAttemptCount, 2)
    await database.query("UPDATE notification_outbox SET first_attempt_at=NOW() - INTERVAL '25 hours', locked_at=NOW() - INTERVAL '7 hours' WHERE entity_id=$1", [contactId])
    await dispatchOutbox({ entity: { type: 'contact', id: contactId }, limit: 1 })
    const terminalUnknown = await database.query<{ state: string; attempt_count: number; last_error: string }>('SELECT state,attempt_count,last_error FROM notification_outbox WHERE entity_id=$1', [contactId])
    assert.deepEqual(terminalUnknown.rows, [{ state: 'manual_review', attempt_count: 2, last_error: 'Provider result remained unknown beyond the safe idempotency window; manual review required.' }])
    assert.equal(mailAttemptCount, 2)

    const sessionId = 'cs_test_123456789012'
    await database.query("UPDATE booking_reservations SET status='confirmed',hold_expires_at=NULL WHERE id='00000000-0000-4000-8000-000000000001'")
    await database.query(`INSERT INTO stripe_checkout_sessions (id,booking_id,checkout_url,payment_status)
      VALUES ($1,'00000000-0000-4000-8000-000000000001','https://checkout.example.test/fixture','paid')`, [sessionId])
    const { default: bookingStatus } = await import('../../netlify/functions/booking-status.mts')
    const publicStatus = await bookingStatus(new Request(`https://legacy.example.test/api/booking/status?session_id=${sessionId}`), {} as never)
    assert.equal(publicStatus.status, 200)
    const publicBody = await publicStatus.json() as Record<string, unknown>
    assert.deepEqual(Object.keys(publicBody).sort(), ['booking', 'status'])
    assert.equal(publicBody.status, 'paid')
    const publicJson = JSON.stringify(publicBody)
    assert.equal(publicJson.includes('one@example.test'), false)
    assert.equal(publicJson.includes('Fixture One'), false)
    assert.equal(publicJson.includes('customer'), false)
    assert.equal((await bookingStatus(new Request('https://legacy.example.test/api/booking/status?session_id=not-a-checkout'), {} as never)).status, 400)

    const { default: admin } = await import('../../netlify/functions/admin.mts')
    assert.equal((await admin(new Request('https://legacy.example.test/api/admin/dashboard'), {} as never)).status, 401)
    const signedIn = await admin(new Request('https://legacy.example.test/api/admin/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ credential: 'fixture-admin-secret' }) }), {} as never)
    assert.equal(signedIn.status, 200)
    const signInBody = await signedIn.json() as { csrfToken: string }
    const cookie = signedIn.headers.get('set-cookie')?.split(';', 1)[0]
    assert.ok(cookie)
    // An imported Bookly hold has no catalog service; the studio list must still show it, named as in Bookly.
    await database.query(`INSERT INTO legacy_appointment_archive (source_bookly_id,raw) VALUES (9001,'{"id":"9001","custom_service_name":"FIXTURE LIVE ALBUM"}')`)
    await database.query(`INSERT INTO booking_reservations (id,source_bookly_appointment_id,staff_id,service_id,customer_name,customer_email,starts_at,ends_at,status,source_status)
      VALUES ('00000000-0000-4000-8000-000000000901',9001,'staff-fixture',NULL,'Legacy operational block','operations@legacy.invalid','2030-01-05T18:00:00Z','2030-01-05T23:00:00Z','imported','operational_block')`)
    const upcoming = await (await admin(new Request('https://legacy.example.test/api/admin/dashboard?limit=100', { headers: { cookie } }), {} as never)).json() as { bookings: Array<{ id: string; service: { id: string; name: string } }> }
    const importedHold = upcoming.bookings.find((booking) => booking.id === '00000000-0000-4000-8000-000000000901')
    assert.deepEqual(importedHold?.service, { id: '', name: 'FIXTURE LIVE ALBUM' })
    assert.ok(upcoming.bookings.some((booking) => booking.service.name === 'Fixture Session'))
    assert.equal((await admin(new Request('https://legacy.example.test/api/admin/blocks', { method: 'POST', headers: { cookie, origin: 'https://legacy.example.test', 'content-type': 'application/json' }, body: JSON.stringify({ startsAt: '2030-01-03T10:00:00Z', endsAt: '2030-01-03T11:00:00Z', reason: 'Synthetic test block' }) }), {} as never)).status, 403)
    // Before the domain cutover the studio works from the Netlify address: a same-origin action there passes, a foreign origin never does.
    const netlifyHost = 'https://legacy-fixture.netlify.test'
    const blockBody = JSON.stringify({ startsAt: '2030-01-04T10:00:00Z', endsAt: '2030-01-04T11:00:00Z', reason: 'Synthetic test block' })
    const blockAt = (host: string, origin: string) => admin(new Request(`${host}/api/admin/blocks`, { method: 'POST', headers: { cookie, origin, 'x-csrf-token': signInBody.csrfToken, 'content-type': 'application/json' }, body: blockBody }), {} as never)
    assert.equal((await blockAt(netlifyHost, netlifyHost)).status, 201)
    assert.equal((await blockAt(netlifyHost, 'https://attacker.example.test')).status, 403)
    assert.equal((await blockAt(netlifyHost, 'null')).status, 403)
    assert.equal((await database.query<{ count: number }>("SELECT count(*)::int AS count FROM operator_blocks WHERE reason='Synthetic test block'")).rows[0].count, 1)
    const cancelled = await admin(new Request(`${netlifyHost}/api/admin/bookings/00000000-0000-4000-8000-000000000001/cancel`, { method: 'POST', headers: { cookie, origin: netlifyHost, 'x-csrf-token': signInBody.csrfToken } }), {} as never)
    assert.equal(cancelled.status, 200)
    assert.deepEqual(await cancelled.json(), { id: '00000000-0000-4000-8000-000000000001', status: 'cancelled', refundIssued: false, paymentActionRequired: true })
    assert.equal((await database.query<{ status: string }>("SELECT status FROM booking_reservations WHERE id='00000000-0000-4000-8000-000000000001'")).rows[0].status, 'cancelled')
    assert.equal((await database.query<{ count: number }>("SELECT count(*)::int AS count FROM admin_audit_log WHERE action='cancel_without_refund' AND session_id IS NOT NULL")).rows[0].count, 1)
    assert.equal((await admin(new Request('https://legacy.example.test/api/admin/logout', { method: 'POST', headers: { cookie, origin: 'https://legacy.example.test', 'x-csrf-token': 'wrong-token' } }), {} as never)).status, 403)
    // Signing out after an audited action must work, end the session and keep the audit trail.
    assert.equal((await admin(new Request('https://legacy.example.test/api/admin/logout', { method: 'POST', headers: { cookie, origin: 'https://legacy.example.test', 'x-csrf-token': signInBody.csrfToken } }), {} as never)).status, 204)
    assert.equal((await admin(new Request('https://legacy.example.test/api/admin/dashboard', { headers: { cookie } }), {} as never)).status, 401)
    // Expired sessions with audit history must not block the next sign-in's cleanup.
    await database.query("UPDATE admin_sessions SET expires_at=NOW() - INTERVAL '1 day'")
    assert.equal((await admin(new Request('https://legacy.example.test/api/admin/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ credential: 'fixture-admin-secret' }) }), {} as never)).status, 200)
    assert.equal((await database.query<{ count: number }>("SELECT count(*)::int AS count FROM admin_audit_log WHERE action='create_manual_block' AND session_id IS NOT NULL")).rows[0].count, 1)

    const { default: importBookly } = await import('../../netlify/functions/bookly-import.mts')
    assert.equal((await importBookly(new Request('https://legacy.example.test/api/internal/bookly-import', { method: 'POST', headers: { authorization: 'Bearer wrong-token' }, body: '{}' }), {} as never)).status, 401)
  } finally {
    globalThis.fetch = originalFetch
    for (const [key, value] of previous) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
    await database.stop()
  }
})
