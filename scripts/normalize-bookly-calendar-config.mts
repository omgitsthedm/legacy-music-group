import { chmod, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const args = new Map<string, string>()
for (let index = 2; index < process.argv.length; index += 1) {
  const value = process.argv[index]
  if (value.startsWith('--') && process.argv[index + 1]) args.set(value.slice(2), process.argv[index + 1])
}
const input = args.get('input-dir')
const output = args.get('output')
if (!input || !output) throw new Error('Usage: tsx scripts/normalize-bookly-calendar-config.mts --input-dir <private-dir> --output <private-json>')

type Option = { option_name: string; option_value: string }
const optionsFile = JSON.parse(await readFile(resolve(input, 'wordpress-options-private.json'), 'utf8')) as { options: Option[] }
const migration = JSON.parse(await readFile(resolve(input, 'bookly-migration-private.json'), 'utf8')) as { staff: Array<Record<string, unknown>> }
const option = (name: string) => optionsFile.options.find((item) => item.option_name === name)?.option_value ?? ''
const parseGoogleData = (value: unknown) => {
  if (typeof value !== 'string' || !value) return null
  try {
    const parsed: unknown = JSON.parse(value)
    if (!parsed || typeof parsed !== 'object') return null
    const record = parsed as Record<string, unknown>
    const calendar = record.calendar as Record<string, unknown> | undefined
    const token = typeof record.token === 'string' ? JSON.parse(record.token) as Record<string, unknown> : undefined
    if (typeof calendar?.id !== 'string' || typeof token?.refresh_token !== 'string') return null
    return { calendarId: calendar.id, refreshToken: token.refresh_token }
  } catch { return null }
}

const normalizedStaff = migration.staff.map((staff) => ({ staffId: (typeof staff.id === 'string' || typeof staff.id === 'number') ? `bookly-staff-${staff.id}` : null, google: parseGoogleData(staff.google_data), hadGoogleData: Boolean(staff.google_data) }))
const config = {
  version: 1,
  syncMode: option('bookly_gc_sync_mode'),
  clientId: option('bookly_gc_client_id'),
  clientSecret: option('bookly_gc_client_secret'),
  eventTitleTemplate: option('bookly_gc_event_title'),
  eventDescriptionTemplate: option('bookly_gc_event_description'),
  staff: normalizedStaff.flatMap((staff) => staff.google && staff.staffId ? [{ staffId: staff.staffId, ...staff.google }] : []),
  unresolvedStaffIds: normalizedStaff.flatMap((staff) => staff.hadGoogleData && !staff.google && staff.staffId ? [staff.staffId] : []),
}
if (config.syncMode !== '2-way' || !config.clientId || !config.clientSecret || config.staff.length === 0) throw new Error('Private export does not contain a usable two-way Google Calendar configuration.')
await writeFile(resolve(output), `${JSON.stringify(config, null, 2)}\n`, { mode: 0o600 })
await chmod(resolve(output), 0o600)
console.log(`Wrote ${config.staff.length} private Google Calendar staff configurations to ${dirname(resolve(output))}.`)
