import express from 'express'

const router = express.Router()

const CACHE_TTL_MS = 5 * 60 * 1000
let resourceCache = null
let opportunityCache = null

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json'
    },
    signal: AbortSignal.timeout(8000)
  })

  if (!response.ok) {
    const error = new Error(`Live data source returned ${response.status}.`)
    error.status = 502
    throw error
  }

  return response.json()
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: {
      Accept: 'text/html'
    },
    signal: AbortSignal.timeout(8000)
  })

  if (!response.ok) {
    const error = new Error(`Live data source returned ${response.status}.`)
    error.status = 502
    throw error
  }

  return response.text()
}

function getLatestWorldBankValue(payload) {
  const record = payload?.[1]?.[0]
  if (!record || record.value === null || record.value === undefined) {
    const error = new Error('The World Bank returned no population value.')
    error.status = 502
    throw error
  }

  return {
    value: record.value,
    date: record.date,
    indicator: record.indicator?.value || 'Population'
  }
}

router.get('/resources', async (req, res, next) => {
  try {
    if (resourceCache && Date.now() - resourceCache.fetchedAt < CACHE_TTL_MS) {
      return res.json(resourceCache.payload)
    }

    const [populationPayload, weatherPayload] = await Promise.all([
      fetchJson('https://api.worldbank.org/v2/country/KEN/indicator/SP.POP.TOTL?format=json&per_page=1'),
      fetchJson('https://api.open-meteo.com/v1/forecast?latitude=-1.286389&longitude=36.817223&current=temperature_2m,relative_humidity_2m&timezone=Africa%2FNairobi')
    ])

    const population = getLatestWorldBankValue(populationPayload)
    const currentWeather = weatherPayload?.current

    if (!currentWeather?.temperature_2m || !currentWeather?.relative_humidity_2m) {
      const error = new Error('Open-Meteo returned no current Nairobi weather.')
      error.status = 502
      throw error
    }

    const payload = {
      success: true,
      fetchedAt: new Date().toISOString(),
      population: {
        ...population,
        source: 'World Bank',
        sourceUrl: 'https://api.worldbank.org/v2/country/KEN/indicator/SP.POP.TOTL'
      },
      weather: {
        location: 'Nairobi',
        time: currentWeather.time,
        temperatureC: currentWeather.temperature_2m,
        relativeHumidityPercent: currentWeather.relative_humidity_2m,
        source: 'Open-Meteo',
        sourceUrl: 'https://open-meteo.com/'
      }
    }

    resourceCache = {
      fetchedAt: Date.now(),
      payload
    }

    return res.json(payload)
  } catch (error) {
    next(error)
  }
})

router.get('/opportunities', async (req, res, next) => {
  try {
    if (opportunityCache && Date.now() - opportunityCache.fetchedAt < CACHE_TTL_MS) {
      return res.json(opportunityCache.payload)
    }

    const sourceUrl = 'https://www.publicservice.go.ke/jobs/?cp_65=3'
    const html = await fetchText(sourceUrl)
    const linkPattern = /<a\s[^>]*href=["']([^"']*\/download\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi
    const opportunities = []
    const seenUrls = new Set()

    for (const match of html.matchAll(linkPattern)) {
      const title = match[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      if (!title || seenUrls.has(match[1])) continue

      const url = match[1].startsWith('http')
        ? match[1]
        : `https://www.publicservice.go.ke${match[1]}`

      seenUrls.add(match[1])
      opportunities.push({
        title,
        url,
        source: 'Public Service Commission'
      })
    }

    if (!opportunities.length) {
      const error = new Error('The Public Service Commission returned no current adverts.')
      error.status = 502
      throw error
    }

    const payload = {
      success: true,
      fetchedAt: new Date().toISOString(),
      sourceUrl,
      opportunities: opportunities.slice(0, 12)
    }

    opportunityCache = {
      fetchedAt: Date.now(),
      payload
    }

    return res.json(payload)
  } catch (error) {
    next(error)
  }
})

export default router
