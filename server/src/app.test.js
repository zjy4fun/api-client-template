import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { createApp } from './app.js'
import { ErrorCodes } from './errors/errorCodes.js'

describe('API server template', () => {
  const app = createApp()

  it('returns a typed unauthorized error when token is missing', async () => {
    const response = await request(app).get('/api/user/me').expect(401)

    expect(response.body).toMatchObject({
      success: false,
      code: ErrorCodes.UNAUTHORIZED,
      severity: 'error',
    })
  })

  it('returns normalized user data when token is present', async () => {
    const response = await request(app)
      .get('/api/user/me')
      .set('Authorization', 'Bearer demo-token')
      .expect(200)

    expect(response.body).toMatchObject({
      success: true,
      code: ErrorCodes.SUCCESS,
      data: {
        id: 'u_demo',
        name: 'Demo User',
      },
    })
  })

  it('can return success responses with warning codes', async () => {
    const response = await request(app).get('/api/user/quota').expect(200)

    expect(response.body).toMatchObject({
      success: true,
      code: ErrorCodes.QUOTA_LOW_WARNING,
      severity: 'warning',
      data: {
        remaining: 12,
      },
    })
  })

  it.each([
    ['/api/user/not-found-demo', 404, ErrorCodes.USER_NOT_FOUND],
    ['/api/user/disabled-demo', 403, ErrorCodes.USER_DISABLED],
    ['/api/user/forbidden-demo', 403, ErrorCodes.FORBIDDEN],
    ['/api/user/rate-limited-demo', 429, ErrorCodes.RATE_LIMITED],
    ['/api/user/service-unavailable-demo', 503, ErrorCodes.SERVICE_UNAVAILABLE],
  ])('returns %s as a normalized business error', async (path, status, code) => {
    const response = await request(app).get(path).expect(status)

    expect(response.body).toMatchObject({
      success: false,
      code,
      severity: 'error',
    })
    expect(response.body.requestId).toEqual(expect.any(String))
  })

  it('returns validation errors with field details', async () => {
    const response = await request(app)
      .patch('/api/user/me')
      .set('Authorization', 'Bearer demo-token')
      .send({ email: 'not-an-email' })
      .expect(422)

    expect(response.body).toMatchObject({
      success: false,
      code: ErrorCodes.VALIDATION_ERROR,
      severity: 'error',
    })
    expect(response.body.details.fieldErrors.email).toEqual(expect.any(Array))
  })
})
