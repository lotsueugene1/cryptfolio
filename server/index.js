import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import './db.js'
import authRoutes from './routes/auth.js'
import cookieParser from 'cookie-parser'
import holdingRoutes from './routes/holdings.js'

const app = express()

const port = process.env.PORT || 3001
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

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

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`)
})