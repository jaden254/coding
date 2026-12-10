import express from 'express'
import { z } from 'zod'
import ServiceSubmission from '../models/ServiceSubmission.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

const serviceSlugs = [
  'kazi-connect',
  'elimu-connect',
  'kilimo-connect',
  'soko-kenya',
  'mtaa-watch',
  'huduma-guide',
  'community-voice',
  'help-centre',
  'afya-connect',
  'mazingira-connect'
]

const submissionSchema = z.object({
  serviceSlug: z.enum(serviceSlugs),
  title: z.string().trim().min(5).max(120),
  details: z.string().trim().min(10).max(2000),
  county: z.string().trim().max(60).optional(),
  location: z.string().trim().max(150).optional()
}).strict()

router.post('/', protect, async (req, res, next) => {
  try {
    const parsed = submissionSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Please check your service request details.'
      })
    }

    const submission = await ServiceSubmission.create({
      ...parsed.data,
      submittedBy: req.user._id
    })

    return res.status(201).json({
      success: true,
      message: 'Your service request was submitted.',
      submission
    })
  } catch (error) {
    next(error)
  }
})

router.get('/mine', protect, async (req, res, next) => {
  try {
    const submissions = await ServiceSubmission.find({ submittedBy: req.user._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()

    return res.json({
      success: true,
      submissions
    })
  } catch (error) {
    next(error)
  }
})

export default router
