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
})
