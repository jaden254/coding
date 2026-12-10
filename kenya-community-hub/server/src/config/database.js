

import mongoose from 'mongoose'
import dns from 'node:dns'

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || process.env.MONGO_URI
    const dnsServers = process.env.DNS_SERVERS
      ? process.env.DNS_SERVERS.split(',').map(server => server.trim()).filter(Boolean)
      : ['1.1.1.1', '8.8.8.8']

    if (!mongoURI) {
      throw new Error('MONGODB_URI is missing.')
    }

    if (process.env.NODE_ENV !== 'production' && dnsServers?.length) {
      dns.setServers(dnsServers)
    }

    await mongoose.connect(mongoURI)

    console.log('MongoDB connected successfully!')
  } catch (error) {
    console.error('MongoDB connection failed:', error.message)
    throw error
  }
}

export default connectDB

