
import { useState } from 'react'
import { submitReport } from '../services/api'
import { Send, CheckCircle, AlertCircle } from 'lucide-react'

const initialForm = {
  title: '',
  description: '',
  category: 'Roads',
  county: '',
  location: ''
}


const counties = [
  'Mombasa',
  'Kwale',
  'Kilifi',
  'Tana River',
  'Lamu',
  'Taita Taveta',
  'Garissa',
  'Wajir',
  'Mandera',
  'Marsabit',
  'Isiolo',
  'Meru',
  'Tharaka Nithi',
  'Embu',
  'Kitui',
  'Machakos',
  'Makueni',
  'Nyandarua',
  'Nyeri',
  'Kirinyaga',
  "Murang'a",
  'Kiambu',
  'Turkana',
  'West Pokot',
  'Samburu',
  'Trans Nzoia',
  'Uasin Gishu',
  'Elgeyo Marakwet',
  'Nandi',
  'Baringo',
  'Laikipia',
  'Nakuru',
  'Narok',
  'Kajiado',
  'Kericho',
  'Bomet',
  'Kakamega',
  'Vihiga',
  'Bungoma',
  'Busia',
  'Siaya',
  'Kisumu',
  'Homa Bay',
  'Migori',
  'Kisii',
  'Nyamira',
  'Nairobi'
]

export default function ReportForm() {
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      const result = await submitReport(form)

      setMessage({
        type: 'success',
        text: result.message
      })

      setForm(initialForm)
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message
      })
    } finally {
      setLoading(false)
    }
  }

  const fieldClass =
    'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100'

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      <div>
        <label className="mb-2 block text-sm font-bold">
          Problem title
        </label>
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          required
          minLength={5}
          maxLength={100}
          placeholder="e.g. Damaged road in our neighbourhood"
          className={fieldClass}
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-bold">
          Problem category
        </label>
        <select
          name="category"
          value={form.category}
          onChange={handleChange}
          className={fieldClass}
        >
          {[
            'Roads',
            'Water',
            'Garbage',
            'Drainage',
            'Electricity',
            'Security',
            'Other'
          ].map(item => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-bold">
            County
          </label>
          <select
            name="county"
            value={form.county}
            onChange={handleChange}
            required
            className={fieldClass}
          >
            <option value="">Select county</option>
            {counties.map(county => (
              <option key={county}>{county}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold">
            Area / Location
          </label>
          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            required
            minLength={2}
            maxLength={150}
            placeholder="e.g. Westlands"
            className={fieldClass}
          />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-bold">
          Describe the problem
        </label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          required
          minLength={10}
          maxLength={2000}
          rows={5}
          placeholder="Explain the issue and how it affects your community..."
          className={fieldClass}
        />
      </div>

      {message && (
        <div
          role="status"
          className={`flex gap-3 rounded-xl p-4 text-sm ${
            message.type === 'success'
              ? 'bg-green-50 text-green-800'
              : 'bg-red-50 text-red-800'
          }`}
        >
          {message.type === 'success'
            ? <CheckCircle size={20} />
            : <AlertCircle size={20} />
          }
          {message.text}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-kenya-green px-6 py-4 font-bold text-white transition hover:bg-green-900 disabled:opacity-60"
      >
        <Send size={18} />
        {loading ? 'Submitting...' : 'Submit community report'}
      </button>

      <p className="text-xs leading-5 text-gray-500">
        Reports are submitted for moderation. Do not include personal,
        confidential or sensitive information. For emergencies,
        contact the appropriate emergency services directly.
      </p>
    </form>
  )
}