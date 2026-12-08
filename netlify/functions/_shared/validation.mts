import { createHash, randomUUID } from 'node:crypto'
import { ApiError, asRecord } from './api.mts'
import type { CheckoutInput, ContactInput, CustomerInput } from './contracts.mts'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const calendarDatePattern = /^\d{4}-\d{2}-\d{2}$/
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function requiredText(value: unknown, field: string, maxLength: number) {
  if (typeof value !== 'string' || !value.trim()) throw new ApiError(400, 'invalid_request', 'Please complete the required fields.', { [field]: 'Required.' })
  const text = value.trim()
  if (text.length > maxLength) throw new ApiError(400, 'invalid_request', 'One or more fields are too long.', { [field]: `Use ${maxLength} characters or fewer.` })
  return text
}

function optionalText(value: unknown, field: string, maxLength: number) {
  if (value === undefined || value === null || value === '') return undefined
  return requiredText(value, field, maxLength)
}

export function parseCustomer(value: unknown): CustomerInput {
  const input = asRecord(value, 'Customer details are required.')
  const name = requiredText(input.name, 'name', 160)
  const email = requiredText(input.email, 'email', 254).toLowerCase()
  if (!emailPattern.test(email)) throw new ApiError(400, 'invalid_request', 'Please enter a valid email address.', { email: 'Enter a valid email address.' })
  return { name, email, phone: optionalText(input.phone, 'phone', 40), notes: optionalText(input.notes, 'notes', 5000) }
}

export function parseCheckout(value: unknown): CheckoutInput {
  const input = asRecord(value)
  const staffId = requiredText(input.staffId, 'staffId', 120)
  if (staffId !== 'any' && staffId.length < 2) throw new ApiError(400, 'invalid_request', 'Select a valid staff member.', { staffId: 'Invalid staff member.' })
  const startIso = requiredText(input.startIso, 'startIso', 80)
  const start = new Date(startIso)
  if (Number.isNaN(start.valueOf()) || !/[zZ]|[+-]\d{2}:\d{2}$/.test(startIso)) throw new ApiError(400, 'invalid_request', 'Choose a valid session time.', { startIso: 'Use a timezone-aware ISO date.' })
  if (start <= new Date()) throw new ApiError(400, 'unavailable', 'That session time is no longer available.', { startIso: 'Choose a future time.' })
  const durationMinutes = input.durationMinutes
  if (!Number.isInteger(durationMinutes) || typeof durationMinutes !== 'number' || durationMinutes <= 0 || durationMinutes > 1440) throw new ApiError(400, 'invalid_request', 'Choose a valid session duration.', { durationMinutes: 'Invalid duration.' })
  return {
    customer: parseCustomer(input.customer),
    serviceId: requiredText(input.serviceId, 'serviceId', 120),
    staffId,
    startIso: start.toISOString(),
    durationMinutes,
  }
}

export function parseContact(value: unknown): ContactInput {
  const input = asRecord(value)
  return { ...parseCustomer(input), message: requiredText(input.message, 'message', 5000) }
}

export function parseDate(value: string | null) {
  if (!value || !calendarDatePattern.test(value)) throw new ApiError(400, 'invalid_request', 'Use a calendar date in YYYY-MM-DD format.', { date: 'Invalid date.' })
  return value
}

export function parsePositiveInteger(value: string | null, field: string) {
  const number = Number(value)
  if (!Number.isInteger(number) || number <= 0 || number > 1440) throw new ApiError(400, 'invalid_request', `Choose a valid ${field}.`, { [field]: 'Invalid value.' })
  return number
}

export function requireIdempotencyKey(request: Request) {
  const key = request.headers.get('idempotency-key')
  if (!key || !uuidPattern.test(key)) throw new ApiError(400, 'idempotency_key_required', 'Provide a valid Idempotency-Key header before submitting.')
  return key.toLowerCase()
}

export function requestHash(value: unknown) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex')
}

export function newRecordId() {
  return randomUUID()
}
