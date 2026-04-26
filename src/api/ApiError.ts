import type { AxiosError } from 'axios'
import { ErrorCodes, type ApiSeverity, type ErrorCode } from './errorCodes'

export interface ApiErrorPayload {
  code: ErrorCode
  message: string
  status?: number
  severity?: ApiSeverity
  details?: unknown
  requestId?: string | null
  raw?: unknown
}

interface BackendErrorBody {
  code?: string
  message?: string
  severity?: ApiSeverity
  details?: unknown
  requestId?: string | null
}

export class ApiError extends Error {
  code: ErrorCode
  status?: number
  severity: ApiSeverity
  details?: unknown
  requestId?: string | null
  raw?: unknown

  constructor(payload: ApiErrorPayload) {
    super(payload.message)
    this.name = 'ApiError'
    this.code = payload.code
    this.status = payload.status
    this.severity = payload.severity ?? 'error'
    this.details = payload.details
    this.requestId = payload.requestId
    this.raw = payload.raw
  }

  static fromAxiosError(error: AxiosError): ApiError {
    if (error.code === 'ECONNABORTED') {
      return new ApiError({
        code: ErrorCodes.TIMEOUT_ERROR,
        message: 'Request timeout. Please try again.',
        severity: 'error',
        raw: error,
      })
    }

    if (!error.response) {
      return new ApiError({
        code: ErrorCodes.NETWORK_ERROR,
        message: 'Network error. Please check your connection.',
        severity: 'error',
        raw: error,
      })
    }

    const body = error.response.data as BackendErrorBody | undefined

    return new ApiError({
      code: body?.code || ErrorCodes.HTTP_ERROR,
      message: body?.message || `HTTP error: ${error.response.status}`,
      status: error.response.status,
      severity: body?.severity || 'error',
      details: body?.details,
      requestId: body?.requestId,
      raw: error,
    })
  }
}
