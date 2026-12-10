import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import type { Config, Context } from '@netlify/functions'
import { ApiError, apiError, asRecord, json, readJson } from './_shared/api.mts'
import { databaseClient, withTransaction } from './_shared/database.mts'
import { requiredEnv, requiredHttpsUrl } from './_shared/runtime.mts'
import { newRecordId } from './_shared/validation.mts'

const cookieName = '__Host-legacy-admin'
const hash = (value: string) => createHash('sha256').update(value).digest('hex')

function cookie(request: Request) {
  return request.headers.get('cookie')?.split(';').map((item) => item.trim()).find((item) => item.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1)
}

function equalSecret(left: string, right: string) {
  const a = Buffer.from(left)
  const b = Buffer.from(right)
  return a.length === b.length && timingSafeEqual(a, b)
}

async function session(request: Request, requireCsrf = false) {
  const token = cookie(request)
  if (!token) throw new ApiError(401, 'admin_auth_required', 'Sign in to view studio records.')
  const client = await databaseClient()
  try {
    const result = await client.query<{ id: string; csrf_hash: string }>('SELECT id, csrf_hash FROM admin_sessions WHERE token_hash=$1 AND expires_at > NOW()', [hash(token)])
    const active = result.rows[0]
    if (!active) throw new ApiError(401, 'admin_auth_required', 'Sign in to view studio records.')
    if (requireCsrf) {
      // Same-origin writes only: the public domain, or the host serving this request (the Netlify address before and during the domain cutover).
      const origin = request.headers.get('origin')
      const sameOrigin = origin !== null && (origin === requiredHttpsUrl('PUBLIC_SITE_URL').origin || origin === new URL(request.url).origin)
      if (!sameOrigin || !equalSecret(hash(request.headers.get('x-csrf-token') ?? ''), active.csrf_hash)) throw new ApiError(403, 'admin_csrf_rejected', 'The studio action could not be verified.')
    }
    return active
  } finally { client.release() }
}

async function signIn(request: Request) {
  const body = asRecord(await readJson(request))
  if (typeof body.credential !== 'string' || !equalSecret(body.credential, requiredEnv('ADMIN_OPERATOR_SECRET'))) throw new ApiError(401, 'admin_auth_rejected', 'The studio credential was not accepted.')
  const minutes = Number(requiredEnv('ADMIN_SESSION_TTL_MINUTES'))
  if (!Number.isInteger(minutes) || minutes < 5 || minutes > 720) throw new ApiError(503, 'service_configuration_unavailable', 'The studio session is being configured.')
  const token = randomBytes(32).toString('base64url')
  const csrfToken = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + minutes * 60_000)
  await withTransaction(async (client) => {
    // Sessions named in the audit log are kept (expired) so the trail stays intact.
    await client.query('DELETE FROM admin_sessions session WHERE session.expires_at <= NOW() AND NOT EXISTS (SELECT 1 FROM admin_audit_log audit WHERE audit.session_id=session.id)')
    await client.query('INSERT INTO admin_sessions (id,token_hash,csrf_hash,expires_at) VALUES ($1,$2,$3,$4)', [newRecordId(), hash(token), hash(csrfToken), expiresAt.toISOString()])
  })
  const response = json({ authenticated: true, csrfToken, expiresAt: expiresAt.toISOString() })
  response.headers.set('set-cookie', `${cookieName}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${minutes * 60}`)
  return response
}

async function dashboard(request: Request) {
  await session(request)
  const url = new URL(request.url)
  const scope = url.searchParams.get('scope') === 'history' ? 'history' : 'upcoming'
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit') ?? 50), 1), 100)
  const client = await databaseClient()
  try {
    const rows = await client.query<Record<string, unknown>>(
      `SELECT reservation.id,reservation.status,reservation.source_status,reservation.starts_at,reservation.ends_at,reservation.customer_name,reservation.customer_email,reservation.customer_phone,reservation.customer_notes,COALESCE(service.id,'') AS service_id,COALESCE(service.name,NULLIF(archive.raw->>'custom_service_name',''),'Studio hold') AS service_name,staff.id AS staff_id,staff.display_name,session.payment_status
       FROM booking_reservations reservation
       -- Imported Bookly holds (e.g. a custom-named live session) carry no catalog service; keep them visible.
       LEFT JOIN studio_services service ON service.id=reservation.service_id
       LEFT JOIN legacy_appointment_archive archive ON archive.source_bookly_id=reservation.source_bookly_appointment_id
       JOIN studio_staff staff ON staff.id=reservation.staff_id LEFT JOIN stripe_checkout_sessions session ON session.booking_id=reservation.id
       WHERE ${scope === 'history' ? "reservation.starts_at <= NOW()" : "reservation.starts_at > NOW()"}
       ORDER BY reservation.starts_at ${scope === 'history' ? 'DESC' : 'ASC'} LIMIT $1`, [limit],
    )
    return json({ bookings: rows.rows.map((row) => ({ id: row.id, status: row.status, sourceStatus: row.source_status ?? undefined, startsAt: row.starts_at, endsAt: row.ends_at, service: { id: row.service_id, name: row.service_name }, staff: { id: row.staff_id, displayName: row.display_name }, customer: { name: row.customer_name, email: row.customer_email, phone: row.customer_phone ?? undefined }, notes: row.customer_notes ?? undefined, paymentStatus: row.payment_status ?? undefined })) })
  } finally { client.release() }
}

async function inquiries(request: Request) {
  await session(request)
  const limit = Math.min(Math.max(Number(new URL(request.url).searchParams.get('limit') ?? 50), 1), 100)
  const client = await databaseClient()
  try {
    const rows = await client.query<Record<string, unknown>>('SELECT id,name,email,phone,message,notification_state,created_at FROM contact_submissions ORDER BY created_at DESC LIMIT $1', [limit])
    return json({ inquiries: rows.rows.map((row) => ({ id: row.id, name: row.name, email: row.email, phone: row.phone ?? undefined, message: row.message, notificationState: row.notification_state, createdAt: row.created_at })) })
  } finally { client.release() }
}

async function cancelBooking(request: Request, bookingId: string) {
  const active = await session(request, true)
  const result = await withTransaction(async (client) => {
    const booking = await client.query<{ id: string; status: string; payment_status: string | null }>('SELECT reservation.id,reservation.status,session.payment_status FROM booking_reservations reservation LEFT JOIN stripe_checkout_sessions session ON session.booking_id=reservation.id WHERE reservation.id=$1 FOR UPDATE OF reservation', [bookingId])
    if (!booking.rows[0]) throw new ApiError(404, 'booking_not_found', 'Booking not found.')
    if (booking.rows[0].status === 'cancelled') return booking.rows[0]
    await client.query("UPDATE booking_reservations SET status='cancelled',hold_expires_at=NULL,updated_at=NOW() WHERE id=$1", [bookingId])
    await client.query('INSERT INTO admin_audit_log (id,session_id,action,entity_type,entity_id) VALUES ($1,$2,$3,$4,$5)', [newRecordId(), active.id, 'cancel_without_refund', 'booking', bookingId])
    return booking.rows[0]
  })
  return json({ id: bookingId, status: 'cancelled', refundIssued: false, paymentActionRequired: result.payment_status === 'paid' })
}

async function manualBlock(request: Request) {
  const active = await session(request, true)
  const body = asRecord(await readJson(request))
  if (typeof body.startsAt !== 'string' || typeof body.endsAt !== 'string' || typeof body.reason !== 'string' || !body.reason.trim() || body.reason.trim().length > 500 || !/[zZ]|[+-]\d{2}:\d{2}$/.test(body.startsAt) || !/[zZ]|[+-]\d{2}:\d{2}$/.test(body.endsAt)) throw new ApiError(400, 'invalid_request', 'Use timezone-aware block times and a reason of 500 characters or fewer.')
  const reason = body.reason.trim()
  const startsAt = new Date(body.startsAt); const endsAt = new Date(body.endsAt)
  if (Number.isNaN(startsAt.valueOf()) || Number.isNaN(endsAt.valueOf()) || endsAt <= startsAt) throw new ApiError(400, 'invalid_request', 'Use a valid future block range.')
  const id = newRecordId()
  await withTransaction(async (client) => {
    await client.query('INSERT INTO operator_blocks (id,staff_id,starts_at,ends_at,reason) VALUES ($1,$2,$3,$4,$5)', [id, typeof body.staffId === 'string' ? body.staffId : null, startsAt.toISOString(), endsAt.toISOString(), reason])
    await client.query('INSERT INTO admin_audit_log (id,session_id,action,entity_type,entity_id) VALUES ($1,$2,$3,$4,$5)', [newRecordId(), active.id, 'create_manual_block', 'operator_block', id])
  })
  return json({ id, startsAt: startsAt.toISOString(), endsAt: endsAt.toISOString() }, 201)
}

export default async (request: Request, _context: Context) => {
  try {
    const path = new URL(request.url).pathname
    if (request.method === 'POST' && path === '/api/admin/session') return await signIn(request)
    if (request.method === 'POST' && path === '/api/admin/logout') {
      const active = await session(request, true)
      // Expire rather than delete: audit rows reference the session.
      await withTransaction(async (client) => { await client.query('UPDATE admin_sessions SET expires_at=NOW() WHERE id=$1', [active.id]) })
      const response = new Response(null, { status: 204 })
      response.headers.set('set-cookie', `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`)
      return response
    }
    if (request.method === 'GET' && path === '/api/admin/dashboard') return await dashboard(request)
    if (request.method === 'GET' && path === '/api/admin/inquiries') return await inquiries(request)
    const cancelMatch = path.match(/^\/api\/admin\/bookings\/([0-9a-f-]{36})\/cancel$/i)
    if (request.method === 'POST' && cancelMatch) return await cancelBooking(request, cancelMatch[1])
    if (request.method === 'POST' && path === '/api/admin/blocks') return await manualBlock(request)
    throw new ApiError(404, 'not_found', 'Studio endpoint not found.')
  } catch (error) { return apiError(error) }
}

export const config: Config = { path: '/api/admin/*', rateLimit: { aggregateBy: 'ip', windowSize: 60, windowLimit: 30 } }
