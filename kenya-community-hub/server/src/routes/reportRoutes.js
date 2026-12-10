
import express from 'express'
import crypto from 'node:crypto'
import { z } from 'zod'
import Report from '../models/Report.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

function createReferenceCode() {
  return crypto.randomBytes(4).toString('hex').slice(0, 8).toUpperCase()
}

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
  location: z.string().trim().min(2).max(150),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  privacyLevel: z.enum(['public', 'private']).optional()
}).strict()

const routeMap = {
  Roads: 'County Roads and Infrastructure Department',
  Water: 'County Water and Sewerage Department',
  Garbage: 'County Environment and Waste Department',
  Drainage: 'County Drainage and Works Department',
  Electricity: 'Kenya Power Regional Office',
  Security: 'County Security and Community Policing',
  Other: 'County Community Support Desk'
}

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
      submittedBy: req.user._id,
      referenceCode: createReferenceCode(),
      routedTo: routeMap[result.data.category],
      timeline: [{
        status: 'Pending',
        note: `Submitted and routed to ${routeMap[result.data.category]}.`
      }]
    })

    res.status(201).json({
      success: true,
      message: 'Your report has been submitted.',
      report: {
        id: report._id,
        title: report.title,
        status: report.status,
        referenceCode: report.referenceCode,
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
      .select('title category county location latitude longitude privacyLevel routedTo confirmationCount status timeline createdAt')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean()

    const safeReports = reports.map(report => ({
      ...report,
      location: report.privacyLevel === 'private' ? 'Hidden for privacy' : report.location,
      latitude: report.privacyLevel === 'private' ? undefined : report.latitude,
      longitude: report.privacyLevel === 'private' ? undefined : report.longitude
    }))

    res.json({
      success: true,
      reports: safeReports
    })
  } catch (error) {
    next(error)
  }
})

export default router