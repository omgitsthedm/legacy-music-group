import { timingSafeEqual } from 'node:crypto'
import type { Config, Context } from '@netlify/functions'
import { ApiError, apiError, asRecord, json, readJson, requireMethod } from './_shared/api.mts'
import { withTransaction } from './_shared/database.mts'
import { requiredEnv } from './_shared/runtime.mts'
import { newRecordId } from './_shared/validation.mts'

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
    const staff = Array.isArray(catalog.staff) ? catalog.staff : []
    const services = Array.isArray(catalog.services) ? catalog.services : []
    const options = Array.isArray(catalog.options) ? catalog.options : []
    const hours = Array.isArray(catalog.hours) ? catalog.hours : []
    const timeOff = Array.isArray(catalog.timeOff) ? catalog.timeOff : []
    const settings = asRecord(catalog.settings, 'Booking settings are required.')
    await withTransaction(async (client) => {
      const previous = await client.query<{ status: string }>('SELECT status FROM import_runs WHERE source_label=$1 AND source_checksum=$2', [sourceLabel, sourceChecksum])
      if (previous.rows[0]?.status === 'completed') return
      await client.query(`INSERT INTO import_runs (id,source_label,source_checksum,status) VALUES ($1,$2,$3,'started') ON CONFLICT (source_label,source_checksum) DO UPDATE SET status='started',completed_at=NULL`, [newRecordId(), sourceLabel, sourceChecksum])
      for (const row of staff) { const item = asRecord(row); await client.query(`INSERT INTO studio_staff (id,source_bookly_id,display_name,email,active,metadata) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO UPDATE SET display_name=EXCLUDED.display_name,email=EXCLUDED.email,active=EXCLUDED.active,metadata=EXCLUDED.metadata,updated_at=NOW()`, [item.id, item.sourceBooklyId ?? null, item.displayName, item.email ?? null, item.active !== false, item.metadata ?? {}]) }
      for (const row of services) { const item = asRecord(row); await client.query(`INSERT INTO studio_services (id,source_bookly_id,name,description,active,metadata) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name,description=EXCLUDED.description,active=EXCLUDED.active,metadata=EXCLUDED.metadata,updated_at=NOW()`, [item.id, item.sourceBooklyId ?? null, item.name, item.description ?? null, item.active !== false, item.metadata ?? {}]) }
      for (const row of options) { const item = asRecord(row); await client.query(`INSERT INTO staff_service_options (id,staff_id,service_id,duration_minutes,price_cents,currency,label,active,source_bookly_staff_service_id,metadata) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO UPDATE SET duration_minutes=EXCLUDED.duration_minutes,price_cents=EXCLUDED.price_cents,currency=EXCLUDED.currency,label=EXCLUDED.label,active=EXCLUDED.active,metadata=EXCLUDED.metadata`, [item.id,item.staffId,item.serviceId,item.durationMinutes,item.priceCents,item.currency,item.label ?? null,item.active !== false,item.sourceBooklyStaffServiceId ?? null,item.metadata ?? {}]) }
      for (const row of hours) { const item = asRecord(row); await client.query(`INSERT INTO staff_weekly_hours (id,staff_id,weekday,starts_at,ends_at) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO UPDATE SET weekday=EXCLUDED.weekday,starts_at=EXCLUDED.starts_at,ends_at=EXCLUDED.ends_at`, [item.id,item.staffId,item.weekday,item.startsAt,item.endsAt]) }
      for (const row of timeOff) { const item = asRecord(row); await client.query(`INSERT INTO staff_time_off (id,staff_id,starts_at,ends_at,source_bookly_id,reason) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO UPDATE SET starts_at=EXCLUDED.starts_at,ends_at=EXCLUDED.ends_at,reason=EXCLUDED.reason`, [item.id,item.staffId ?? null,item.startsAt,item.endsAt,item.sourceBooklyId ?? null,item.reason ?? null]) }
      for (const [key, value] of Object.entries(settings)) await client.query(`INSERT INTO studio_settings (key,value,updated_at) VALUES ($1,$2,NOW()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()`, [key, JSON.stringify(value)])
      await client.query(`UPDATE import_runs SET status='completed',completed_at=NOW() WHERE source_label=$1 AND source_checksum=$2`, [sourceLabel, sourceChecksum])
    })
    return json({ imported: true })
  } catch (error) { return apiError(error) }
}

export const config: Config = { path: '/api/internal/bookly-import', method: ['POST'] }
