
import express from 'express'
import { z } from 'zod'
import Report from '../models/Report.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

const reportSchema = z.object({
  title: z.string().trim().min(5).max(100),
  description: z.string().trim().min(10).max(2000),
  category: z.enum([
    'Roads',
    'Water',
    'Garbage',
    'Drainage',
    'Electricity',
    'Security',
    'Other'
  ]),
  county: z.string().trim().min(2).max(60),
  location: z.string().trim().min(2).max(150)
}).strict()

// Submit a community report
router.post('/', protect, async (req, res, next) => {
  try {
    const result = reportSchema.safeParse(req.body)

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: 'Please check your report details.',
        errors: result.error.flatten()
      })
    }

    const report = await Report.create({
      ...result.data,
      submittedBy: req.user._id
    })

    res.status(201).json({
      success: true,
      message: 'Your report has been submitted.',
      report: {
        id: report._id,
        title: report.title,
        status: report.status,
        createdAt: report.createdAt
      }
    })
  } catch (error) {
    next(error)
  }
})

// Display reports submitted by the signed-in account
router.get('/mine', protect, async (req, res, next) => {
  try {
    const reports = await Report.find({ submittedBy: req.user._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()

    res.json({
      success: true,
      reports
    })
  } catch (error) {
    next(error)
  }
})

// Display publicly verified reports only
router.get('/', async (req, res, next) => {
  try {
    const reports = await Report.find({
      status: {
        $in: ['Verified', 'Forwarded', 'In Progress', 'Resolved']
      }
    })
      .select('title category county location status createdAt')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean()

    res.json({
      success: true,
      reports
    })
  } catch (error) {
    next(error)
  }
})

export default router