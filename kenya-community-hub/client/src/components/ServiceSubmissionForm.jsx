import { useState } from 'react'
import { AlertCircle, CheckCircle, Send } from 'lucide-react'
import { submitServiceSubmission } from '../services/api'

const initialForm = {
  title: '',
  details: '',
  county: '',
  location: ''
}

export default function ServiceSubmissionForm({ serviceSlug, onSubmitted }) {
  const [form, setForm] = useState(initialForm)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setMessage(null)

    try {
      const data = await submitServiceSubmission({ ...form, serviceSlug })
      setMessage({ type: 'success', text: data.message })
      setForm(initialForm)
      onSubmitted?.()
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Could not submit your request.' })
    } finally {
      setBusy(false)
    }
  }

  const fieldClass = 'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100'

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="service-request-title" className="mb-2 block text-sm font-bold">Request title</label>
        <input id="service-request-title" value={form.title} onChange={event => setForm(current => ({ ...current, title: event.target.value }))} required minLength={5} maxLength={120} placeholder="What do you need help with?" className={fieldClass} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="service-request-county" className="mb-2 block text-sm font-bold">County <span className="font-normal text-gray-400">(optional)</span></label>
          <input id="service-request-county" value={form.county} onChange={event => setForm(current => ({ ...current, county: event.target.value }))} maxLength={60} placeholder="e.g. Nairobi" className={fieldClass} />
        </div>
        <div>
          <label htmlFor="service-request-location" className="mb-2 block text-sm font-bold">Area <span className="font-normal text-gray-400">(optional)</span></label>
          <input id="service-request-location" value={form.location} onChange={event => setForm(current => ({ ...current, location: event.target.value }))} maxLength={150} placeholder="e.g. Westlands" className={fieldClass} />
        </div>
      </div>
      <div>
        <label htmlFor="service-request-details" className="mb-2 block text-sm font-bold">Details</label>
        <textarea id="service-request-details" value={form.details} onChange={event => setForm(current => ({ ...current, details: event.target.value }))} required minLength={10} maxLength={2000} rows={5} placeholder="Describe the support, opportunity or information you are looking for..." className={fieldClass} />
      </div>
      {message && <div role={message.type === 'error' ? 'alert' : 'status'} className={`flex gap-3 rounded-xl p-4 text-sm ${message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>{message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}{message.text}</div>}
      <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#103d2b] px-6 py-4 font-bold text-white transition hover:bg-green-900 disabled:opacity-60"><Send size={18} />{busy ? 'Submitting...' : 'Submit service request'}</button>
      <p className="text-xs leading-5 text-gray-500">Requests are stored in your account for follow-up. Do not include passwords, payment details or sensitive personal information.</p>
    </form>
  )
}
