import express from 'express'
import cors from 'cors'
import { userRouter } from './routes/userRoutes.js'
import { requestId } from './middlewares/requestId.js'
import { errorHandler } from './middlewares/errorHandler.js'
import { ErrorCodes } from './errors/errorCodes.js'

export function createApp() {
  const app = express()

  app.use(cors())
  app.use(express.json())
  app.use(requestId)

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      code: ErrorCodes.SUCCESS,
      message: 'OK',
      data: {
        service: 'api-client-template',
      },
    })
  })

  app.use('/api/user', userRouter)
  app.use(errorHandler)

  return app
}
