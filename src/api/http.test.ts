/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterEach, describe, expect, it, vi } from 'vitest'
import axios from 'axios'
import { ErrorCodes } from './errorCodes'

vi.mock('axios')

const mockedAxios = vi.mocked(axios, true)

function mockAxiosInstance() {
  const handlers = {
    requestFulfilled: undefined as ((config: any) => any) | undefined,
    responseFulfilled: undefined as ((response: any) => any) | undefined,
    responseRejected: undefined as ((error: any) => any) | undefined,
  }

  const instance = {
    interceptors: {
      request: {
        use: vi.fn((fulfilled) => {
          handlers.requestFulfilled = fulfilled
        }),
      },
      response: {
        use: vi.fn((fulfilled, rejected) => {
          handlers.responseFulfilled = fulfilled
          handlers.responseRejected = rejected
        }),
      },
    },
    request: vi.fn(async (config) => {
      const response = config.__mockResponse
      if (config.__mockReject) {
        throw await handlers.responseRejected?.(config.__mockReject)
      }
      return handlers.responseFulfilled?.(response)
    }),
    __handlers: handlers,
  }

  mockedAxios.create.mockReturnValue(instance as any)
  return instance
}

afterEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
})

describe('request', () => {
  it('unwraps successful ApiResponse data', async () => {
    mockAxiosInstance()
    const { request } = await import('./http')

    await expect(
      request<{ name: string }>({
        url: '/user/me',
        method: 'GET',
        __mockResponse: {
          status: 200,
          data: {
            success: true,
            code: ErrorCodes.SUCCESS,
            message: 'OK',
            data: { name: 'Ada' },
          },
        },
      } as any),
    ).resolves.toEqual({ name: 'Ada' })
  })

  it('dispatches api-warning for successful warning responses', async () => {
    mockAxiosInstance()
    const listener = vi.fn()
    window.addEventListener('api-warning', listener)
    const { request } = await import('./http')

    await request({
      url: '/user/quota',
      method: 'GET',
      __mockResponse: {
        status: 200,
        data: {
          success: true,
          code: ErrorCodes.QUOTA_LOW_WARNING,
          message: 'Quota is low',
          severity: 'warning',
          data: { remaining: 3 },
        },
      },
    } as any)

    expect(listener).toHaveBeenCalledOnce()
    expect(listener.mock.calls[0][0].detail.code).toBe(ErrorCodes.QUOTA_LOW_WARNING)
    window.removeEventListener('api-warning', listener)
  })

  it('throws ApiError and dispatches api-error for business failures', async () => {
    mockAxiosInstance()
    const listener = vi.fn()
    window.addEventListener('api-error', listener)
    const { request } = await import('./http')

    await expect(
      request({
        url: '/user/me',
        method: 'GET',
        __mockResponse: {
          status: 200,
          data: {
            success: false,
            code: ErrorCodes.USER_NOT_FOUND,
            message: 'User not found',
            severity: 'error',
          },
        },
      } as any),
    ).rejects.toMatchObject({ code: ErrorCodes.USER_NOT_FOUND })

    expect(listener).toHaveBeenCalledOnce()
    expect(listener.mock.calls[0][0].detail).toMatchObject({
      name: 'ApiError',
      code: ErrorCodes.USER_NOT_FOUND,
    })
    window.removeEventListener('api-error', listener)
  })

  it('does not dispatch api-error when silent is true', async () => {
    mockAxiosInstance()
    const listener = vi.fn()
    window.addEventListener('api-error', listener)
    const { request } = await import('./http')

    await expect(
      request({
        url: '/user/me',
        method: 'GET',
        silent: true,
        __mockResponse: {
          status: 200,
          data: {
            success: false,
            code: ErrorCodes.USER_NOT_FOUND,
            message: 'User not found',
          },
        },
      } as any),
    ).rejects.toMatchObject({ code: ErrorCodes.USER_NOT_FOUND })

    expect(listener).not.toHaveBeenCalled()
    window.removeEventListener('api-error', listener)
  })
})
