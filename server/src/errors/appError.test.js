import { describe, expect, it } from 'vitest'
import { AppError } from './AppError.js'
import { ErrorCodes } from './errorCodes.js'

describe('AppError', () => {
  it('captures code, status, severity, details, and message', () => {
    const error = new AppError({
      code: ErrorCodes.VALIDATION_ERROR,
      message: 'Invalid payload',
      status: 422,
      severity: 'warning',
      details: { field: 'email' },
    })

    expect(error).toBeInstanceOf(Error)
    expect(error.code).toBe(ErrorCodes.VALIDATION_ERROR)
    expect(error.status).toBe(422)
    expect(error.severity).toBe('warning')
    expect(error.details).toEqual({ field: 'email' })
    expect(error.message).toBe('Invalid payload')
  })
})
