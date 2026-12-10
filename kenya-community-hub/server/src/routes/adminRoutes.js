import { Router } from 'express'
import mongoose from 'mongoose'
import { z } from 'zod'
import Report from '../models/Report.js'
import ServiceSubmission from '../models/ServiceSubmission.js'
import User from '../models/User.js'
import nodemailer from 'nodemailer'
import { protect, authorize } from '../middleware/authMiddleware.js'

const router = Router()

// Every route in this file requires a valid signed-in account.
router.use(protect)

const roleSchema = z.object({
  role: z.enum(['citizen', 'moderator', 'partner'])
})

const statusSchema = z.object({
  status: z.string().trim().min(1).max(40)
})

function validObjectId(value) {
  return mongoose.Types.ObjectId.isValid(value)
}

async function notifyStatusUpdate(user, report) {
  if (!user?.email || user.notificationPreference === 'none') return

  const host = process.env.SMTP_HOST
  const from = process.env.SMTP_FROM || process.env.SMTP_USER
  if (!host || !from) return

  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER && process.env.SMTP_PASS
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined
  })

  await transporter.sendMail({
    from,
    to: user.email,
    subject: `Your community report is now ${report.status}`,
    text: `${report.title} has moved to ${report.status}.`,
    html: `<p><strong>${report.title}</strong> has moved to <strong>${report.status}</strong>.</p>`
  })
}

// Moderators and administrators can review community reports.
router.get('/reports', authorize('moderator', 'admin'), async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('submittedBy', 'name email notificationPreference')
      .sort({ createdAt: -1 })
      .limit(200)

    const statuses = Report.schema.path('status')?.enumValues || []
    return res.json({ reports, statuses })
  } catch (error) {
    console.error('Admin report list failed:', error.message)
    return res.status(500).json({ message: 'Could not load community reports.' })
  }
})

router.patch('/reports/:id/status', authorize('moderator', 'admin'), async (req, res) => {
  if (!validObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid report ID.' })
  }

  const parsed = statusSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ message: 'Provide a valid report status.' })
  }

  // Read the enum from the Mongoose schema so the dashboard cannot send
  // a status value that the database model does not support.
  const statusPath = Report.schema.path('status')
  const allowedStatuses = statusPath?.enumValues || []
  if (allowedStatuses.length && !allowedStatuses.includes(parsed.data.status)) {
    return res.status(400).json({
      message: 'Unsupported report status.',
      allowedStatuses
    })

  }

  try {
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      {
        status: parsed.data.status,
        $push: {
          timeline: {
            status: parsed.data.status,
            note: 'Status updated by a moderator.'
          }
        }
      },
      { new: true, runValidators: true }
    ).populate('submittedBy', 'name email notificationPreference')

    if (!report) return res.status(404).json({ message: 'Report not found.' })
    try {
      await notifyStatusUpdate(report.submittedBy, report)
    } catch (error) {
      console.error('Report status email failed:', error.message)
    }
    return res.json({ message: 'Report status updated.', report })
  } catch (error) {
    console.error('Report status update failed:', error.message)
    return res.status(500).json({ message: 'Could not update report status.' })
  }
})

router.get('/service-submissions', authorize('moderator', 'admin'), async (req, res) => {
  try {
    const submissions = await ServiceSubmission.find()
      .populate('submittedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(300)

    const statuses = ServiceSubmission.schema.path('status')?.enumValues || []
    return res.json({ submissions, statuses })
  } catch (error) {
    console.error('Admin service submission list failed:', error.message)
    return res.status(500).json({ message: 'Could not load service requests.' })
  }
})

router.patch('/service-submissions/:id/status', authorize('moderator', 'admin'), async (req, res) => {
  if (!validObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid service request ID.' })
  }

  const parsed = statusSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ message: 'Provide a valid service request status.' })
  }

  const allowedStatuses = ServiceSubmission.schema.path('status')?.enumValues || []
  if (!allowedStatuses.includes(parsed.data.status)) {
    return res.status(400).json({ message: 'Unsupported service request status.' })
  }

  try {
    const submission = await ServiceSubmission.findByIdAndUpdate(
      req.params.id,
      {
        status: parsed.data.status,
        $push: {
          timeline: {
            status: parsed.data.status,
            note: 'Status updated by a moderator.'
          }
        }
      },
      { new: true, runValidators: true }
    ).populate('submittedBy', 'name email')

    if (!submission) return res.status(404).json({ message: 'Service request not found.' })
    return res.json({ message: 'Service request status updated.', submission })
  } catch (error) {
    console.error('Service request status update failed:', error.message)
    return res.status(500).json({ message: 'Could not update service request status.' })
  }
})

// Only administrators can view the user-management list.
router.get('/users', authorize('admin'), async (req, res) => {
  try {
    const users = await User.find()
      .select('name email role isActive createdAt')
      .sort({ createdAt: -1 })
      .limit(500)

    return res.json({ users })
  } catch (error) {
    console.error('Admin user list failed:', error.message)
    return res.status(500).json({ message: 'Could not load user accounts.' })
  }
})

// Administrators may promote a citizen to moderator or return a moderator
// to citizen. Administrator privileges remain provisioned out-of-band via
// the server-side create-admin script and cannot be granted through this API.
router.patch('/users/:id/role', authorize('admin'), async (req, res) => {
  if (!validObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid user ID.' })
  }

  const parsed = roleSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ message: 'Role must be citizen or moderator.' })
  }

  if (String(req.params.id) === String(req.user._id)) {
    return res.status(400).json({ message: 'You cannot change your own administrator account.' })
  }

  try {
    const targetUser = await User.findById(req.params.id)
    if (!targetUser) return res.status(404).json({ message: 'User not found.' })

    if (targetUser.role === 'admin') {
      return res.status(403).json({ message: 'Administrator accounts cannot be changed from this screen.' })
    }

    targetUser.role = parsed.data.role
    await targetUser.save()

    return res.json({
      message: 'User role updated.',
      user: {
        _id: targetUser._id,
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role,
        isActive: targetUser.isActive,
        createdAt: targetUser.createdAt
      }
    })
  } catch (error) {
    console.error('User role update failed:', error.message)
    return res.status(500).json({ message: 'Could not update user role.' })
  }
})

export default router
