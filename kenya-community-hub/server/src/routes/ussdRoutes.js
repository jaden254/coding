import express from 'express'
import { z } from 'zod'
import crypto from 'node:crypto'
import Report from '../models/Report.js'

const router = express.Router()

const categories = ['Roads', 'Water', 'Garbage', 'Drainage', 'Electricity', 'Security', 'Other']
const categoryMenu = categories.map((name, index) => `${index + 1}. ${name}`).join('\n')

function createReferenceCode() {
  return crypto.randomBytes(4).toString('hex').slice(0, 8).toUpperCase()
}

function getField(body, camel, snake) {
  return body?.[camel] || body?.[snake] || ''
}

function validateWebhook(req, res, next) {
  const configuredToken = process.env.USSD_WEBHOOK_TOKEN
  if (!configuredToken) return next()

  const suppliedToken = req.get('x-ussd-token') || req.body?.token
  if (suppliedToken !== configuredToken) {
    return res.status(401).send('END Unauthorized USSD request.')
  }

  return next()
}

router.post('/', validateWebhook, async (req, res, next) => {
  try {
    const sessionId = getField(req.body, 'sessionId', 'session_id')
    const phoneNumber = getField(req.body, 'phoneNumber', 'phone_number')
    const rawText = String(req.body?.text || '').trim()
    const parts = rawText ? rawText.split('*') : []

    if (!sessionId || !phoneNumber) {
      return res.status(400).send('END Invalid USSD request.')
    }

    if (!rawText) {
      return res.send('CON Welcome to Kenya Community Hub\n1. Report a community issue\n2. Check report status\n3. Emergency contacts')
    }

    if (parts[0] === '2') {
      const referenceCode = parts[1]?.trim().toUpperCase()
      if (!referenceCode) {
        return res.send('CON Enter your 8-character report reference:')
      }

      const report = await Report.findOne({ referenceCode })
        .select('referenceCode status county location updatedAt')
        .lean()

      if (!report) {
        return res.send('END Reference not found. Check the code and try again.')
      }

      return res.send(`END ${report.referenceCode}: ${report.status}\n${report.county}, ${report.location}`)
    }

    if (parts[0] === '3') {
      return res.send('END Emergency: 999 / 112 / 911\nKenya Red Cross: 1199')
    }

    if (parts[0] !== '1') {
      return res.send('CON Invalid option.\n1. Report issue\n2. Check status\n3. Emergency contacts')
    }

    const categoryIndex = Number(parts[1]) - 1
    if (!parts[1]) {
      return res.send(`CON Choose issue category:\n${categoryMenu}`)
    }

    if (!categories[categoryIndex]) {
      return res.send(`CON Invalid category.\n${categoryMenu}`)
    }

    const category = categories[categoryIndex]
    if (!parts[2]) {
      return res.send('CON Enter county name (for example Nairobi):')
    }

    const county = parts[2].trim()
    if (!parts[3]) {
      return res.send('CON Enter the area or location:')
    }

    const location = parts[3].trim()
    if (!parts[4]) {
      return res.send('CON Describe the issue in one short sentence:')
    }

    const description = parts.slice(4).join('*').trim()
    if (description.length < 10) {
      return res.send('CON Please describe the issue in at least 10 characters:')
    }

    const parsed = z.object({
      title: z.string().min(5).max(100),
      description: z.string().min(10).max(2000),
      category: z.enum(categories),
      county: z.string().min(2).max(60),
      location: z.string().min(2).max(150)
    }).safeParse({
      title: `USSD ${category} report`,
      description,
      category,
      county,
      location
    })

    if (!parsed.success) {
      return res.send('END Invalid details. Please start again.')
    }

    const referenceCode = createReferenceCode()
    await Report.create({
      ...parsed.data,
      referenceCode,
      privacyLevel: 'public',
      routedTo: `${county} Community Support Desk`,
      timeline: [{
        status: 'Pending',
        note: 'Submitted through USSD.'
      }]
    })

    return res.send(`END Report submitted.\nReference: ${referenceCode}\nStatus: Pending`)
  } catch (error) {
    next(error)
  }
})

router.get('/', (req, res) => {
  return res.json({
    success: true,
    message: 'USSD webhook is ready.',
    providerFields: ['sessionId', 'phoneNumber', 'text', 'serviceCode'],
    webhook: '/api/ussd'
  })
})

export default router
