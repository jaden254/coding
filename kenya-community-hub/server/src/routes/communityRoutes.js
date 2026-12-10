import express from 'express'
import mongoose from 'mongoose'
import { z } from 'zod'
import Report from '../models/Report.js'
import ServiceSubmission from '../models/ServiceSubmission.js'
import User from '../models/User.js'
import { protect, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

const emergencyContacts = [
  { name: 'National emergency', number: '999', alternate: '112 / 911', sourceUrl: 'https://www.nationalpolice.go.ke/' },
  { name: 'Kenya Red Cross', number: '1199', alternate: '0700 395 395', sourceUrl: 'https://redcross.or.ke/' }
]

router.get('/overview', async (req, res, next) => {
  try {
    const reports = await Report.find({ status: { $in: ['Verified', 'Forwarded', 'In Progress', 'Resolved'] } })
      .select('title category county location latitude longitude privacyLevel routedTo confirmationCount status createdAt')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()

    const categoryCounts = {}
    const countyCounts = {}
    for (const report of reports) {
      categoryCounts[report.category] = (categoryCounts[report.category] || 0) + 1
      countyCounts[report.county] = (countyCounts[report.county] || 0) + 1
    }

    const safeReports = reports.map(report => ({
      ...report,
      location: report.privacyLevel === 'private' ? 'Hidden for privacy' : report.location,
      latitude: report.privacyLevel === 'private' ? undefined : report.latitude,
      longitude: report.privacyLevel === 'private' ? undefined : report.longitude
    }))

    return res.json({
      success: true,
      analytics: {
        total: reports.length,
        categories: categoryCounts,
        counties: countyCounts,
        resolved: reports.filter(report => report.status === 'Resolved').length
      },
      mapReports: safeReports,
      emergencyContacts
    })
  } catch (error) {
    next(error)
  }
})

router.post('/reports/:id/confirm', protect, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid report ID.' })
    }

    const report = await Report.findOneAndUpdate(
      { _id: req.params.id, confirmations: { $ne: req.user._id } },
      { $addToSet: { confirmations: req.user._id }, $inc: { confirmationCount: 1 } },
      { new: true }
    )

    if (!report) {
      return res.status(409).json({ message: 'You have already confirmed this report.' })
    }

    return res.json({ success: true, confirmationCount: report.confirmationCount })
  } catch (error) {
    next(error)
  }
})

router.post('/notifications', protect, async (req, res, next) => {
  try {
    const parsed = z.object({
      preference: z.enum(['email', 'none'])
    }).safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json({ message: 'Choose email or none.' })
    }

    await User.findByIdAndUpdate(req.user._id, {
      notificationPreference: parsed.data.preference
    })

    return res.json({ success: true, preference: parsed.data.preference })
  } catch (error) {
    next(error)
  }
})

router.get('/partner/submissions', protect, authorize('partner', 'moderator', 'admin'), async (req, res, next) => {
  try {
    const submissions = await ServiceSubmission.find()
      .populate('submittedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(300)
      .lean()

    return res.json({ success: true, submissions })
  } catch (error) {
    next(error)
  }
})

router.patch('/partner/submissions/:id/status', protect, authorize('partner', 'moderator', 'admin'), async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid request ID.' })
    }

    const parsed = z.object({
      status: z.enum(['Pending', 'Under Review', 'Forwarded', 'In Progress', 'Resolved', 'Rejected']),
      note: z.string().trim().max(300).optional()
    }).safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid service request status.' })
    }

    const submission = await ServiceSubmission.findByIdAndUpdate(
      req.params.id,
      {
        status: parsed.data.status,
        $push: { timeline: { status: parsed.data.status, note: parsed.data.note || 'Status updated by partner.' } }
      },
      { new: true, runValidators: true }
    )

    if (!submission) {
      return res.status(404).json({ message: 'Service request not found.' })
    }

    return res.json({ success: true, submission })
  } catch (error) {
    next(error)
  }
})

export default router
