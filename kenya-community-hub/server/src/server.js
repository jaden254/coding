
import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { rateLimit } from 'express-rate-limit'

import connectDB from './config/database.js'
import authRoutes from './routes/authRoutes.js'
import reportRoutes from './routes/reportRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import partnerRoutes from './routes/partnerRoutes.js'
import liveRoutes from './routes/liveRoutes.js'
import serviceSubmissionRoutes from './routes/serviceSubmissionRoutes.js'
import communityRoutes from './routes/communityRoutes.js'
import ussdRoutes from './routes/ussdRoutes.js'

const app = express()
const isProduction = process.env.NODE_ENV === 'production'
const PORT = Number(process.env.PORT || 5000)
const clientOrigin = process.env.CLIENT_URL || (isProduction ? null : 'http://localhost:5173')

export function validateEnvironment() {
  const mongoURI = process.env.MONGODB_URI || process.env.MONGO_URI
  const jwtSecret = process.env.JWT_SECRET

  if (!mongoURI) {
    throw new Error('MONGODB_URI is required.')
  }

  if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters.')
  }

}

function originCheck(req, res, next) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    return next()
  }

  const origin = req.get('origin')
  if (!origin) {
    return next()
  }

  const sameHost = origin && req.get('host')
    ? new URL(origin).host === req.get('host')
    : false

  if (clientOrigin ? origin !== clientOrigin : !sameHost) {
    return res.status(403).json({
      success: false,
      message: 'Request origin is not allowed.'
    })
  }

  return next()
}

app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS || 0))
app.disable('x-powered-by')
app.use(helmet())
app.use(cors({
  origin(origin, callback) {
    if (!origin || !clientOrigin || origin === clientOrigin) {
      return callback(null, true)
    }

    return callback(new Error('Request origin is not allowed.'))
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}))
app.use(express.json({ limit: '20kb' }))
app.use(express.urlencoded({ extended: false, limit: '20kb' }))
app.use(cookieParser())
app.use(originCheck)

const reportLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many submissions. Please try again later.'
  }
})

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Kenya Community Hub API is running.'
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/reports', reportLimiter, reportRoutes)
app.use('/api/service-submissions', reportLimiter, serviceSubmissionRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/partners', partnerRoutes)
app.use('/api/live', liveRoutes)
app.use('/api/community', communityRoutes)
app.use('/api/ussd', ussdRoutes)

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found.'
  })
})

app.use((error, req, res, next) => {
  console.error('Request failed:', error.message)

  if (error.status === 502) {
    return res.status(502).json({
      success: false,
      message: 'A live data source is temporarily unavailable.'
    })
  }

  if (error.message === 'Request origin is not allowed.') {
    return res.status(403).json({
      success: false,
      message: 'Request origin is not allowed.'
    })
  }

  return res.status(500).json({
    success: false,
    message: 'Something went wrong. Please try again.'
  })
})

const startServer = async () => {
  try {
    validateEnvironment()
    await connectDB()

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Server startup failed:', error.message)
    process.exit(1)
  }
}

const isMainModule = process.argv[1]
  && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])

if (isMainModule) {
  startServer()
}

export default app