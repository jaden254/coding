import 'dotenv/config'
import dns from 'node:dns'
import mongoose from 'mongoose'
import Partner from './models/Partner.js'

const partners = [
  {
    slug: 'ecitizen',
    name: 'eCitizen',
    category: 'services',
    description: 'A single point of access for Kenyan government services across ministries, counties, departments and agencies.',
    websiteUrl: 'https://accounts.ecitizen.go.ke/en',
    sourceName: 'Government of Kenya',
    lastVerifiedAt: new Date('2026-12-10'),
    featured: true
  },
  {
    slug: 'public-service-commission',
    name: 'Public Service Commission',
    category: 'opportunities',
    description: 'Official public-service job information and application portal for Kenya’s constitutional Public Service Commission.',
    websiteUrl: 'https://www.publicservice.go.ke/jobs/',
    sourceName: 'Public Service Commission',
    lastVerifiedAt: new Date('2026-12-10'),
    featured: true
  },
  {
    slug: 'helb',
    name: 'Higher Education Loans Board',
    category: 'opportunities',
    description: 'Official student financing, loan, scholarship and partner-fund information for eligible Kenyan learners.',
    websiteUrl: 'https://www.helb.co.ke/',
    sourceName: 'Higher Education Loans Board',
    lastVerifiedAt: new Date('2026-12-10'),
    featured: true
  },
  {
    slug: 'ministry-of-education',
    name: 'Ministry of Education',
    category: 'opportunities',
    description: 'Official education policy, programmes, TVET, higher education and basic education updates.',
    websiteUrl: 'https://education.go.ke/',
    sourceName: 'Ministry of Education',
    lastVerifiedAt: new Date('2026-12-10'),
    featured: false
  },
  {
    slug: 'kenya-red-cross',
    name: 'Kenya Red Cross Society',
    category: 'community',
    description: 'Volunteer, membership, event and humanitarian-response opportunities across Kenya.',
    websiteUrl: 'https://redcross.or.ke/',
    sourceName: 'Kenya Red Cross Society',
    lastVerifiedAt: new Date('2026-12-10'),
    featured: true
  },
  {
    slug: 'nema',
    name: 'National Environment Management Authority',
    category: 'community',
    description: 'Environmental incident reporting, licensing, permits, inspections and conservation programmes.',
    websiteUrl: 'https://nema.go.ke/',
    sourceName: 'National Environment Management Authority',
    lastVerifiedAt: new Date('2026-12-10'),
    featured: true
  },
  {
    slug: 'knbs',
    name: 'Kenya National Bureau of Statistics',
    category: 'resources',
    description: 'Official Kenyan population, economic, inflation, poverty and statistical publications.',
    websiteUrl: 'https://www.knbs.or.ke/',
    sourceName: 'Kenya National Bureau of Statistics',
    lastVerifiedAt: new Date('2026-12-10'),
    featured: true
  },
  {
    slug: 'ministry-of-health',
    name: 'Ministry of Health',
    category: 'resources',
    description: 'Official public-health updates, programmes and links to Kenya health information systems.',
    websiteUrl: 'https://health.go.ke/',
    sourceName: 'Ministry of Health',
    lastVerifiedAt: new Date('2026-12-10'),
    featured: true
  },
  {
    slug: 'kenya-forest-service',
    name: 'Kenya Forest Service',
    category: 'resources',
    description: 'Official forest conservation, management, restoration and sustainable forest-resource information.',
    websiteUrl: 'https://www.kenyaforestservice.org/',
    sourceName: 'Kenya Forest Service',
    lastVerifiedAt: new Date('2026-12-10'),
    featured: false
  }
]

async function seedPartners() {
  const mongoURI = process.env.MONGODB_URI || process.env.MONGO_URI

  if (!mongoURI) {
    throw new Error('MONGODB_URI is required.')
  }

  const dnsServers = process.env.DNS_SERVERS
    ? process.env.DNS_SERVERS.split(',').map(server => server.trim()).filter(Boolean)
    : ['1.1.1.1', '8.8.8.8']

  if (dnsServers.length) {
    dns.setServers(dnsServers)
  }

  await mongoose.connect(mongoURI)

  for (const partner of partners) {
    await Partner.findOneAndUpdate(
      { slug: partner.slug },
      { $set: partner },
      { upsert: true, runValidators: true }
    )
  }

  console.log(`Seeded ${partners.length} verified partners.`)
  await mongoose.disconnect()
}

seedPartners().catch(async error => {
  console.error('Partner seed failed:', error.message)
  await mongoose.disconnect()
  process.exit(1)
})
