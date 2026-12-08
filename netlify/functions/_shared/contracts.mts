export type CustomerInput = {
  name: string
  email: string
  phone?: string
  notes?: string
}

export type CheckoutInput = {
  customer: CustomerInput
  serviceId: string
  staffId: 'any' | string
  startIso: string
  durationMinutes: number
}

export type ContactInput = CustomerInput & {
  message: string
}

export type CatalogDurationOption = {
  durationMinutes: number
  priceCents: number
  currency: string
  label?: string
  staffIds: string[]
}

export type BookingCatalog = {
  timezone: string
  services: Array<{
    id: string
    name: string
    description?: string
    durationOptions: CatalogDurationOption[]
  }>
  staff: Array<{
    id: string
    displayName: string
    imageUrl?: string
    serviceIds: string[]
  }>
}

export type AvailabilitySlot = {
  startIso: string
  staffId: string
}
