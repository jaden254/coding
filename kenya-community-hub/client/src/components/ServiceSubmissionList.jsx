import { ClipboardList, RefreshCw } from 'lucide-react'

export default function ServiceSubmissionList({ submissions, loading, onRefresh }) {
  if (loading) return <p className="mt-6 text-sm text-gray-500">Loading your service requests...</p>

  if (!submissions.length) {
    return (
      <div className="mt-6 rounded-xl bg-gray-50 p-6 text-center">
        <ClipboardList className="mx-auto text-gray-400" size={30} />
        <p className="mt-3 font-bold text-gray-700">No requests submitted yet</p>
        <p className="mt-1 text-sm text-gray-500">Your service requests will appear here.</p>
      </div>
    )
  }

  return (
    <div className="mt-6 space-y-3">
      {submissions.map(submission => (
        <article key={submission._id} className="rounded-xl border border-gray-100 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-gray-900">{submission.title}</h3>
            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-[#1b6847]">{submission.status}</span>
          </div>
          <p className="mt-2 text-sm text-gray-600">{submission.details}</p>
          {(submission.location || submission.county) && <p className="mt-2 text-xs text-gray-400">{[submission.location, submission.county].filter(Boolean).join(', ')}</p>}
          <p className="mt-2 text-xs text-gray-400">{submission.createdAt ? new Date(submission.createdAt).toLocaleString('en-KE') : ''}</p>
        </article>
      ))}
      <button onClick={onRefresh} className="inline-flex items-center gap-2 text-sm font-bold text-[#1b6847] hover:underline"><RefreshCw size={15} />Refresh requests</button>
    </div>
  )
}
