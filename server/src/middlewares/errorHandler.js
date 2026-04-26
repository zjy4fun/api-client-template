import { ErrorCodes } from '../errors/errorCodes.js'
import { AppError } from '../errors/AppError.js'

export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      success: false,
      code: err.code,
      message: err.message,
      severity: err.severity,
      details: err.details,
      requestId: req.id ?? null,
    })
  }

  console.error('[UNHANDLED_API_ERROR]', err)

  return res.status(500).json({
    success: false,
    code: ErrorCodes.UNKNOWN_ERROR,
    message: 'Internal server error',
    severity: 'error',
    details: null,
    requestId: req.id ?? null,
  })
}
