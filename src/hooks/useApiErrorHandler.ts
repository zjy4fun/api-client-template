import { useEffect } from 'react'
import toast from 'react-hot-toast'
import { ApiError } from '../api/ApiError'
import { ErrorCodes } from '../api/errorCodes'
import type { ApiNoticePayload } from '../api/http'

function redirectToLogin() {
  localStorage.removeItem('access_token')
  // In real apps, prefer router navigation: navigate('/login')
  console.info('[AUTH] redirect to login')
}

function toastWarning(message: string) {
  toast(message, { icon: '⚠️' })
}

export function useApiErrorHandler() {
  useEffect(() => {
    function handleError(event: Event) {
      const error = (event as CustomEvent<ApiError>).detail

      switch (error.code) {
        case ErrorCodes.UNAUTHORIZED:
        case ErrorCodes.TOKEN_EXPIRED:
          toast.error('登录已过期，请重新登录')
          redirectToLogin()
          break

        case ErrorCodes.FORBIDDEN:
          toast.error('你没有权限执行此操作')
          break

        case ErrorCodes.USER_NOT_FOUND:
          toast.error('用户不存在')
          break

        case ErrorCodes.USER_DISABLED:
          toast.error('用户已被禁用')
          break

        case ErrorCodes.VALIDATION_ERROR:
          toast.error(error.message || '提交内容有误，请检查后重试')
          break

        case ErrorCodes.RATE_LIMITED:
          toast.error('操作太频繁，请稍后再试')
          break

        case ErrorCodes.SERVICE_UNAVAILABLE:
          toast.error('服务暂时不可用，请稍后再试')
          break

        case ErrorCodes.NETWORK_ERROR:
          toast.error('网络异常，请检查网络连接')
          break

        case ErrorCodes.TIMEOUT_ERROR:
          toast.error('请求超时，请稍后重试')
          break

        default:
          toast.error(error.message || '发生未知错误')
      }
    }

    function handleWarning(event: Event) {
      const warning = (event as CustomEvent<ApiNoticePayload>).detail

      switch (warning.code) {
        case ErrorCodes.QUOTA_LOW_WARNING:
          toastWarning('额度即将用完，请及时处理')
          break

        case ErrorCodes.RATE_LIMIT_WARNING:
          toastWarning('请求频率较高，请注意操作频率')
          break

        default:
          toastWarning(warning.message)
      }
    }

    window.addEventListener('api-error', handleError)
    window.addEventListener('api-warning', handleWarning)

    return () => {
      window.removeEventListener('api-error', handleError)
      window.removeEventListener('api-warning', handleWarning)
    }
  }, [])
}
