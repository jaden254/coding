import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, BarChart3, CheckCircle, Globe2, MapPin, MessageCircle, ShieldCheck, Smartphone, Users, WifiOff } from 'lucide-react'
import { confirmCommunityReport, getCommunityOverview, updateNotificationPreference } from '../services/api'

const copy = {
  en: {
    title: 'Community impact tools',
    subtitle: 'Map issues, verify reports, receive updates and reach verified emergency support.',
    map: 'Community map',
    analytics: 'Community analytics',
    emergency: 'Emergency directory',
    verify: 'Verify community reports',
    notifications: 'Status notifications',
    offline: 'Low-data and offline support',
    privacy: 'Privacy controls',
    partner: 'Partner response portal',
    accessibility: 'Accessibility controls',
    routing: 'Automatic routing',
    tracking: 'Service request tracking',
    sms: 'SMS / USSD fallback'
  },
  sw: {
    title: 'Zana za athari ya jamii',
    subtitle: 'Chora matatizo ramani, thibitisha ripoti, pokea taarifa na uwasiliane na msaada wa dharura.',
    map: 'Ramani ya jamii',
    analytics: 'Takwimu za jamii',
    emergency: 'Orodha ya dharura',
    verify: 'Thibitisha ripoti za jamii',
    notifications: 'Arifa za hali',
    offline: 'Msaada wa mtandao mdogo',
    privacy: 'Udhibiti wa faragha',
    partner: 'Lango la washirika',
    accessibility: 'Udhibiti wa ufikivu',
    routing: 'Uelekezaji otomatiki',
    tracking: 'Ufuatiliaji wa maombi',
    sms: 'SMS / USSD'
  }
}

export default function CommunityImpactPage({ Navbar, Footer }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [language, setLanguage] = useState(() => localStorage.getItem('community-language') || 'en')
  const [largeText, setLargeText] = useState(() => localStorage.getItem('community-large-text') === 'true')
  const [highContrast, setHighContrast] = useState(() => localStorage.getItem('community-high-contrast') === 'true')
  const [preference, setPreference] = useState('email')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    getCommunityOverview()
      .then(setData)
      .catch(() => setError('Community impact data is temporarily unavailable.'))
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('community-large-text', largeText)
    document.documentElement.classList.toggle('community-high-contrast', highContrast)
    localStorage.setItem('community-large-text', String(largeText))
    localStorage.setItem('community-high-contrast', String(highContrast))
  }, [largeText, highContrast])

  const text = copy[language]
  const countyEntries = useMemo(() => Object.entries(data?.analytics?.counties || {}).sort((a, b) => b[1] - a[1]), [data])

  async function confirm(reportId) {
    try {
      const result = await confirmCommunityReport(reportId)
      setData(current => ({
        ...current,
        mapReports: current.mapReports.map(report => report._id === reportId ? { ...report, confirmationCount: result.confirmationCount } : report)
      }))
      setNotice('Report confirmed by your account.')
    } catch (err) {
      setError(err.message || 'Could not confirm this report.')
    }
  }

  async function savePreference() {
    try {
      await updateNotificationPreference(preference)
      setNotice('Notification preference saved.')
    } catch (err) {
      setError(err.message || 'Could not save notification preference.')
    }
  }

  return (
    <>
      <Navbar />
      <a href="#community-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:font-bold">Skip to community tools</a>
      <main id="community-content" className={`min-h-[70vh] bg-gray-50 px-5 py-14 ${highContrast ? 'contrast-125' : ''}`}>
        <div className={`mx-auto max-w-7xl ${largeText ? 'text-lg' : ''}`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><p className="font-bold uppercase tracking-widest text-[#1b6847]">Community Impact</p><h1 className="mt-3 text-4xl font-extrabold">{text.title}</h1><p className="mt-4 max-w-3xl leading-8 text-gray-600">{text.subtitle}</p></div>
            <div className="flex gap-2"><button onClick={() => { setLanguage('en'); localStorage.setItem('community-language', 'en') }} className={`rounded-lg px-3 py-2 text-sm font-bold ${language === 'en' ? 'bg-[#103d2b] text-white' : 'bg-white'}`}>EN</button><button onClick={() => { setLanguage('sw'); localStorage.setItem('community-language', 'sw') }} className={`rounded-lg px-3 py-2 text-sm font-bold ${language === 'sw' ? 'bg-[#103d2b] text-white' : 'bg-white'}`}>SW</button></div>
          </div>
          {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
          {notice && <p role="status" className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-800">{notice}</p>}
          <section className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <article className="rounded-2xl bg-white p-6 shadow-sm"><MapPin className="text-[#1b6847]" /><h2 className="mt-4 text-xl font-extrabold">{text.map}</h2><p className="mt-2 text-sm text-gray-500">County-level issue distribution from verified reports.</p><div className="mt-5 grid grid-cols-2 gap-2">{countyEntries.slice(0, 8).map(([county, count]) => <div key={county} className="rounded-xl bg-green-50 p-3"><p className="text-xs text-gray-500">{county}</p><p className="mt-1 text-xl font-extrabold text-[#103d2b]">{count}</p></div>)}</div></article>
            <article className="rounded-2xl bg-white p-6 shadow-sm"><BarChart3 className="text-[#1b6847]" /><h2 className="mt-4 text-xl font-extrabold">{text.analytics}</h2><p className="mt-2 text-sm text-gray-500">Live aggregate impact data.</p><div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl bg-gray-50 p-4"><p className="text-xs text-gray-500">Reports</p><p className="text-2xl font-extrabold">{data?.analytics?.total ?? '—'}</p></div><div className="rounded-xl bg-gray-50 p-4"><p className="text-xs text-gray-500">Resolved</p><p className="text-2xl font-extrabold">{data?.analytics?.resolved ?? '—'}</p></div></div></article>
            <article className="rounded-2xl bg-white p-6 shadow-sm"><AlertTriangle className="text-red-600" /><h2 className="mt-4 text-xl font-extrabold">{text.emergency}</h2><p className="mt-2 text-sm text-gray-500">Call the appropriate emergency service directly.</p><div className="mt-5 space-y-3">{data?.emergencyContacts?.map(item => <a key={item.number} href={`tel:${item.number}`} className="block rounded-xl border border-red-100 p-4 hover:bg-red-50"><p className="font-bold">{item.name}</p><p className="mt-1 text-lg font-extrabold text-red-700">{item.number}</p><p className="text-xs text-gray-500">{item.alternate}</p></a>)}</div></article>
            <article className="rounded-2xl bg-white p-6 shadow-sm"><Users className="text-[#1b6847]" /><h2 className="mt-4 text-xl font-extrabold">{text.verify}</h2><p className="mt-2 text-sm text-gray-500">Confirm reports you have personally seen.</p><div className="mt-5 space-y-3">{data?.mapReports?.slice(0, 4).map(report => <div key={report._id} className="rounded-xl border p-4"><p className="font-bold">{report.title}</p><p className="mt-1 text-xs text-gray-500">{report.county} · {report.confirmationCount || 0} confirmations</p><button onClick={() => confirm(report._id)} className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[#1b6847]"><CheckCircle size={16} />Confirm report</button></div>)}</div></article>
            <article className="rounded-2xl bg-white p-6 shadow-sm"><MessageCircle className="text-[#1b6847]" /><h2 className="mt-4 text-xl font-extrabold">{text.notifications}</h2><p className="mt-2 text-sm text-gray-500">Choose whether status updates should be emailed.</p><select value={preference} onChange={event => setPreference(event.target.value)} className="mt-5 w-full rounded-xl border p-3"><option value="email">Email updates</option><option value="none">No email updates</option></select><button onClick={savePreference} className="mt-3 rounded-xl bg-[#103d2b] px-4 py-3 text-sm font-bold text-white">Save preference</button></article>
            <article className="rounded-2xl bg-white p-6 shadow-sm"><WifiOff className="text-[#1b6847]" /><h2 className="mt-4 text-xl font-extrabold">{text.offline}</h2><p className="mt-2 text-sm text-gray-500">The report form saves submissions locally when the network fails and syncs when connectivity returns.</p><p className="mt-4 rounded-xl bg-gray-50 p-4 text-sm">{text.sms}: copy your report details and send them by SMS to the relevant county or partner.</p></article>
            <article className="rounded-2xl bg-white p-6 shadow-sm"><ShieldCheck className="text-[#1b6847]" /><h2 className="mt-4 text-xl font-extrabold">{text.privacy}</h2><p className="mt-2 text-sm text-gray-500">Reports can hide exact locations publicly. Sensitive details are never sent to partner links.</p></article>
            <article className="rounded-2xl bg-white p-6 shadow-sm"><Globe2 className="text-[#1b6847]" /><h2 className="mt-4 text-xl font-extrabold">{text.partner}</h2><p className="mt-2 text-sm text-gray-500">Verified partner accounts can review and update service requests.</p><Link to="/partner" className="mt-4 inline-flex rounded-xl bg-[#103d2b] px-4 py-3 text-sm font-bold text-white">Open partner portal</Link></article>
            <article className="rounded-2xl bg-white p-6 shadow-sm"><Smartphone className="text-[#1b6847]" /><h2 className="mt-4 text-xl font-extrabold">{text.accessibility}</h2><div className="mt-4 space-y-3"><label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={largeText} onChange={event => setLargeText(event.target.checked)} />Large text</label><label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={highContrast} onChange={event => setHighContrast(event.target.checked)} />High contrast</label></div></article>
            <article className="rounded-2xl bg-white p-6 shadow-sm"><ShieldCheck className="text-[#1b6847]" /><h2 className="mt-4 text-xl font-extrabold">{text.routing}</h2><p className="mt-2 text-sm text-gray-500">Reports are automatically routed to the relevant county or utility department by category.</p></article>
            <article className="rounded-2xl bg-white p-6 shadow-sm"><CheckCircle className="text-[#1b6847]" /><h2 className="mt-4 text-xl font-extrabold">{text.tracking}</h2><p className="mt-2 text-sm text-gray-500">Citizen workspaces show request status and timeline history.</p><Link to="/dashboard" className="mt-4 inline-flex text-sm font-bold text-[#1b6847]">Open dashboard</Link></article>
            <article className="rounded-2xl bg-white p-6 shadow-sm"><Smartphone className="text-[#1b6847]" /><h2 className="mt-4 text-xl font-extrabold">{text.sms}</h2><p className="mt-2 text-sm text-gray-500">Low-data fallback instructions are available for areas with unreliable internet.</p><a href="sms:?body=Kenya%20Community%20Hub%20report%3A%20" className="mt-4 inline-flex rounded-xl border border-green-200 px-4 py-3 text-sm font-bold text-[#1b6847]">Open SMS composer</a></article>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
