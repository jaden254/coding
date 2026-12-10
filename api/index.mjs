import app, { validateEnvironment } from '../kenya-community-hub/server/src/server.js'
import connectDB from '../kenya-community-hub/server/src/config/database.js'

let connectionPromise

export default async function handler(req, res) {
  validateEnvironment()

  if (!connectionPromise) {
    connectionPromise = connectDB()
  }

  await connectionPromise
  return app(req, res)
}
