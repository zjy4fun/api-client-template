import express from 'express'
import { z } from 'zod'
import { AppError } from '../errors/AppError.js'
import { ErrorCodes } from '../errors/errorCodes.js'

export const userRouter = express.Router()

const demoUser = {
  id: 'u_demo',
  name: 'Demo User',
  email: 'demo@example.com',
}

function requireAuth(req, _res, next) {
  const authorization = req.headers.authorization

  if (!authorization) {
    return next(
      new AppError({
        code: ErrorCodes.UNAUTHORIZED,
        message: 'Please login first',
        status: 401,
      }),
    )
  }

  if (authorization === 'Bearer expired-token') {
    return next(
      new AppError({
        code: ErrorCodes.TOKEN_EXPIRED,
        message: 'Session expired. Please login again.',
        status: 401,
      }),
    )
  }

  next()
}

userRouter.get('/me', requireAuth, (_req, res) => {
  res.json({
    success: true,
    code: ErrorCodes.SUCCESS,
    message: 'OK',
    data: demoUser,
  })
})

userRouter.patch('/me', requireAuth, (req, res, next) => {
  const schema = z.object({
    name: z.string().min(2).optional(),
    email: z.string().email().optional(),
  })

  const result = schema.safeParse(req.body)

  if (!result.success) {
    return next(
      new AppError({
        code: ErrorCodes.VALIDATION_ERROR,
        message: 'Invalid profile payload',
        status: 422,
        details: result.error.flatten(),
      }),
    )
  }

  res.json({
    success: true,
    code: ErrorCodes.SUCCESS,
    message: 'Profile updated',
    data: {
      ...demoUser,
      ...result.data,
    },
  })
})

userRouter.get('/quota', (_req, res) => {
  res.json({
    success: true,
    code: ErrorCodes.QUOTA_LOW_WARNING,
    message: 'Your quota is running low',
    severity: 'warning',
    data: {
      remaining: 12,
      limit: 100,
    },
  })
})

userRouter.get('/not-found-demo', (_req, _res, next) => {
  next(
    new AppError({
      code: ErrorCodes.USER_NOT_FOUND,
      message: 'User not found',
      status: 404,
      details: { userId: 'missing-demo-user' },
    }),
  )
})

userRouter.get('/disabled-demo', (_req, _res, next) => {
  next(
    new AppError({
      code: ErrorCodes.USER_DISABLED,
      message: 'User has been disabled',
      status: 403,
      details: { reason: 'compliance_hold' },
    }),
  )
})

userRouter.get('/forbidden-demo', (_req, _res, next) => {
  next(
    new AppError({
      code: ErrorCodes.FORBIDDEN,
      message: 'Admin permission is required',
      status: 403,
      details: { requiredRole: 'admin' },
    }),
  )
})

userRouter.get('/rate-limited-demo', (_req, _res, next) => {
  next(
    new AppError({
      code: ErrorCodes.RATE_LIMITED,
      message: 'Too many requests. Please slow down.',
      status: 429,
      details: { retryAfterSeconds: 30 },
    }),
  )
})

userRouter.get('/service-unavailable-demo', (_req, _res, next) => {
  next(
    new AppError({
      code: ErrorCodes.SERVICE_UNAVAILABLE,
      message: 'Upstream service is temporarily unavailable',
      status: 503,
      details: { upstream: 'billing-service' },
    }),
  )
})
