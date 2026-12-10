import { useEffect, useMemo, useState, useRef, createContext, useContext } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams
} from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  MapPin,
  ShieldCheck,
  Users,
  TrendingUp,
  HeartHandshake,
  Globe2,
  Menu,
  X,
  BriefcaseBusiness,
  GraduationCap,
  Sprout,
  Store,
  MessageCircle,
  Landmark,
  LifeBuoy,
  HeartPulse,
  Leaf,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  LockKeyhole,
  ClipboardList,
  RefreshCw,
  Eye,
  EyeOff
} from 'lucide-react'

import {
  registerUser,
  loginUser,
  requestPasswordReset,
  resetPassword,
  getCurrentUser,
  logoutUser,
  getReports,
  getPartners,
  getLiveResourceData,
  getLiveOpportunities,
  getMyReports,
  getMyServiceSubmissions,
  getAdminReports,
  getAdminServiceSubmissions,
  updateReportStatus,
  updateServiceSubmissionStatus,
  getAdminUsers,
  updateUserRole
} from './services/api'
import ReportForm from './components/ReportForm'
import ServiceSubmissionForm from './components/ServiceSubmissionForm'
import ServiceSubmissionList from './components/ServiceSubmissionList'
import ServiceSubmissionReviewTable from './components/ServiceSubmissionReviewTable'
import CommunityImpactPage from './components/CommunityImpactPage'
import PartnerDashboardPage from './components/PartnerDashboardPage'

const services = [
  {
    slug: 'kazi-connect',
    name: 'Kazi Connect',
    group: 'Opportunities',
    partnerCategory: 'opportunities',
    icon: BriefcaseBusiness,
    description: 'Discover employment, internships, attachments and career opportunities.',
    features: ['Explore job and internship information', 'Find career guidance resources', 'Learn about volunteering opportunities']
  },
  {
    slug: 'elimu-connect',
    name: 'Elimu Connect',
    group: 'Opportunities',
    partnerCategory: 'opportunities',
    icon: GraduationCap,
    description: 'Find scholarships, bursaries, learning resources and education support.',
    features: ['Explore scholarship and bursary information', 'Find learning resources', 'Discover education and training pathways']
  },
  {
    slug: 'kilimo-connect',
    name: 'Kilimo Connect',
    group: 'Resources',
    partnerCategory: 'resources',
    icon: Sprout,
    description: 'Connect farmers with buyers, markets and agricultural information.',
    features: ['Access farming information', 'Explore market and buyer resources', 'Discover agricultural programmes']
  },
  {
    slug: 'soko-kenya',
    name: 'Soko Kenya',
    group: 'Business',
    partnerCategory: 'services',
    icon: Store,
    description: 'Discover local businesses, products and services across Kenya.',
    features: ['Explore local enterprise resources', 'Learn how to promote a business', 'Discover business support information']
  },
  {
    slug: 'mtaa-watch',
    name: 'Mtaa Watch',
    group: 'Community',
    partnerCategory: 'community',
    icon: MapPin,
    description: 'Report community challenges and follow their progress.',
    features: ['Submit a community report', 'Track your submitted reports', 'Read verified public updates']
  },
  {
    slug: 'huduma-guide',
    name: 'Huduma Guide',
    group: 'Public information',
    partnerCategory: 'services',
    icon: Landmark,
    description: 'Find information and links to important public services.',
    features: ['Explore public-service information', 'Find guidance on common processes', 'Locate useful official resources']
  },
  {
    slug: 'community-voice',
    name: 'Community Voice',
    group: 'Community',
    partnerCategory: 'community',
    icon: MessageCircle,
    description: 'Share ideas, discuss local challenges and support community development.',
    features: ['Explore community discussion topics', 'Share ideas for local improvement', 'Discover community initiatives']
  },
  {
    slug: 'help-centre',
    name: 'Help Centre',
    group: 'Support',
    partnerCategory: 'services',
    icon: LifeBuoy,
    description: 'Find useful resources, support organizations and community information.',
    features: ['Find platform guidance', 'Explore community support resources', 'Learn how to use the Hub safely']
  },
  {
    slug: 'afya-connect',
    name: 'Afya Connect',
    group: 'Resources',
    partnerCategory: 'resources',
    icon: HeartPulse,
    description: 'Explore reliable health information and community wellness programmes.',
    features: ['Read general health information', 'Explore public health campaigns', 'Find community wellness resources']
  },
  {
    slug: 'mazingira-connect',
    name: 'Mazingira Connect',
    group: 'Community',
    partnerCategory: 'community',
    icon: Leaf,
    description: 'Discover environmental initiatives and community clean-up activities.',
    features: ['Explore environmental campaigns', 'Discover community clean-ups', 'Learn about waste and conservation']
  }
]

const AuthContext = createContext(null)
const useAuth = () => useContext(AuthContext)

function getUserFromResponse(data) {
  if (!data) return null
  if (data.user) return data.user
  if (data._id || data.id || data.email) return data
  return null
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    getCurrentUser()
      .then(data => {
        if (active) setUser(getUserFromResponse(data))
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    async login(credentials) {
      const data = await loginUser(credentials)
      const nextUser = getUserFromResponse(data)
      if (!nextUser) throw new Error('Login succeeded but the server did not return user details.')
      setUser(nextUser)
      return nextUser
    },
    async register(details) {
      const data = await registerUser(details)
      const nextUser = getUserFromResponse(data)
      if (!nextUser) throw new Error('Registration succeeded but the server did not return user details.')
      setUser(nextUser)
      return nextUser
    },
    async logout() {
      await logoutUser()
      setUser(null)
    }
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 text-[#103d2b]">
      <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-5 shadow-sm">
        <RefreshCw className="animate-spin" size={20} />
        <span className="font-semibold">Loading Kenya Community Hub...</span>
      </div>
    </div>
  )
}

function Navbar() {
  const { user, loading, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const navigate = useNavigate()

  async function handleLogout() {
    setLogoutError('')
    try {
      await logout()
      setMobileOpen(false)
      navigate('/')
    } catch (error) {
      setLogoutError(error.message || 'Could not sign out. Please try again.')
    }
  }

  const menuGroups = [
    { label: 'Services', items: services },
    { label: 'Opportunities', items: services.filter(item => item.group === 'Opportunities') },
    { label: 'Community', items: services.filter(item => item.group === 'Community') },
    { label: 'Resources', items: services.filter(item => item.group === 'Resources' || item.group === 'Public information') }
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
        <Link to="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#103d2b] text-[#e9bd54]"><Globe2 size={25} /></div>
          <div>
            <div className="font-extrabold tracking-tight text-[#103d2b]">KENYA COMMUNITY HUB</div>
            <div className="text-xs text-gray-500">Connecting communities. Creating solutions.</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          <Link className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-green-50 hover:text-[#103d2b]" to="/">Home</Link>
          {menuGroups.map(group => (
            <div className="group relative" key={group.label}>
              <button type="button" className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-green-50 hover:text-[#103d2b]" aria-haspopup="true">
                {group.label}<ChevronDown size={15} />
              </button>
              <div className="invisible absolute left-0 top-full z-50 w-80 translate-y-2 rounded-2xl border border-gray-100 bg-white p-3 opacity-0 shadow-xl transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                <div className="mb-2 px-3 py-2 text-xs font-bold uppercase tracking-wider text-gray-400">Explore {group.label.toLowerCase()}</div>
                {group.items.map(item => (
                  <Link key={item.slug} to={`/services/${item.slug}`} className="flex items-start gap-3 rounded-xl px-3 py-3 hover:bg-green-50">
                    <item.icon size={19} className="mt-0.5 shrink-0 text-[#1b6847]" />
                    <span><span className="block text-sm font-bold text-gray-800">{item.name}</span><span className="mt-0.5 block text-xs leading-5 text-gray-500">{item.description}</span></span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
          <a href="/#about" className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-green-50 hover:text-[#103d2b]">About</a>
          <Link to="/community-impact" className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-green-50 hover:text-[#103d2b]">Community impact</Link>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {loading ? <span className="px-3 text-sm text-gray-400">Checking account...</span> : user ? (
            <>
              <Link to={user.role === 'admin' ? '/admin' : user.role === 'moderator' ? '/moderator' : user.role === 'partner' ? '/partner' : '/citizen'} className="inline-flex items-center gap-2 rounded-xl bg-green-50 px-4 py-2.5 text-sm font-bold text-[#103d2b] hover:bg-green-100"><LayoutDashboard size={17} />Dashboard</Link>
              <button onClick={handleLogout} className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-bold text-gray-700 hover:bg-gray-50"><LogOut size={16} />Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-xl px-4 py-2.5 text-sm font-bold text-[#103d2b] hover:bg-green-50">Sign in</Link>
              <Link to="/register" className="rounded-xl bg-[#103d2b] px-4 py-2.5 text-sm font-bold text-white hover:bg-green-900">Get started</Link>
            </>
          )}
        </div>

        <button className="rounded-lg p-2 text-[#103d2b] hover:bg-green-50 lg:hidden" onClick={() => setMobileOpen(value => !value)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'}>
          {mobileOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      {logoutError && <div className="mx-auto max-w-7xl px-5 pb-2 text-sm text-red-600">{logoutError}</div>}

      {mobileOpen && (
        <div className="border-t border-gray-100 bg-white px-5 py-4 lg:hidden">
          <div className="grid gap-1">
            <Link onClick={() => setMobileOpen(false)} to="/" className="rounded-lg px-3 py-3 font-semibold hover:bg-green-50">Home</Link>
            {menuGroups.map(group => (
              <details key={group.label} className="rounded-lg">
                <summary className="cursor-pointer list-none rounded-lg px-3 py-3 font-semibold hover:bg-green-50">{group.label}<ChevronDown className="float-right" size={18} /></summary>
                <div className="grid gap-1 pb-2 pl-3">
                  {group.items.map(item => <Link key={item.slug} onClick={() => setMobileOpen(false)} to={`/services/${item.slug}`} className="rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-green-50">{item.name}</Link>)}
                </div>
              </details>
            ))}
            <a onClick={() => setMobileOpen(false)} href="/#about" className="rounded-lg px-3 py-3 font-semibold hover:bg-green-50">About</a>
            <Link onClick={() => setMobileOpen(false)} to="/community-impact" className="rounded-lg px-3 py-3 font-semibold hover:bg-green-50">Community impact</Link>
            {user ? (
              <><Link onClick={() => setMobileOpen(false)} to={user.role === 'admin' ? '/admin' : user.role === 'moderator' ? '/moderator' : user.role === 'partner' ? '/partner' : '/citizen'} className="rounded-lg bg-green-50 px-3 py-3 font-bold text-[#103d2b]">My dashboard</Link><button onClick={handleLogout} className="rounded-lg px-3 py-3 text-left font-semibold text-gray-700 hover:bg-gray-50">Sign out</button></>
            ) : (
              <><Link onClick={() => setMobileOpen(false)} to="/login" className="rounded-lg px-3 py-3 font-semibold">Sign in</Link><Link onClick={() => setMobileOpen(false)} to="/register" className="rounded-lg bg-[#103d2b] px-3 py-3 font-bold text-white">Create account</Link></>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

function Footer() {
  return (
    <footer className="bg-[#0c281d] px-5 py-10 text-white">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 md:flex-row md:items-center">
        <div><h2 className="font-extrabold">KENYA COMMUNITY HUB</h2><p className="mt-2 text-sm text-green-100">Connecting communities. Creating solutions.</p></div>
        <p className="text-sm text-green-100">© {new Date().getFullYear()} Kenya Community Hub. All rights reserved.</p>
      </div>
    </footer>
  )
}

function ServiceCard({ service }) {
  const Icon = service.icon
  return (
    <Link to={`/services/${service.slug}`} className="group flex h-full flex-col rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-green-200 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-green-700">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-[#1b6847] transition group-hover:bg-[#103d2b] group-hover:text-[#e9bd54]"><Icon size={24} /></div>
      <h3 className="mt-5 text-lg font-extrabold text-gray-900">{service.name}</h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-gray-500">{service.description}</p>
      <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#1b6847]">Explore service <ArrowRight size={16} className="transition group-hover:translate-x-1" /></span>
    </Link>
  )
}

function PartnerCard({ partner }) {
  return (
    <a
      href={partner.websiteUrl}
      target="_blank"
      rel="noreferrer"
      className="group flex h-full flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-green-200 hover:shadow-lg"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold capitalize text-[#1b6847]">{partner.category}</span>
        <ArrowUpRight className="shrink-0 text-gray-400 transition group-hover:text-[#1b6847]" size={18} />
      </div>
      <h3 className="mt-4 text-lg font-extrabold text-gray-900">{partner.name}</h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-gray-500">{partner.description}</p>
      <p className="mt-4 text-xs text-gray-400">Verified source: {partner.sourceName}</p>
    </a>
  )
}

function LiveResourcePanel({ data, error, loading }) {
  return (
    <div className="rounded-3xl bg-[#103d2b] p-7 text-white shadow-xl sm:p-9">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-green-200">Current Kenya data</p>
          <h2 className="mt-2 text-2xl font-extrabold">Live weather and latest population</h2>
        </div>
        <Globe2 className="text-[#e9bd54]" size={34} />
      </div>
      {loading && <p className="mt-6 text-sm text-green-100">Loading official live data...</p>}
      {error && <p role="alert" className="mt-6 rounded-xl bg-white/10 p-4 text-sm text-green-100">{error}</p>}
      {data && (
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          <a href={data.population.sourceUrl} target="_blank" rel="noreferrer" className="rounded-2xl bg-white/10 p-5 transition hover:bg-white/15">
            <p className="text-xs font-bold uppercase tracking-wider text-green-200">Latest population · {data.population.date}</p>
            <p className="mt-3 text-3xl font-extrabold">{Number(data.population.value).toLocaleString('en-KE')}</p>
            <p className="mt-2 text-xs text-green-100">Source: {data.population.source}</p>
          </a>
          <a href={data.weather.sourceUrl} target="_blank" rel="noreferrer" className="rounded-2xl bg-white/10 p-5 transition hover:bg-white/15">
            <p className="text-xs font-bold uppercase tracking-wider text-green-200">Nairobi weather · now</p>
            <p className="mt-3 text-3xl font-extrabold">{data.weather.temperatureC}°C</p>
            <p className="mt-2 text-sm text-green-100">{data.weather.relativeHumidityPercent}% relative humidity</p>
            <p className="mt-2 text-xs text-green-100">Source: {data.weather.source}</p>
          </a>
        </div>
      )}
      {data && <p className="mt-5 text-xs text-green-200">Updated {new Date(data.fetchedAt).toLocaleString('en-KE')}</p>}
    </div>
  )
}

function HomePage() {
  const [search, setSearch] = useState('')
  const [reports, setReports] = useState([])
  const [reportError, setReportError] = useState('')
  const [partners, setPartners] = useState([])
  const [partnerError, setPartnerError] = useState('')
  const [liveData, setLiveData] = useState(null)
  const [liveError, setLiveError] = useState('')
  const [liveLoading, setLiveLoading] = useState(true)
  const [opportunities, setOpportunities] = useState([])
  const [opportunityError, setOpportunityError] = useState('')
  const { user } = useAuth()

  useEffect(() => {
    getReports()
      .then(data => setReports(data.reports || []))
      .catch(() => setReportError('Verified community updates are temporarily unavailable.'))
  }, [])

  useEffect(() => {
    let active = true
    getPartners()
      .then(data => {
        if (active) setPartners(data.partners || [])
      })
      .catch(() => {
        if (active) setPartnerError('Verified partner links are temporarily unavailable.')
      })

    getLiveResourceData()
      .then(data => {
        if (active) setLiveData(data)
      })
      .catch(() => {
        if (active) setLiveError('Live public data is temporarily unavailable.')
      })
      .finally(() => {
        if (active) setLiveLoading(false)
      })

    getLiveOpportunities()
      .then(data => {
        if (active) setOpportunities(data.opportunities || [])
      })
      .catch(() => {
        if (active) setOpportunityError('Current public-service opportunities are temporarily unavailable.')
      })

    return () => { active = false }
  }, [])

  const filteredServices = services.filter(service =>
    `${service.name} ${service.description} ${service.group}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <Navbar />
      <main>
        <section className="relative overflow-hidden bg-[#103d2b] text-white">
          <div className="absolute -right-32 -top-40 h-96 w-96 rounded-full bg-green-400/10 blur-3xl" />
          <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-yellow-400/10 blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-2 md:py-28">
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-green-100"><Globe2 size={16} />A platform for every Kenyan</div>
              <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">Together, we can build a <span className="text-[#e9bd54]">better Kenya.</span></h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-green-100">Discover opportunities, access useful services and help solve the everyday challenges affecting your community.</p>
              <div className="mt-9 flex flex-wrap gap-4">
                <a href="#services" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-4 font-bold text-[#103d2b] transition hover:bg-green-50">Explore services <ArrowRight size={18} /></a>
                <Link to={user ? '/dashboard' : '/register'} className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-6 py-4 font-bold text-white transition hover:bg-white/10">{user ? 'Open dashboard' : 'Get started'} <ArrowUpRight size={18} /></Link>
              </div>
              <div className="mt-10 flex flex-wrap gap-6 text-sm text-green-100">
                <span className="flex items-center gap-2"><ShieldCheck size={17} />Community-driven</span><span className="flex items-center gap-2"><Users size={17} />Inclusive</span><span className="flex items-center gap-2"><HeartHandshake size={17} />Solution-focused</span>
              </div>
            </div>
            <div className="rounded-3xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-sm sm:p-8">
              <div className="flex items-center justify-between"><div><p className="text-sm text-green-100">Our shared mission</p><h2 className="mt-1 text-2xl font-extrabold">Stronger communities.</h2></div><Globe2 size={38} className="text-[#e9bd54]" /></div>
              <div className="mt-8 space-y-4">
                {[
                  ['Community solutions', 'Identify and report local challenges'],
                  ['Economic opportunities', 'Discover ways to grow and succeed'],
                  ['Public information', 'Access useful services and resources']
                ].map((item, index) => <div key={item[0]} className="flex items-center gap-4 rounded-2xl bg-white/10 p-4"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e9bd54] font-extrabold text-[#103d2b]">0{index + 1}</div><div><h3 className="font-bold">{item[0]}</h3><p className="mt-1 text-sm text-green-100">{item[1]}</p></div></div>)}
              </div>
              <div className="mt-6 rounded-2xl bg-[#e9bd54] p-5 text-[#103d2b]"><p className="text-sm font-semibold">Our philosophy</p><p className="mt-1 text-xl font-extrabold">Every community deserves a voice.</p></div>
            </div>
          </div>
        </section>

        <section id="services" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20">
          <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><p className="font-bold uppercase tracking-widest text-[#1b6847]">What we offer</p><h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">Explore our services</h2><p className="mt-3 max-w-xl leading-7 text-gray-500">Choose a service to learn what it offers. You can explore the catalogue without an account; sign-in is required to enter a service workspace.</p></div>
            <div className="relative w-full md:max-w-sm"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={19} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search community services..." className="w-full rounded-xl border border-gray-200 bg-white py-4 pl-12 pr-4 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100" /></div>
          </div>
          {filteredServices.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{filteredServices.map(service => <ServiceCard key={service.slug} service={service} />)}</div> : <p className="rounded-xl bg-gray-50 p-8 text-center text-gray-500">No matching services found.</p>}
        </section>

        <section className="bg-gray-50 py-16">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-[1fr_1.15fr]">
            <LiveResourcePanel data={liveData} error={liveError} loading={liveLoading} />
            <div>
              <p className="font-bold uppercase tracking-widest text-[#1b6847]">Verified partners</p>
              <h2 className="mt-3 text-3xl font-extrabold">Official information, in one place</h2>
              <p className="mt-3 leading-7 text-gray-500">Browse trusted government and community sources for services, opportunities, community support and public resources.</p>
              {partnerError && <p role="alert" className="mt-5 text-sm text-red-700">{partnerError}</p>}
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {partners.slice(0, 4).map(partner => <PartnerCard key={partner.slug} partner={partner} />)}
              </div>
              <Link to="/partners" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#1b6847] hover:underline">Browse all verified partners <ArrowRight size={16} /></Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-bold uppercase tracking-widest text-[#1b6847]">Current opportunities</p>
              <h2 className="mt-3 text-3xl font-extrabold">Public-service vacancies</h2>
              <p className="mt-3 max-w-2xl leading-7 text-gray-500">Current adverts are fetched from the official Public Service Commission page and refreshed every five minutes.</p>
            </div>
            <a href="https://www.publicservice.go.ke/jobs/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-bold text-[#1b6847] hover:underline">Open official PSC jobs <ArrowUpRight size={16} /></a>
          </div>
          {opportunityError && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{opportunityError}</p>}
          {!opportunityError && opportunities.length === 0 && <p className="mt-6 text-sm text-gray-500">Loading current public-service opportunities...</p>}
          {opportunities.length > 0 && <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{opportunities.slice(0, 6).map(opportunity => <a key={opportunity.url} href={opportunity.url} target="_blank" rel="noreferrer" className="group flex h-full items-start justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-green-200 hover:shadow-lg"><div><p className="text-xs font-bold uppercase tracking-wider text-[#1b6847]">Official vacancy</p><h3 className="mt-3 font-extrabold text-gray-900">{opportunity.title}</h3><p className="mt-3 text-xs text-gray-400">{opportunity.source}</p></div><ArrowUpRight className="shrink-0 text-gray-400 transition group-hover:text-[#1b6847]" size={18} /></a>)}</div>}
        </section>

        <section className="bg-green-50 py-16"><div className="mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-2 md:items-center"><div><div className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-[#103d2b]"><MapPin size={16} />Community first</div><h2 className="mt-5 text-3xl font-extrabold sm:text-4xl">Your community. <span className="text-[#1b6847]">Your voice.</span></h2><p className="mt-5 leading-8 text-gray-600">Mtaa Watch gives residents a place to document community challenges and follow verified progress towards solutions.</p><div className="mt-7 space-y-3">{['Report local infrastructure problems', 'Identify the affected community', 'Follow report progress', 'Read verified public updates'].map(item => <div key={item} className="flex items-center gap-3"><ShieldCheck className="shrink-0 text-[#1b6847]" size={20} /><span className="font-medium text-gray-700">{item}</span></div>)}</div><Link to="/services/mtaa-watch" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#103d2b] px-6 py-4 font-bold text-white hover:bg-green-900">Explore Mtaa Watch <ArrowRight size={18} /></Link></div>
            <div className="rounded-3xl bg-white p-7 shadow-lg sm:p-10"><div className="flex items-center justify-between"><h3 className="text-xl font-extrabold">Recent verified reports</h3><TrendingUp className="text-[#1b6847]" /></div><p className="mt-2 text-sm text-gray-500">Only reports approved for public viewing appear here.</p><div className="mt-7 space-y-4">{reportError && <p className="text-sm text-gray-500">{reportError}</p>}{!reportError && reports.length === 0 && <div className="rounded-xl bg-gray-50 p-6 text-center"><MapPin className="mx-auto text-gray-400" size={30} /><p className="mt-3 font-semibold text-gray-700">No verified reports yet</p><p className="mt-1 text-sm text-gray-500">Verified community reports will appear here.</p></div>}{reports.slice(0, 4).map(report => <div key={report._id} className="rounded-xl border border-gray-100 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-[#1b6847]">{report.status}</span><span className="text-xs text-gray-400">{report.createdAt ? new Date(report.createdAt).toLocaleDateString('en-KE') : ''}</span></div><h4 className="mt-3 font-bold">{report.title}</h4><p className="mt-2 flex items-center gap-2 text-sm text-gray-500"><MapPin size={15} />{report.location}, {report.county}</p></div>)}</div></div>
          </div></section>

        <section id="about" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 text-center"><p className="font-bold uppercase tracking-widest text-[#1b6847]">About Kenya Community Hub</p><h2 className="mt-4 text-3xl font-extrabold">One nation. One community. Shared solutions.</h2><p className="mx-auto mt-5 max-w-3xl leading-8 text-gray-500">Our mission is to use technology to make useful information, opportunities and community problem-solving accessible to Kenyans across the country.</p></section>
      </main>
      <Footer />
    </>
  )
}

function PartnersPage() {
  const [partners, setPartners] = useState([])
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getPartners(category === 'all' ? undefined : category)
      .then(data => {
        if (active) setPartners(data.partners || [])
      })
      .catch(() => {
        if (active) setError('Verified partner links are temporarily unavailable.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [category])

  const visiblePartners = partners.filter(partner =>
    `${partner.name} ${partner.description} ${partner.sourceName}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <Navbar />
      <main className="min-h-[70vh] bg-gray-50 px-5 py-14">
        <div className="mx-auto max-w-6xl">
          <Link to="/" className="text-sm font-bold text-[#1b6847] hover:underline">← Back home</Link>
          <div className="mt-6">
            <p className="font-bold uppercase tracking-widest text-[#1b6847]">Verified partner directory</p>
            <h1 className="mt-3 text-4xl font-extrabold">Official Kenyan partners</h1>
            <p className="mt-4 max-w-3xl leading-8 text-gray-500">Use these verified links for government services, education and employment opportunities, community support and public resources.</p>
          </div>
          <div className="mt-8 flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search partners..." className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100" />
            </div>
            <select value={category} onChange={event => {
              setLoading(true)
              setError('')
              setCategory(event.target.value)
            }} aria-label="Filter partner category" className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold outline-none focus:border-green-700">
              <option value="all">All categories</option>
              <option value="services">Services</option>
              <option value="opportunities">Opportunities</option>
              <option value="community">Community</option>
              <option value="resources">Resources</option>
            </select>
          </div>
          {loading && <p className="mt-8 text-sm text-gray-500">Loading verified partners...</p>}
          {error && <p role="alert" className="mt-8 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
          {!loading && !error && visiblePartners.length === 0 && <p className="mt-8 rounded-xl bg-white p-8 text-center text-gray-500">No matching partners were found.</p>}
          {!loading && !error && visiblePartners.length > 0 && <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visiblePartners.map(partner => <PartnerCard key={partner.slug} partner={partner} />)}</div>}
        </div>
      </main>
      <Footer />
    </>
  )
}

function ServiceDetailsPage() {
  const { slug } = useParams()
  const service = services.find(item => item.slug === slug)
  const { user } = useAuth()
  const [servicePartners, setServicePartners] = useState([])
  const [partnerError, setPartnerError] = useState('')

  useEffect(() => {
    let active = true
    if (!service?.partnerCategory) return () => { active = false }

    getPartners(service.partnerCategory)
      .then(data => {
        if (active) setServicePartners(data.partners || [])
      })
      .catch(() => {
        if (active) setPartnerError('Verified partner links are temporarily unavailable.')
      })

    return () => { active = false }
  }, [service?.partnerCategory])

  if (!service) return <NotFoundPage />
  const Icon = service.icon
  const target = `/workspace/${service.slug}`
  return <><Navbar /><main className="min-h-[70vh] bg-gray-50 px-5 py-14"><div className="mx-auto max-w-4xl"><Link to="/" className="text-sm font-bold text-[#1b6847] hover:underline">← Back to all services</Link><div className="mt-6 rounded-3xl border border-gray-100 bg-white p-7 shadow-sm sm:p-10"><div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-[#1b6847]"><Icon size={31} /></div><p className="mt-6 text-xs font-bold uppercase tracking-widest text-[#1b6847]">{service.group}</p><h1 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">{service.name}</h1><p className="mt-4 max-w-2xl leading-8 text-gray-600">{service.description}</p><h2 className="mt-9 text-lg font-extrabold">What you can do</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{service.features.map(feature => <div key={feature} className="flex gap-3 rounded-xl bg-gray-50 p-4"><ShieldCheck size={19} className="shrink-0 text-[#1b6847]" /><span className="text-sm font-medium text-gray-700">{feature}</span></div>)}</div>
    <section className="mt-9">
      <h2 className="text-lg font-extrabold">Verified partner links</h2>
      <p className="mt-2 text-sm leading-6 text-gray-500">These official sources provide the information and services connected to this category.</p>
      {partnerError && <p role="alert" className="mt-4 text-sm text-red-700">{partnerError}</p>}
      {!partnerError && servicePartners.length === 0 && <p className="mt-4 text-sm text-gray-500">Partner links are loading...</p>}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">{servicePartners.map(partner => <a key={partner.slug} href={partner.websiteUrl} target="_blank" rel="noreferrer" className="flex items-start justify-between gap-3 rounded-xl border border-gray-100 p-4 hover:border-green-200 hover:bg-green-50"><div><h3 className="font-bold text-gray-900">{partner.name}</h3><p className="mt-1 text-xs text-gray-500">{partner.sourceName}</p></div><ArrowUpRight className="shrink-0 text-[#1b6847]" size={18} /></a>)}</div>
    </section>
    <div className="mt-9 rounded-2xl border border-green-100 bg-green-50 p-5"><div className="flex items-start gap-3"><LockKeyhole className="mt-0.5 shrink-0 text-[#1b6847]" /><div><h3 className="font-bold text-[#103d2b]">Sign in to access this service</h3><p className="mt-1 text-sm leading-6 text-gray-600">The service catalogue is open to everyone. Sign in or create an account to enter your personal service workspace.</p></div></div><Link to={user ? target : `/login?redirect=${encodeURIComponent(target)}`} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#103d2b] px-6 py-3 font-bold text-white hover:bg-green-900">{user ? 'Access service' : 'Sign in to continue'} <ArrowRight size={17} /></Link></div></div></div></main><Footer /></>
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  return children
}

function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { user, loading, login, register } = useAuth()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const redirectTo = searchParams.get('redirect') || '/dashboard'

  if (loading) return <LoadingScreen />
  if (user) return <Navigate to={redirectTo.startsWith('/') ? redirectTo : '/dashboard'} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (isRegister && password.length < 12) {
      setError('Your password must contain at least 12 characters.')
      return
    }
    setBusy(true)
    try {
      if (isRegister) await register({ name: name.trim(), email: email.trim(), password })
      else await login({ email: email.trim(), password })
      navigate(redirectTo.startsWith('/') ? redirectTo : '/dashboard', { replace: true })
    } catch (err) {
      setError(err.message || (isRegister ? 'Could not create your account.' : 'Could not sign in. Check your details and try again.'))
    } finally {
      setBusy(false)
    }
  }

  return <div className="flex min-h-screen flex-col bg-gray-50"><Navbar /><main className="flex flex-1 items-center justify-center px-5 py-14"><div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2"><div className="hidden bg-[#103d2b] p-10 text-white md:flex md:flex-col md:justify-between"><div><Globe2 className="text-[#e9bd54]" size={42} /><h1 className="mt-8 text-3xl font-extrabold">Your community. Your opportunities. Your Kenya.</h1><p className="mt-5 leading-8 text-green-100">One account gives you access to your Kenya Community Hub workspace and community services.</p></div><p className="text-sm text-green-100">Connecting communities. Creating solutions.</p></div><div className="p-7 sm:p-10"><p className="text-sm font-bold uppercase tracking-widest text-[#1b6847]">Kenya Community Hub</p><h2 className="mt-3 text-3xl font-extrabold">{isRegister ? 'Create your account' : 'Welcome back'}</h2><p className="mt-2 text-sm leading-6 text-gray-500">{isRegister ? 'Join the community and access your service workspace.' : 'Sign in to continue to the service you selected.'}</p>
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">{isRegister && <div><label htmlFor="auth-name" className="mb-2 block text-sm font-bold text-gray-700">Full name</label><input id="auth-name" autoComplete="name" required minLength={2} maxLength={80} value={name} onChange={event => setName(event.target.value)} className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100" placeholder="Enter your name" /></div>}<div><label htmlFor="auth-email" className="mb-2 block text-sm font-bold text-gray-700">Email address</label><input id="auth-email" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100" placeholder="you@example.com" /></div><div><label htmlFor="auth-password" className="mb-2 block text-sm font-bold text-gray-700">Password</label><div className="relative"><input id="auth-password" type={showPassword ? 'text' : 'password'} autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 12 : 1} maxLength={128} value={password} onChange={event => setPassword(event.target.value)} className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-12 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100" placeholder={isRegister ? 'At least 12 characters' : 'Enter your password'} /><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-500 hover:bg-gray-100">{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}</button></div></div>
        {error && <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}<button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#103d2b] px-5 py-3.5 font-bold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60">{busy ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'} <ArrowRight size={17} /></button></form>
      {!isRegister && <p className="mt-5 text-right text-sm"><Link className="font-bold text-[#1b6847] hover:underline" to="/forgot-password">Forgot your password?</Link></p>}
      <p className="mt-6 text-center text-sm text-gray-500">{isRegister ? 'Already have an account?' : "Don't have an account?"} <Link className="font-bold text-[#1b6847] hover:underline" to={isRegister ? `/login?redirect=${encodeURIComponent(redirectTo)}` : `/register?redirect=${encodeURIComponent(redirectTo)}`}>{isRegister ? 'Sign in' : 'Create one'}</Link></p><p className="mt-6 text-xs leading-5 text-gray-400">Use an email address you can access. Never share your password with anyone.</p>
      </div></div></main><Footer /></div>
}

function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [resetLink, setResetLink] = useState('')
  const [busy, setBusy] = useState(false)
  const submitInProgress = useRef(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitInProgress.current) return
    submitInProgress.current = true
    setError('')
    setMessage('')
    setResetLink('')
    setBusy(true)
    try {
      const data = await requestPasswordReset(email.trim())
      setMessage(data.message)
      if (data.resetUrl) setResetLink(data.resetUrl)
    } catch (err) {
      setError(err.message || 'Could not request a password reset.')
    } finally {
      setBusy(false)
      submitInProgress.current = false
    }
  }

  return <div className="flex min-h-screen flex-col bg-gray-50"><Navbar /><main className="flex flex-1 items-center justify-center px-5 py-14"><div className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-xl sm:p-10"><p className="text-sm font-bold uppercase tracking-widest text-[#1b6847]">Account recovery</p><h1 className="mt-3 text-3xl font-extrabold">Forgot your password?</h1><p className="mt-3 text-sm leading-6 text-gray-500">Enter your account email. We will send a secure reset link if an account exists.</p>
    <form onSubmit={handleSubmit} className="mt-8 space-y-5"><div><label htmlFor="forgot-email" className="mb-2 block text-sm font-bold text-gray-700">Email address</label><input id="forgot-email" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100" placeholder="you@example.com" /></div>{error && <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}{message && <div role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{message}</div>}<button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#103d2b] px-5 py-3.5 font-bold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60">{busy ? 'Please wait...' : 'Send reset link'} <ArrowRight size={17} /></button></form>
    {resetLink && <div className="mt-5 rounded-xl bg-yellow-50 p-4 text-sm text-yellow-900"><p className="font-bold">Development reset link</p><a href={resetLink} className="mt-2 block break-all underline">{resetLink}</a></div>}
    <p className="mt-6 text-center text-sm text-gray-500"><Link className="font-bold text-[#1b6847] hover:underline" to="/login">Back to sign in</Link></p>
  </div></main><Footer /></div>
}

function ResetPasswordPage() {
  const { token } = useParams()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const submitInProgress = useRef(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitInProgress.current) return
    setError('')
    setMessage('')
    if (password.length < 12) {
      setError('Your password must contain at least 12 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    submitInProgress.current = true
    setBusy(true)
    try {
      const data = await resetPassword(token, password)
      setMessage(data.message)
      setTimeout(() => navigate('/login', { replace: true }), 1500)
    } catch (err) {
      setError(err.message || 'Could not reset your password.')
    } finally {
      setBusy(false)
      submitInProgress.current = false
    }
  }

  return <div className="flex min-h-screen flex-col bg-gray-50"><Navbar /><main className="flex flex-1 items-center justify-center px-5 py-14"><div className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-xl sm:p-10"><p className="text-sm font-bold uppercase tracking-widest text-[#1b6847]">Account recovery</p><h1 className="mt-3 text-3xl font-extrabold">Create a new password</h1><p className="mt-3 text-sm leading-6 text-gray-500">Choose a strong password containing at least 12 characters.</p>
    <form onSubmit={handleSubmit} className="mt-8 space-y-5"><div><label htmlFor="reset-password" className="mb-2 block text-sm font-bold text-gray-700">New password</label><input id="reset-password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={password} onChange={event => setPassword(event.target.value)} className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100" /></div><div><label htmlFor="reset-confirm-password" className="mb-2 block text-sm font-bold text-gray-700">Confirm new password</label><input id="reset-confirm-password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100" /></div>{error && <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}{message && <div role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{message}</div>}<button type="submit" disabled={busy || Boolean(message)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#103d2b] px-5 py-3.5 font-bold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60">{busy ? 'Please wait...' : 'Reset password'} <ArrowRight size={17} /></button></form>
    <p className="mt-6 text-center text-sm text-gray-500"><Link className="font-bold text-[#1b6847] hover:underline" to="/login">Back to sign in</Link></p>
  </div></main><Footer /></div>
}

function ReportList({ reports, loading, onRefresh }) {
  if (loading) return <div className="rounded-xl bg-gray-50 p-6 text-sm text-gray-500">Loading your reports...</div>
  if (!reports.length) return <div className="rounded-xl bg-gray-50 p-6 text-center"><ClipboardList className="mx-auto text-gray-400" size={30} /><p className="mt-3 font-bold text-gray-700">No reports submitted yet</p><p className="mt-1 text-sm text-gray-500">Your Mtaa Watch submissions will appear here.</p></div>
  return <div className="space-y-3">{reports.map(report => <div key={report._id} className="rounded-xl border border-gray-100 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h4 className="font-bold text-gray-900">{report.title}</h4><span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-[#1b6847]">{report.status}</span></div><p className="mt-2 text-sm text-gray-600">{report.description}</p><p className="mt-2 text-xs text-gray-400">{report.location}, {report.county} · {report.createdAt ? new Date(report.createdAt).toLocaleDateString('en-KE') : ''}</p>{report.timeline?.length > 0 && <div className="mt-3 border-t border-gray-100 pt-3"><p className="text-xs font-bold uppercase tracking-wider text-gray-400">Status timeline</p>{report.timeline.slice(-4).map((event, index) => <p key={`${event.at}-${index}`} className="mt-1 text-xs text-gray-500"><span className="font-bold text-[#1b6847]">{event.status}</span> · {event.note || 'Updated'} · {event.at ? new Date(event.at).toLocaleString('en-KE') : ''}</p>)}</div>}</div>)}<button onClick={onRefresh} className="inline-flex items-center gap-2 text-sm font-bold text-[#1b6847] hover:underline"><RefreshCw size={15} />Refresh reports</button></div>
}

function ServiceWorkspacePage() {
  const { slug } = useParams()
  const service = services.find(item => item.slug === slug)
  const { user } = useAuth()
  const [reports, setReports] = useState([])
  const [reportsLoading, setReportsLoading] = useState(true)
  const [reportsError, setReportsError] = useState('')
  const [submissions, setSubmissions] = useState([])
  const [submissionsLoading, setSubmissionsLoading] = useState(true)
  const [submissionsError, setSubmissionsError] = useState('')
  const [servicePartners, setServicePartners] = useState([])
  const [partnerError, setPartnerError] = useState('')
  const [refreshKey, setRefreshKeyState] = useState(0)
  const setRefreshKey = updater => {
    setReportsLoading(true)
    setSubmissionsLoading(true)
    setRefreshKeyState(updater)
  }

  useEffect(() => {
    let active = true
    if (slug === 'mtaa-watch') {
      getMyReports()
        .then(data => { if (active) setReports(data.reports || []) })
        .catch(error => { if (active) setReportsError(error.message || 'Could not load your reports.') })
        .finally(() => { if (active) setReportsLoading(false) })
    } else {
      Promise.all([
        getMyServiceSubmissions(),
        getPartners(service?.partnerCategory)
      ])
        .then(([submissionData, partnerData]) => {
          if (!active) return
          setSubmissions(submissionData.submissions || [])
          setServicePartners(partnerData.partners || [])
        })
        .catch(error => {
          if (!active) return
          setSubmissionsError(error.message || 'Could not load your service requests.')
          setPartnerError('Official partner links are temporarily unavailable.')
        })
        .finally(() => { if (active) setSubmissionsLoading(false) })
    }

    return () => { active = false }
  }, [slug, refreshKey, service?.partnerCategory])

  if (!service) return <NotFoundPage />
  const Icon = service.icon
  return <><Navbar /><main className="min-h-[70vh] bg-gray-50 px-5 py-12"><div className="mx-auto max-w-6xl"><div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm font-bold text-[#1b6847]">YOUR SERVICE WORKSPACE</p><h1 className="mt-2 text-3xl font-extrabold">{service.name}</h1><p className="mt-2 text-gray-500">Welcome, {user?.name || 'community member'}.</p></div><Link to="/dashboard" className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50">My dashboard</Link></div>
      {slug === 'mtaa-watch' ? <div className="mt-8 grid gap-7 lg:grid-cols-2"><section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"><div className="flex items-center gap-3"><div className="rounded-xl bg-green-50 p-3 text-[#1b6847]"><Icon size={24} /></div><div><h2 className="text-xl font-extrabold">Submit a community report</h2><p className="text-sm text-gray-500">Describe a local issue for moderation.</p></div></div><div className="mt-6"><ReportForm /></div></section><section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"><div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-extrabold">My reports</h2><p className="mt-1 text-sm text-gray-500">Track the progress of your submissions.</p></div><button onClick={() => setRefreshKey(value => value + 1)} className="rounded-lg p-2 text-[#1b6847] hover:bg-green-50" aria-label="Refresh reports"><RefreshCw size={18} /></button></div>{reportsError && <p role="alert" className="mt-4 text-sm text-red-600">{reportsError}</p>}<div className="mt-6"><ReportList reports={reports} loading={reportsLoading} onRefresh={() => setRefreshKey(value => value + 1)} /></div></section></div> : <div className="mt-8 grid gap-7 lg:grid-cols-2"><section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"><div className="flex items-center gap-3"><div className="rounded-xl bg-green-50 p-3 text-[#1b6847]"><Icon size={24} /></div><div><h2 className="text-xl font-extrabold">Submit a {service.name} request</h2><p className="text-sm text-gray-500">Save a request to your account for follow-up.</p></div></div><div className="mt-6"><ServiceSubmissionForm serviceSlug={slug} onSubmitted={() => setRefreshKey(value => value + 1)} /></div></section><section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"><div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-extrabold">My service requests</h2><p className="mt-1 text-sm text-gray-500">Track requests submitted from this workspace.</p></div><button onClick={() => setRefreshKey(value => value + 1)} className="rounded-lg p-2 text-[#1b6847] hover:bg-green-50" aria-label="Refresh service requests"><RefreshCw size={18} /></button></div>{submissionsError && <p role="alert" className="mt-4 text-sm text-red-600">{submissionsError}</p>}<ServiceSubmissionList submissions={submissions.filter(item => item.serviceSlug === slug)} loading={submissionsLoading} onRefresh={() => setRefreshKey(value => value + 1)} /></section><section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2"><h2 className="text-xl font-extrabold">Official partner sources</h2><p className="mt-2 text-sm text-gray-500">Verified official information connected to this service category.</p>{partnerError && <p role="alert" className="mt-4 text-sm text-red-600">{partnerError}</p>}<div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{servicePartners.map(partner => <a key={partner.slug} href={partner.websiteUrl} target="_blank" rel="noreferrer" className="flex items-start justify-between gap-3 rounded-xl border border-gray-100 p-4 hover:border-green-200 hover:bg-green-50"><div><h3 className="font-bold text-gray-900">{partner.name}</h3><p className="mt-1 text-xs text-gray-500">{partner.sourceName}</p></div><ArrowUpRight className="shrink-0 text-[#1b6847]" size={18} /></a>)}</div></section></div>}
    </div></main><Footer /></>
}

const REPORT_STATUSES = ['Pending', 'Under Review', 'Verified', 'Forwarded', 'In Progress', 'Resolved', 'Rejected']
const SERVICE_SUBMISSION_STATUSES = ['Pending', 'Under Review', 'Forwarded', 'In Progress', 'Resolved', 'Rejected']

function RoleRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  if (!allowedRoles.includes(user.role)) return <Navigate to="/dashboard" replace />
  return children
}

function DashboardRedirect() {
  const { user } = useAuth()
  if (user?.role === 'admin') return <Navigate to="/admin" replace />
  if (user?.role === 'moderator') return <Navigate to="/moderator" replace />
  if (user?.role === 'partner') return <Navigate to="/partner" replace />
  return <Navigate to="/citizen" replace />
}

function DashboardHeading({ user, eyebrow, title, description }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest text-[#1b6847]">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-extrabold">{title || `Welcome, ${user?.name || 'Community member'}`}</h1>
        <p className="mt-2 text-gray-500">{description}</p>
      </div>
      <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-bold capitalize text-[#103d2b]">{user?.role || 'citizen'} account</span>
    </div>
  )
}

function MetricCard({ label, value, detail }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-2 text-3xl font-extrabold text-[#103d2b]">{value}</p>
      {detail && <p className="mt-1 text-xs text-gray-400">{detail}</p>}
    </div>
  )
}

function CitizenDashboardPage() {
  const { user } = useAuth()
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    getMyReports()
      .then(data => { if (active) setReports(data.reports || []) })
      .catch(err => { if (active) setError(err.message || 'Could not load your reports.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [reloadKey])

  const activeReports = reports.filter(report => !['resolved', 'rejected'].includes(String(report.status).toLowerCase())).length

  return <><Navbar /><main className="min-h-[70vh] bg-gray-50 px-5 py-12"><div className="mx-auto max-w-7xl">
    <DashboardHeading user={user} eyebrow="Citizen dashboard" description="Your account, community services and submitted reports." />
    <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <MetricCard label="My reports" value={loading ? '—' : reports.length} />
      <MetricCard label="Reports still active" value={loading ? '—' : activeReports} />
      <MetricCard label="Account type" value="Citizen" detail="You can submit and track your own reports." />
    </section>
    {error && <div role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    <section className="mt-10 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-extrabold">My Mtaa Watch reports</h2><p className="mt-1 text-sm text-gray-500">Only reports submitted from your account are shown here.</p></div><div className="flex gap-2"><button onClick={() => setReloadKey(value => value + 1)} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-bold hover:bg-gray-50">Refresh</button><Link to="/workspace/mtaa-watch" className="rounded-lg bg-[#103d2b] px-3 py-2 text-sm font-bold text-white hover:bg-green-900">Submit a report</Link></div></div>
      {loading ? <p className="mt-6 text-sm text-gray-500">Loading your reports...</p> : reports.length === 0 ? <div className="mt-6 rounded-xl bg-gray-50 p-6 text-sm text-gray-600">You have not submitted a report yet. Open Mtaa Watch to report a community challenge.</div> : <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead><tr className="border-b text-xs uppercase tracking-wider text-gray-400"><th className="px-3 py-3">Report</th><th className="px-3 py-3">Location</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Submitted</th></tr></thead><tbody>{reports.map(report => <tr key={report._id} className="border-b border-gray-100"><td className="px-3 py-4"><p className="font-bold text-gray-800">{report.title}</p><p className="mt-1 max-w-sm text-xs text-gray-500">{report.description}</p></td><td className="px-3 py-4 text-gray-600">{report.location}, {report.county}</td><td className="px-3 py-4"><span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-[#1b6847]">{report.status}</span></td><td className="px-3 py-4 text-gray-500">{report.createdAt ? new Date(report.createdAt).toLocaleDateString('en-KE') : '—'}</td></tr>)}</tbody></table></div>}
    </section>
    <section className="mt-10"><h2 className="text-xl font-extrabold">Explore community services</h2><p className="mt-1 text-sm text-gray-500">Choose a service to open its workspace.</p><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{services.map(service => <ServiceCard key={service.slug} service={service} />)}</div></section>
  </div></main><Footer /></>
}

function ReportReviewTable({ reports, onStatusChange, busyReportId, statuses = REPORT_STATUSES }) {
  if (!reports.length) return <div className="mt-6 rounded-xl bg-gray-50 p-6 text-sm text-gray-600">There are no reports in the queue yet.</div>
  return <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm"><thead><tr className="border-b text-xs uppercase tracking-wider text-gray-400"><th className="px-3 py-3">Report details</th><th className="px-3 py-3">Location</th><th className="px-3 py-3">Current status</th><th className="px-3 py-3">Update status</th></tr></thead><tbody>{reports.map(report => <tr key={report._id} className="border-b border-gray-100"><td className="px-3 py-4"><p className="font-bold text-gray-800">{report.title}</p><p className="mt-1 max-w-md text-xs leading-5 text-gray-500">{report.description}</p>{report.submittedBy?.name && <p className="mt-2 text-xs text-gray-400">Submitted by {report.submittedBy.name}</p>}</td><td className="px-3 py-4 text-gray-600">{report.location}, {report.county}</td><td className="px-3 py-4"><span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-[#1b6847]">{report.status}</span></td><td className="px-3 py-4"><select aria-label={`Change status for ${report.title}`} disabled={busyReportId === report._id} value={report.status} onChange={event => onStatusChange(report._id, event.target.value)} className="rounded-lg border border-gray-200 px-2 py-2 text-xs outline-none focus:border-green-700 disabled:opacity-50">{statuses.map(status => <option key={status} value={status}>{status}</option>)}</select></td></tr>)}</tbody></table></div>
}

function ModeratorDashboardPage() {
  const { user } = useAuth()
  const [reports, setReports] = useState([])
  const [statusOptions, setStatusOptions] = useState(REPORT_STATUSES)
  const [serviceSubmissions, setServiceSubmissions] = useState([])
  const [serviceStatusOptions, setServiceStatusOptions] = useState(SERVICE_SUBMISSION_STATUSES)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busyReportId, setBusyReportId] = useState('')
  const [busySubmissionId, setBusySubmissionId] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    Promise.all([getAdminReports(), getAdminServiceSubmissions()])
      .then(([reportData, submissionData]) => {
        if (!active) return
        setReports(reportData.reports || [])
        setStatusOptions(reportData.statuses?.length ? reportData.statuses : REPORT_STATUSES)
        setServiceSubmissions(submissionData.submissions || [])
        setServiceStatusOptions(submissionData.statuses?.length ? submissionData.statuses : SERVICE_SUBMISSION_STATUSES)
      })
      .catch(err => { if (active) setError(err.message || 'Could not load the moderation queue.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [reloadKey])

  async function changeStatus(reportId, status) {
    setError('')
    setNotice('')
    setBusyReportId(reportId)
    try {
      await updateReportStatus(reportId, status)
      setReports(current => current.map(report => report._id === reportId ? { ...report, status } : report))
      setNotice('Report status updated successfully.')
    } catch (err) {
      setError(err.message || 'Could not update the report status.')
    } finally {
      setBusyReportId('')
    }
  }

  async function changeServiceSubmissionStatus(submissionId, status) {
    setError('')
    setNotice('')
    setBusySubmissionId(submissionId)
    try {
      await updateServiceSubmissionStatus(submissionId, status)
      setServiceSubmissions(current => current.map(item => item._id === submissionId ? { ...item, status } : item))
      setNotice('Service request status updated successfully.')
    } catch (err) {
      setError(err.message || 'Could not update the service request status.')
    } finally {
      setBusySubmissionId('')
    }
  }

  const openCount = reports.filter(report => !['resolved', 'rejected'].includes(String(report.status).toLowerCase())).length
  return <><Navbar /><main className="min-h-[70vh] bg-gray-50 px-5 py-12"><div className="mx-auto max-w-7xl">
    <DashboardHeading user={user} eyebrow="Moderation workspace" title="Community report review" description="Review incoming community reports and keep their progress status accurate." />
    <section className="mt-8 grid gap-4 sm:grid-cols-3"><MetricCard label="Reports in queue" value={loading ? '—' : reports.length} /><MetricCard label="Still active" value={loading ? '—' : openCount} /><MetricCard label="Completed or rejected" value={loading ? '—' : reports.length - openCount} /></section>
    {error && <div role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}{notice && <div role="status" className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-800">{notice}</div>}
    <section className="mt-10 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-extrabold">Report moderation queue</h2><p className="mt-1 text-sm text-gray-500">Use the status selector after reviewing the report. Keep decisions factual and respectful.</p></div><button onClick={() => setReloadKey(value => value + 1)} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-bold hover:bg-gray-50">Refresh queue</button></div>{loading ? <p className="mt-6 text-sm text-gray-500">Loading reports...</p> : <ReportReviewTable reports={reports} onStatusChange={changeStatus} busyReportId={busyReportId} statuses={statusOptions} />}</section>
    <section className="mt-10 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"><h2 className="text-xl font-extrabold">Service request review</h2><p className="mt-1 text-sm text-gray-500">Review requests submitted through all service workspaces.</p>{loading ? <p className="mt-6 text-sm text-gray-500">Loading service requests...</p> : <ServiceSubmissionReviewTable submissions={serviceSubmissions} onStatusChange={changeServiceSubmissionStatus} busySubmissionId={busySubmissionId} statuses={serviceStatusOptions} />}</section>
  </div></main><Footer /></>
}

function AdminDashboardPage() {
  const { user } = useAuth()
  const [reports, setReports] = useState([])
  const [users, setUsers] = useState([])
  const [statusOptions, setStatusOptions] = useState(REPORT_STATUSES)
  const [serviceSubmissions, setServiceSubmissions] = useState([])
  const [serviceStatusOptions, setServiceStatusOptions] = useState(SERVICE_SUBMISSION_STATUSES)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busyReportId, setBusyReportId] = useState('')
  const [busySubmissionId, setBusySubmissionId] = useState('')
  const [busyUserId, setBusyUserId] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    Promise.all([getAdminReports(), getAdminUsers(), getAdminServiceSubmissions()])
      .then(([reportData, userData, submissionData]) => {
        if (!active) return
        setReports(reportData.reports || [])
        setStatusOptions(reportData.statuses?.length ? reportData.statuses : REPORT_STATUSES)
        setUsers(userData.users || [])
        setServiceSubmissions(submissionData.submissions || [])
        setServiceStatusOptions(submissionData.statuses?.length ? submissionData.statuses : SERVICE_SUBMISSION_STATUSES)
      })
      .catch(err => { if (active) setError(err.message || 'Could not load administrator information.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [reloadKey])

  async function changeStatus(reportId, status) {
    setError('')
    setNotice('')
    setBusyReportId(reportId)
    try {
      await updateReportStatus(reportId, status)
      setReports(current => current.map(report => report._id === reportId ? { ...report, status } : report))
      setNotice('Report status updated successfully.')
    } catch (err) {
      setError(err.message || 'Could not update the report status.')
    } finally {
      setBusyReportId('')
    }
  }

  async function changeServiceSubmissionStatus(submissionId, status) {
    setError('')
    setNotice('')
    setBusySubmissionId(submissionId)
    try {
      await updateServiceSubmissionStatus(submissionId, status)
      setServiceSubmissions(current => current.map(item => item._id === submissionId ? { ...item, status } : item))
      setNotice('Service request status updated successfully.')
    } catch (err) {
      setError(err.message || 'Could not update the service request status.')
    } finally {
      setBusySubmissionId('')
    }
  }

  async function changeUserRole(person, role) {
    if (person._id === user?._id || person._id === user?.id) {
      setError('You cannot change your own administrator account from this page.')
      return
    }
    setError('')
    setNotice('')
    setBusyUserId(person._id)
    try {
      const data = await updateUserRole(person._id, role)
      const updated = data.user || data
      setUsers(current => current.map(item => item._id === person._id ? { ...item, ...updated, role } : item))
      setNotice(`${person.name}'s role was updated to ${role}.`)
    } catch (err) {
      setError(err.message || 'Could not update this account role.')
    } finally {
      setBusyUserId('')
    }
  }

  const moderatorCount = users.filter(person => person.role === 'moderator').length
  const citizenCount = users.filter(person => person.role === 'citizen').length
  const unresolvedCount = reports.filter(report => !['resolved', 'rejected'].includes(String(report.status).toLowerCase())).length

  return <><Navbar /><main className="min-h-[70vh] bg-gray-50 px-5 py-12"><div className="mx-auto max-w-7xl">
    <DashboardHeading user={user} eyebrow="Administrator workspace" title="Platform administration" description="Monitor community reports and manage citizen and moderator account roles." />
    {error && <div role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}{notice && <div role="status" className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-800">{notice}</div>}
    <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><MetricCard label="Registered accounts" value={loading ? '—' : users.length} /><MetricCard label="Citizens" value={loading ? '—' : citizenCount} /><MetricCard label="Moderators" value={loading ? '—' : moderatorCount} /><MetricCard label="Reports still active" value={loading ? '—' : unresolvedCount} /></section>
    <section className="mt-10 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-extrabold">User and role management</h2><p className="mt-1 text-sm text-gray-500">Assign moderator access to trusted accounts. New registrations remain citizens.</p></div><button onClick={() => { setLoading(true); setError(''); setReloadKey(value => value + 1) }} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-bold hover:bg-gray-50">Refresh data</button></div>
      {loading ? <p className="mt-6 text-sm text-gray-500">Loading user accounts...</p> : users.length === 0 ? <p className="mt-6 rounded-xl bg-gray-50 p-6 text-sm text-gray-600">No accounts are available yet.</p> : <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[740px] text-left text-sm"><thead><tr className="border-b text-xs uppercase tracking-wider text-gray-400"><th className="px-3 py-3">Name</th><th className="px-3 py-3">Email</th><th className="px-3 py-3">Current role</th><th className="px-3 py-3">Change role</th><th className="px-3 py-3">Account</th></tr></thead><tbody>{users.map(person => <tr key={person._id} className="border-b border-gray-100"><td className="px-3 py-4 font-semibold">{person.name}</td><td className="px-3 py-4">{person.email}</td><td className="px-3 py-4 capitalize">{person.role}</td><td className="px-3 py-4">{person.role === 'admin' || person._id === (user?._id || user?.id) ? <span className="text-xs text-gray-400">Protected account</span> : <select aria-label={`Change role for ${person.name}`} disabled={busyUserId === person._id} value={person.role} onChange={event => changeUserRole(person, event.target.value)} className="rounded-lg border border-gray-200 px-2 py-2 text-xs outline-none focus:border-green-700 disabled:opacity-50"><option value="citizen">Citizen</option><option value="moderator">Moderator</option><option value="partner">Partner</option></select>}</td><td className="px-3 py-4"><span className={`rounded-full px-3 py-1 text-xs font-bold ${person.isActive === false ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{person.isActive === false ? 'Inactive' : 'Active'}</span></td></tr>)}</tbody></table></div>}
    </section>
    <section className="mt-10 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"><h2 className="text-xl font-extrabold">Community report oversight</h2><p className="mt-1 text-sm text-gray-500">Administrators can review the report queue and update progress status.</p>{loading ? <p className="mt-6 text-sm text-gray-500">Loading reports...</p> : <ReportReviewTable reports={reports} onStatusChange={changeStatus} busyReportId={busyReportId} statuses={statusOptions} />}</section>
    <section className="mt-10 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"><h2 className="text-xl font-extrabold">Service request oversight</h2><p className="mt-1 text-sm text-gray-500">Review requests submitted through all service workspaces.</p>{loading ? <p className="mt-6 text-sm text-gray-500">Loading service requests...</p> : <ServiceSubmissionReviewTable submissions={serviceSubmissions} onStatusChange={changeServiceSubmissionStatus} busySubmissionId={busySubmissionId} statuses={serviceStatusOptions} />}</section>
    <p className="mt-6 text-xs leading-5 text-gray-400">Role changes are protected by the server. This page is not a substitute for server-side authorization.</p>
  </div></main><Footer /></>
}

function NotFoundPage() {
  return <><Navbar /><main className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center"><h1 className="text-4xl font-extrabold text-[#103d2b]">Page not found</h1><p className="mt-3 text-gray-500">The page you are looking for does not exist.</p><Link to="/" className="mt-6 rounded-xl bg-[#103d2b] px-5 py-3 font-bold text-white">Return home</Link></main><Footer /></>
}

function AppRoutes() {
  return <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/register" element={<AuthPage mode="register" />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
    <Route path="/services/:slug" element={<ServiceDetailsPage />} />
    <Route path="/partners" element={<PartnersPage />} />
    <Route path="/community-impact" element={<CommunityImpactPage Navbar={Navbar} Footer={Footer} />} />
    <Route path="/partner" element={<RoleRoute allowedRoles={['partner']}><PartnerDashboardPage Navbar={Navbar} Footer={Footer} /></RoleRoute>} />
    <Route path="/workspace/:slug" element={<ProtectedRoute><ServiceWorkspacePage /></ProtectedRoute>} />
    <Route path="/dashboard" element={<ProtectedRoute><DashboardRedirect /></ProtectedRoute>} />
    <Route path="/citizen" element={<RoleRoute allowedRoles={['citizen']}><CitizenDashboardPage /></RoleRoute>} />
    <Route path="/moderator" element={<RoleRoute allowedRoles={['moderator', 'admin']}><ModeratorDashboardPage /></RoleRoute>} />
    <Route path="/admin" element={<RoleRoute allowedRoles={['admin']}><AdminDashboardPage /></RoleRoute>} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
}

export default function App() {
  return <BrowserRouter><AuthProvider><AppRoutes /></AuthProvider></BrowserRouter>
}
