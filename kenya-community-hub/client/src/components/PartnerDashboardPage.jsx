import { useEffect, useState } from 'react'
import { getPartnerSubmissions, updatePartnerSubmissionStatus } from '../services/api'

export default function PartnerDashboardPage({ Navbar, Footer }) {
  const [submissions, setSubmissions] = useState([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    getPartnerSubmissions()
      .then(data => setSubmissions(data.submissions || []))
      .catch(err => setError(err.message || 'Could not load partner requests.'))
  }, [])

  async function update(id, status) {
    setError('')
    setNotice('')
    try {
      await updatePartnerSubmissionStatus(id, status, 'Status updated by partner.')
      setSubmissions(current => current.map(item => item._id === id ? { ...item, status } : item))
      setNotice('Service request updated.')
    } catch (err) {
      setError(err.message || 'Could not update request.')
    }
  }

  return <><Navbar /><main className="min-h-[70vh] bg-gray-50 px-5 py-12"><div className="mx-auto max-w-6xl"><p className="text-sm font-bold uppercase tracking-widest text-[#1b6847]">Partner workspace</p><h1 className="mt-3 text-3xl font-extrabold">Community service requests</h1><p className="mt-3 text-gray-500">Review and update requests assigned to verified partners.</p>{error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}{notice && <p role="status" className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-800">{notice}</p>}<div className="mt-8 space-y-4">{submissions.map(item => <article key={item._id} className="rounded-2xl bg-white p-6 shadow-sm"><div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-[#1b6847]">{item.serviceSlug.replaceAll('-', ' ')}</p><h2 className="mt-2 text-xl font-extrabold">{item.title}</h2></div><span className="rounded-full bg-green-50 px-3 py-1 text-sm font-bold text-[#1b6847]">{item.status}</span></div><p className="mt-4 text-sm text-gray-600">{item.details}</p><p className="mt-3 text-xs text-gray-400">{item.submittedBy?.name || 'Citizen'} · {item.submittedBy?.email || ''}</p><select value={item.status} onChange={event => update(item._id, event.target.value)} className="mt-5 rounded-xl border border-gray-200 px-3 py-2 text-sm"><option>Pending</option><option>Under Review</option><option>Forwarded</option><option>In Progress</option><option>Resolved</option><option>Rejected</option></select></article>)}</div></div></main><Footer /></>
}
