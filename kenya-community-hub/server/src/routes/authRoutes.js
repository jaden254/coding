import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'

import User from '../models/User.js'
import { protect } from '../middleware/authMiddleware.js'

const router = Router()
const isProduction = process.env.NODE_ENV === 'production'

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Too many authentication attempts. Please try again later.'
  }
})

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128)
}).strict()

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128)
}).strict()

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  maxAge: 24 * 60 * 60 * 1000,
  path: '/'
}

function createToken(userId) {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: '1d',
      issuer: 'kenya-community-hub',
      audience: 'kenya-community-hub-client'
    }
  )
}

function safeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive
  }
}

router.post('/register', authLimiter, async (req, res) => {
  try {
    const parsed = registerSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json({
        message: 'Enter a valid name, email and password.'
      })
    }

    const email = parsed.data.email.toLowerCase()
    const existingUser = await User.findOne({ email })

    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.'
      })
    }

    const password = await bcrypt.hash(parsed.data.password, 12)
    const user = await User.create({
      name: parsed.data.name,
      email,
      password,
      role: 'citizen'
    })

    res.cookie('token', createToken(user._id), cookieOptions)

    return res.status(201).json({
      message: 'Account created successfully.',
      user: safeUser(user)
    })
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        message: 'An account with this email already exists.'
      })
    }

    console.error('Registration failed:', error.message)
    return res.status(500).json({
      message: 'Registration failed. Please try again.'
    })
  }
})

router.post('/login', authLimiter, async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json({
        message: 'Enter a valid email and password.'
      })
    }

    const email = parsed.data.email.toLowerCase()
    const user = await User.findOne({ email }).select('+password')

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: 'Invalid email or password.'
      })
    }

    const passwordMatches = await bcrypt.compare(parsed.data.password, user.password)

    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Invalid email or password.'
      })
    }

    res.cookie('token', createToken(user._id), cookieOptions)

    return res.json({
      message: 'Login successful.',
      user: safeUser(user)
    })
  } catch (error) {
    console.error('Login failed:', error.message)
    return res.status(500).json({
      message: 'Login failed. Please try again.'
    })
  }
})

router.get('/me', protect, (req, res) => {
  return res.json({
    user: safeUser(req.user)
  })
})

router.post('/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/'
  })

  return res.json({
    message: 'Logged out successfully.'
  })
})

export default router
