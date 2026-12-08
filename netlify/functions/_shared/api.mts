export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message)
  }
}

export function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: {
      'cache-control': 'no-store',
    },
  })
}

export function apiError(error: unknown) {
  if (error instanceof ApiError) {
    return json({ error: { code: error.code, message: error.message, fields: error.fields } }, error.status)
  }
  console.error('Legacy API request failed')
  return json({ error: { code: 'internal_error', message: 'The request could not be completed. Please try again.' } }, 500)
}

export function requireMethod(request: Request, method: string) {
  if (request.method !== method) throw new ApiError(405, 'method_not_allowed', 'Method not allowed.')
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json()
  } catch {
    throw new ApiError(400, 'invalid_json', 'The request body must be valid JSON.')
  }
}

export function asRecord(value: unknown, message = 'The request body is invalid.'): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new ApiError(400, 'invalid_request', message)
  return value as Record<string, unknown>
}
