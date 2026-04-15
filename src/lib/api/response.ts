import { NextResponse } from 'next/server'

type ApiSuccessData = {
  success: true
  data: unknown
  message?: string
  meta?: {
    page?: number
    limit?: number
    total?: number
    totalPages?: number
  }
}

type ApiErrorData = {
  success: false
  error: {
    code: string
    message: string
    details?: unknown
  }
}

export function apiSuccess(data: unknown, message?: string, status = 200, meta?: ApiSuccessData['meta']) {
  return NextResponse.json({
    success: true,
    data,
    ...(message && { message }),
    ...(meta && { meta }),
  } satisfies ApiSuccessData, { status })
}

export function apiError(message: string, code = 'BAD_REQUEST', status = 400, details?: unknown) {
  return NextResponse.json({
    success: false,
    error: {
      code,
      message,
      ...(details && { details }),
    },
  } satisfies ApiErrorData, { status })
}

export function apiCreated(data: unknown, message = 'Created successfully') {
  return apiSuccess(data, message, 201)
}

export function apiUnauthorized(message = 'Unauthorized') {
  return apiError(message, 'UNAUTHORIZED', 401)
}

export function apiForbidden(message = 'Forbidden') {
  return apiError(message, 'FORBIDDEN', 403)
}

export function apiNotFound(message = 'Resource not found') {
  return apiError(message, 'NOT_FOUND', 404)
}
