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
}
