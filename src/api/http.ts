import axios, { type AxiosError, type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import { ApiError } from './ApiError'
import { ErrorCodes, type ApiSeverity } from './errorCodes'

export interface ApiResponse<T = unknown> {
  success: boolean
  code: string
  message: string
  data?: T
  severity?: ApiSeverity
  details?: unknown
  requestId?: string | null
}

export interface RequestOptions extends AxiosRequestConfig {
  silent?: boolean
  skipGlobalErrorHandler?: boolean
}

export interface ApiNoticePayload {
  code: string
  message: string
  severity: ApiSeverity
  details?: unknown
  requestId?: string | null
}

const http: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
  },
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

function isApiResponse(value: unknown): value is ApiResponse {
  return Boolean(value && typeof value === 'object' && 'success' in value && 'code' in value)
}

function emitApiWarning(body: ApiResponse) {
  window.dispatchEvent(
    new CustomEvent<ApiNoticePayload>('api-warning', {
      detail: {
        code: body.code,
        message: body.message,
        severity: body.severity || 'warning',
        details: body.details,
        requestId: body.requestId,
      },
    }),
  )
}

http.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const body = response.data

    if (!isApiResponse(body)) {
      return response
    }

    if (body.success) {
      if (body.severity === 'warning' || body.code.endsWith('_WARNING')) {
        emitApiWarning(body)
      }

      return response
    }

    throw new ApiError({
      code: body.code || ErrorCodes.UNKNOWN_ERROR,
      message: body.message || 'Request failed',
      status: response.status,
      severity: body.severity || 'error',
      details: body.details,
      requestId: body.requestId,
      raw: response,
    })
  },
  (error: AxiosError) => Promise.reject(ApiError.fromAxiosError(error)),
)

function emitApiError(error: ApiError, options?: RequestOptions) {
  if (options?.silent || options?.skipGlobalErrorHandler) {
    return
  }

  window.dispatchEvent(
    new CustomEvent<ApiError>('api-error', {
      detail: error,
    }),
  )
}

export async function request<T = unknown>(options: RequestOptions): Promise<T> {
  try {
    const response = await http.request<ApiResponse<T>>(options)
    const body = response.data

    if (isApiResponse(body)) {
      return body.data as T
    }

    return body as T
  } catch (error) {
    const apiError =
      error instanceof ApiError
        ? error
        : new ApiError({
            code: ErrorCodes.UNKNOWN_ERROR,
            message: 'Unknown error',
            raw: error,
          })

    emitApiError(apiError, options)
    throw apiError
  }
}

export default http
