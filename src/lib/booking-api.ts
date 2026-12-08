const API_BASE = '/api'

export type BookingDuration = {
  durationMinutes: number
  label?: string
  priceCents?: number
  currency?: string
  staffIds: string[]
}

export type BookingService = {
  id: string
  name: string
  description?: string
  durationOptions: BookingDuration[]
}

export type BookingStaff = {
  id: string
  displayName: string
  serviceIds?: string[]
}

export type BookingCatalog = {
  services: BookingService[]
  staff: BookingStaff[]
}

export type AvailabilitySlot = {
  startIso: string
  staffId: string
  endIso?: string
}

export type CustomerDetails = {
  name: string
  email: string
  phone: string
  notes?: string
}

export type ContactRequest = CustomerDetails & { message: string }

export type BookingStatus = 'pending' | 'paid' | 'failed' | 'expired'

export type BookingStatusResponse = {
  status: BookingStatus
  booking?: {
    serviceName: string
    staffName?: string
    startIso: string
    durationMinutes: number
  }
}

export class BookingApiError extends Error {
  readonly status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'BookingApiError'
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { Accept: 'application/json', ...init?.headers },
    })
  } catch {
    throw new BookingApiError('We could not reach the studio booking service. Please check your connection and try again.')
  }

  const body = await response.json().catch(() => null) as Record<string, unknown> | null
  if (!response.ok) {
    const error = body?.error as Record<string, unknown> | undefined
    const message = typeof error?.message === 'string'
      ? error.message
      : typeof body?.error === 'string'
        ? body.error
      : typeof body?.message === 'string'
        ? body.message
        : 'The studio could not complete that request. Please try again.'
    throw new BookingApiError(message, response.status)
  }

  return body as T
}

export function getBookingCatalog() {
  return request<BookingCatalog>('/booking/catalog')
}

export function getAvailability(params: {
  serviceId: string
  staffId: string
  date: string
  durationMinutes: number
}) {
  const search = new URLSearchParams({
    serviceId: params.serviceId,
    staffId: params.staffId,
    date: params.date,
    durationMinutes: String(params.durationMinutes),
  })
  return request<{ slots: AvailabilitySlot[] }>(`/booking/availability?${search}`)
}

const idempotencyKeys = new Map<string, string>()

function requestKey(scope: string, payload: unknown) {
  return `${scope}:${JSON.stringify(payload)}`
}

async function idempotentRequest<T>(scope: string, path: string, payload: unknown) {
  const fingerprint = requestKey(scope, payload)
  const idempotencyKey = idempotencyKeys.get(fingerprint) ?? crypto.randomUUID()
  idempotencyKeys.set(fingerprint, idempotencyKey)
  try {
    const response = await request<T>(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
      body: JSON.stringify(payload),
    })
    idempotencyKeys.delete(fingerprint)
    return response
  } catch (error) {
    if (error instanceof BookingApiError && error.status !== undefined && error.status < 500) idempotencyKeys.delete(fingerprint)
    throw error
  }
}

export function createCheckout(payload: {
  serviceId: string
  staffId: string
  startIso: string
  durationMinutes: number
  customer: CustomerDetails
}) {
  return idempotentRequest<{ checkoutUrl: string }>('checkout', '/booking/checkout', payload)
}

export function getBookingStatus(sessionId: string) {
  return request<BookingStatusResponse>(`/booking/status?${new URLSearchParams({ session_id: sessionId })}`)
}

export function submitContactRequest(payload: ContactRequest) {
  return idempotentRequest<{ accepted: boolean, notificationState?: 'accepted' | 'pending', message?: string }>('contact', '/contact', payload)
}

export type StudioSession = { authenticated: true, csrfToken: string, expiresAt: string }
export type StudioBooking = {
  id: string
  status: string
  sourceStatus?: string
  startsAt: string
  endsAt: string
  service: { id: string, name: string }
  staff: { id: string, displayName: string }
  customer: { name: string, email: string, phone?: string }
  notes?: string
  paymentStatus: string
}
export type StudioInquiry = {
  id: string
  name: string
  email: string
  phone?: string
  message: string
  notificationState: string
  createdAt: string
}

export function createStudioSession(credential: string) {
  return request<StudioSession>('/admin/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
  })
}

export function getStudioBookings(scope: 'upcoming' | 'history') {
  return request<{ bookings: StudioBooking[], nextCursor?: string }>(`/admin/dashboard?${new URLSearchParams({ scope, limit: '50' })}`)
}

export function getStudioInquiries() {
  return request<{ inquiries: StudioInquiry[] }>('/admin/inquiries?limit=50')
}

function csrfHeaders(csrfToken: string) {
  return { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken }
}

export function cancelStudioBooking(id: string, csrfToken: string) {
  return request<{ id: string, status: 'cancelled', refundIssued: false, paymentActionRequired: boolean }>(`/admin/bookings/${encodeURIComponent(id)}/cancel`, {
    method: 'POST',
    headers: csrfHeaders(csrfToken),
  })
}

export function createStudioBlock(payload: { staffId?: string, startsAt: string, endsAt: string, reason: string }, csrfToken: string) {
  return request<{ id: string, startsAt: string, endsAt: string }>('/admin/blocks', {
    method: 'POST',
    headers: csrfHeaders(csrfToken),
    body: JSON.stringify(payload),
  })
}

export async function endStudioSession(csrfToken: string) {
  let response: Response
  try {
    response = await fetch(`${API_BASE}/admin/logout`, { method: 'POST', headers: { Accept: 'application/json', 'X-CSRF-Token': csrfToken } })
  } catch {
    throw new BookingApiError('We could not reach the studio service. Please try again.')
  }
  if (!response.ok) throw new BookingApiError('The studio session could not be closed. Please try again.')
}
