import express from 'express'
import { z } from 'zod'
import Partner from '../models/Partner.js'

const router = express.Router()

const querySchema = z.object({
  category: z.enum(['services', 'opportunities', 'community', 'resources']).optional()
}).strict()

router.get('/', async (req, res, next) => {
  try {
    const result = querySchema.safeParse(req.query)

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: 'Unsupported partner category.'
      })
    }

    const filter = result.data.category ? { category: result.data.category } : {}
    const partners = await Partner.find(filter)
      .select('slug name category description websiteUrl sourceName lastVerifiedAt featured')
      .sort({ featured: -1, name: 1 })
      .lean()

    return res.json({
      success: true,
      partners
    })
  } catch (error) {
    next(error)
  }
})

export default router
