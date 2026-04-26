import { request } from './http'

export interface User {
  id: string
  name: string
  email: string
}

export interface QuotaInfo {
  remaining: number
  limit: number
}

export const userApi = {
  getMe() {
    return request<User>({
      url: '/user/me',
      method: 'GET',
    })
  },

  getQuota() {
    return request<QuotaInfo>({
      url: '/user/quota',
      method: 'GET',
    })
  },

  updateProfile(payload: Partial<Pick<User, 'name' | 'email'>>) {
    return request<User>({
      url: '/user/me',
      method: 'PATCH',
      data: payload,
    })
  },

  silentGetMe() {
    return request<User>({
      url: '/user/me',
      method: 'GET',
      silent: true,
    })
  },

  getMissingUserDemo() {
    return request<never>({ url: '/user/not-found-demo', method: 'GET' })
  },

  getDisabledUserDemo() {
    return request<never>({ url: '/user/disabled-demo', method: 'GET' })
  },

  getForbiddenDemo() {
    return request<never>({ url: '/user/forbidden-demo', method: 'GET' })
  },

  updateInvalidProfileDemo() {
    return request<User>({
      url: '/user/me',
      method: 'PATCH',
      data: { email: 'not-an-email' },
    })
  },

  getRateLimitedDemo() {
    return request<never>({ url: '/user/rate-limited-demo', method: 'GET' })
  },

  getServiceUnavailableDemo() {
    return request<never>({ url: '/user/service-unavailable-demo', method: 'GET' })
  },
}
