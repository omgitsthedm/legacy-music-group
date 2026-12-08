import { database } from './database.mts'
import type { BookingCatalog } from './contracts.mts'

type CatalogRow = {
  service_id: string
  service_name: string
  service_description: string | null
  staff_id: string
  staff_name: string
  image_url: string | null
  duration_minutes: number
  price_cents: number
  currency: string
  option_label: string | null
}

export async function getBookingCatalog(): Promise<BookingCatalog> {
  const db = database()
  const [settingsResult, catalogResult] = await Promise.all([
    db.sql<{ value: string }>`SELECT value #>> '{}' AS value FROM studio_settings WHERE key = 'timezone'`,
    db.sql<CatalogRow>`
      SELECT
        service.id AS service_id,
        service.name AS service_name,
        service.description AS service_description,
        staff.id AS staff_id,
        staff.display_name AS staff_name,
        staff.image_url,
        option.duration_minutes,
        option.price_cents,
        option.currency,
        option.label AS option_label
      FROM staff_service_options option
      JOIN studio_services service ON service.id = option.service_id
      JOIN studio_staff staff ON staff.id = option.staff_id
      WHERE option.active = TRUE AND service.active = TRUE AND staff.active = TRUE
      ORDER BY service.name, option.duration_minutes, option.price_cents, staff.display_name
    `,
  ])
  const timezone = settingsResult[0]?.value
  if (!timezone) throw new Error('Native booking catalog has no configured timezone.')

  const serviceMap = new Map<string, BookingCatalog['services'][number]>()
  const staffMap = new Map<string, BookingCatalog['staff'][number]>()
  for (const row of catalogResult) {
    let service = serviceMap.get(row.service_id)
    if (!service) {
      service = { id: row.service_id, name: row.service_name, ...(row.service_description ? { description: row.service_description } : {}), durationOptions: [] }
      serviceMap.set(row.service_id, service)
    }
    const matchingOption = service.durationOptions.find((option) => option.durationMinutes === row.duration_minutes && option.priceCents === row.price_cents && option.currency === row.currency && option.label === (row.option_label ?? undefined))
    if (matchingOption) matchingOption.staffIds.push(row.staff_id)
    else service.durationOptions.push({ durationMinutes: row.duration_minutes, priceCents: row.price_cents, currency: row.currency, ...(row.option_label ? { label: row.option_label } : {}), staffIds: [row.staff_id] })

    let staff = staffMap.get(row.staff_id)
    if (!staff) {
      staff = { id: row.staff_id, displayName: row.staff_name, ...(row.image_url ? { imageUrl: row.image_url } : {}), serviceIds: [] }
      staffMap.set(row.staff_id, staff)
    }
    if (!staff.serviceIds.includes(row.service_id)) staff.serviceIds.push(row.service_id)
  }
  return { timezone, services: [...serviceMap.values()], staff: [...staffMap.values()] }
}
