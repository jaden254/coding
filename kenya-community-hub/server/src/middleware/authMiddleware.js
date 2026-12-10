import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export async function protect(req, res, next) {
  try {
    const token = req.cookies?.token

    if (!token) {
      return res.status(401).json({ message: 'Authentication required.' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: 'kenya-community-hub',
      audience: 'kenya-community-hub-client'
    })

    if (!decoded?.id) {
      return res.status(401).json({ message: 'Authentication required.' })
    }

    const user = await User.findById(decoded.id)
      .select('_id name email role isActive')

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Authentication required.' })
    }

    req.user = user
    return next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Authentication required.' })
    }

    console.error('Authentication failed:', error.message)
    return res.status(500).json({ message: 'Authentication failed.' })
  }
}

export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to perform this action.' })
    }

    return next()
  }
}