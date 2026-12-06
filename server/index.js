import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { initializeDatabase } from './db.js'
import authRoutes from './routes/auth.js'
import cookieParser from 'cookie-parser'
import holdingRoutes from './routes/holdings.js'
import helmet from 'helmet'

await initializeDatabase()

const app = express()


app.use(helmet())

const port = process.env.PORT || 3001
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS'])

app.use('/api', (request, response, next) => {
  if (safeMethods.has(request.method)) {
    return next()
  }

  if (request.get('origin') !== clientOrigin) {
    return response.status(403).json({
      message: 'Untrusted request origin',
    })
  }

  next()
})

app.use(
  cors({
    origin: clientOrigin,
    credentials: true,
  })
)

app.use(express.json())
app.use(cookieParser())

app.get('/api/health', (request, response) => {
  response.json({ status: 'ok' })
})

app.use('/api/auth', authRoutes)
app.use('/api/holdings', holdingRoutes)

if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`)
  })
}

export default app