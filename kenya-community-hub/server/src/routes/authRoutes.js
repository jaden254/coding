import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'node:crypto'
import nodemailer from 'nodemailer'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'

import User from '../models/User.js'
import { protect } from '../middleware/authMiddleware.js'

const router = Router()
const isProduction = process.env.NODE_ENV === 'production'

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Too many authentication attempts. Please try again later.'
  }
})

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Too many account creation attempts. Please try again later.'
  }
})

const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Too many password reset requests. Please try again later.'
  }
})

const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Too many password reset attempts. Please try again later.'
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

const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(254)
}).strict()

const resetPasswordSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/),
  password: z.string().min(12).max(128)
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

function createResetToken() {
  const token = crypto.randomBytes(32).toString('hex')
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex')
  return { token, tokenHash }
}

function getResetUrl(token) {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
  return new URL(`/reset-password/${encodeURIComponent(token)}`, clientUrl).toString()
}

async function sendPasswordResetEmail(email, resetUrl) {
  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT || 587)
  const secure = process.env.SMTP_SECURE === 'true'
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const from = process.env.SMTP_FROM || user

  if (!host || !from) {
    throw new Error('SMTP configuration is incomplete.')
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: user && pass ? { user, pass } : undefined
  })

  await transporter.sendMail({
    from,
    to: email,
    subject: 'Reset your Kenya Community Hub password',
    text: `Use this link to reset your password: ${resetUrl}\n\nThis link expires in 30 minutes.`,
    html: `<p>Use this link to reset your Kenya Community Hub password:</p><p><a href="${resetUrl}">Reset password</a></p><p>This link expires in 30 minutes.</p>`
  })
}

router.post('/register', registerLimiter, async (req, res) => {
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

router.post('/login', loginLimiter, async (req, res) => {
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

router.post('/forgot-password', forgotPasswordLimiter, async (req, res) => {
  try {
    const parsed = forgotPasswordSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json({
        message: 'Enter a valid email address.'
      })
    }

    const email = parsed.data.email.toLowerCase()
    const user = await User.findOne({ email })
      .select('+resetPasswordTokenHash +resetPasswordExpires')

    if (user) {
      const { token, tokenHash } = createResetToken()
      const resetUrl = getResetUrl(token)

      user.resetPasswordTokenHash = tokenHash
      user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000)
      await user.save()

      if (isProduction) {
        try {
          await sendPasswordResetEmail(email, resetUrl)
        } catch (error) {
          console.error('Password reset email failed:', error.message)
          return res.status(503).json({
            message: 'Password reset is temporarily unavailable.'
          })
        }
      } else {
        return res.json({
          message: 'If an account exists for this email, password reset instructions have been sent.',
          resetUrl
        })
      }
    }

    return res.json({
      message: 'If an account exists for this email, password reset instructions have been sent.'
    })
  } catch (error) {
    console.error('Password reset request failed:', error.message)
    return res.status(500).json({
      message: 'Password reset request failed. Please try again.'
    })
  }
})

router.post('/reset-password', resetPasswordLimiter, async (req, res) => {
  try {
    const parsed = resetPasswordSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json({
        message: 'The reset link is invalid or the password does not meet the requirements.'
      })
    }

    const tokenHash = crypto.createHash('sha256').update(parsed.data.token).digest('hex')
    const passwordHash = await bcrypt.hash(parsed.data.password, 12)
    const user = await User.findOneAndUpdate(
      {
        resetPasswordTokenHash: tokenHash,
        resetPasswordExpires: { $gt: new Date() }
      },
      {
        $set: { password: passwordHash },
        $unset: {
          resetPasswordTokenHash: '',
          resetPasswordExpires: ''
        }
      },
      {
        new: true,
        runValidators: true
      }
    ).select('+password')

    if (!user) {
      const tokenRecord = await User.findOne({
        resetPasswordTokenHash: tokenHash
      }).select('+resetPasswordExpires')

      if (tokenRecord?.resetPasswordExpires <= new Date()) {
        return res.status(400).json({
          message: 'This password reset link has expired. Request a new reset link.'
        })
      }

      return res.status(400).json({
        message: 'This password reset link has already been used or is no longer valid.'
      })
    }

    return res.json({
      message: 'Your password has been reset. You can now sign in.'
    })
  } catch (error) {
    console.error('Password reset failed:', error.message)
    return res.status(500).json({
      message: 'Password reset failed. Please try again.'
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
