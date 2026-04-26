import { describe, expect, it } from 'vitest'
import type { AxiosError } from 'axios'
import { ApiError } from './ApiError'
import { ErrorCodes } from './errorCodes'

describe('ApiError.fromAxiosError', () => {
  it('maps axios timeout errors to TIMEOUT_ERROR', () => {
    const error = { code: 'ECONNABORTED' } as AxiosError

    const apiError = ApiError.fromAxiosError(error)

    expect(apiError.code).toBe(ErrorCodes.TIMEOUT_ERROR)
    expect(apiError.severity).toBe('error')
  })

  it('maps missing response to NETWORK_ERROR', () => {
    const error = { code: 'ERR_NETWORK' } as AxiosError

    const apiError = ApiError.fromAxiosError(error)

    expect(apiError.code).toBe(ErrorCodes.NETWORK_ERROR)
  })

  it('preserves backend code, message, status, severity, and details', () => {
    const error = {
      response: {
        status: 403,
        data: {
          code: ErrorCodes.FORBIDDEN,
          message: 'No permission',
          severity: 'error',
          details: { scope: 'admin' },
        },
      },
    } as unknown as AxiosError

    const apiError = ApiError.fromAxiosError(error)

    expect(apiError.code).toBe(ErrorCodes.FORBIDDEN)
    expect(apiError.status).toBe(403)
    expect(apiError.message).toBe('No permission')
    expect(apiError.details).toEqual({ scope: 'admin' })
  })
})
