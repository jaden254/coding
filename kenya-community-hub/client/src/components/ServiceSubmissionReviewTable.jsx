export default function ServiceSubmissionReviewTable({ submissions, onStatusChange, busySubmissionId, statuses }) {
  if (!submissions.length) return <p className="mt-6 rounded-xl bg-gray-50 p-6 text-sm text-gray-600">No service requests are waiting for review.</p>

  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full min-w-[860px] text-left text-sm">
        <thead><tr className="border-b text-xs uppercase tracking-wider text-gray-400"><th className="px-3 py-3">Request</th><th className="px-3 py-3">Service</th><th className="px-3 py-3">Citizen</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Update</th></tr></thead>
        <tbody>{submissions.map(submission => <tr key={submission._id} className="border-b border-gray-100"><td className="px-3 py-4"><p className="font-bold text-gray-800">{submission.title}</p><p className="mt-1 max-w-md text-xs leading-5 text-gray-500">{submission.details}</p>{(submission.location || submission.county) && <p className="mt-2 text-xs text-gray-400">{[submission.location, submission.county].filter(Boolean).join(', ')}</p>}</td><td className="px-3 py-4 capitalize text-gray-600">{submission.serviceSlug.replaceAll('-', ' ')}</td><td className="px-3 py-4 text-gray-600">{submission.submittedBy?.name || 'Citizen'}<p className="mt-1 text-xs text-gray-400">{submission.submittedBy?.email || ''}</p></td><td className="px-3 py-4"><span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-[#1b6847]">{submission.status}</span></td><td className="px-3 py-4"><select aria-label={`Change status for ${submission.title}`} disabled={busySubmissionId === submission._id} value={submission.status} onChange={event => onStatusChange(submission._id, event.target.value)} className="rounded-lg border border-gray-200 px-2 py-2 text-xs outline-none focus:border-green-700 disabled:opacity-50">{statuses.map(status => <option key={status} value={status}>{status}</option>)}</select></td></tr>)}</tbody>
      </table>
    </div>
  )
}
