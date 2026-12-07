import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import { GoogleGenAI } from '@google/genai'
import { hasGeminiApiKey, isInvalidGeminiKey, isStringArray, materialAnalysisSchema, readText, withGeminiApiKey } from './api/ai/material-schema.js'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', geminiConfigured: hasGeminiApiKey() })
})

app.get('/api/research/papers', async (req, res) => {
  const query = String(req.query.q || '').trim()
  const perPage = Math.min(25, Math.max(1, Number(req.query.perPage || 6)))
  if (!query) return res.status(400).json({ error: 'A search query is required.' })

  try {
    const url = new URL('https://api.openalex.org/works')
    url.searchParams.set('search', query)
    url.searchParams.set('per-page', String(perPage))
    url.searchParams.set('mailto', process.env.OPENALEX_EMAIL || 'nanowaste@example.org')
    const response = await fetch(url)
    if (!response.ok) throw new Error(`OpenAlex returned ${response.status}`)
    const data = await response.json()
    const results = (data.results || []).map((work) => ({
      title: work.title || 'Untitled',
      authors: (work.authorships || []).slice(0, 3).map((item) => item.author?.display_name).filter(Boolean).join(', ') || 'Author metadata unavailable',
      year: work.publication_year || null,
      journal: work.primary_location?.source?.display_name || 'Journal unavailable',
      doi: work.doi ? work.doi.replace('https://doi.org/', '') : '',
      url: work.doi || work.primary_location?.landing_page_url || work.id,
    }))
    return res.json({ results })
  } catch (error) {
    console.error('OpenAlex search failed:', error)
    return res.status(502).json({ error: 'OpenAlex is currently unavailable. Try again later.' })
  }
})

app.post('/api/ai/gaps', async (req, res) => {
  if (!hasGeminiApiKey()) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' })
  }
  const material = readText(req.body, 'material', 300) || 'Unknown material'
  const question = readText(req.body, 'question', 1000)
  try {
    const interaction = await withGeminiApiKey(apiKey => {
      const ai = new GoogleGenAI({ apiKey })
      return ai.interactions.create({
        model: process.env.GEMINI_MODEL || 'gemini-4-neon',
        input: `Act as a cautious materials research assistant. Material: ${material}. Question: ${question || 'Describe research gaps and next investigations.'} Separate established findings from hypotheses. Do not invent citations or measured results. Give concise unresolved challenges, properties to measure, responsible experiments, and student research questions.`,
      })
    })
    return res.json({ analysis: interaction.output_text })
  } catch (error) {
    if (isInvalidGeminiKey(error)) {
      return res.status(503).json({ error: 'The configured Gemini API key was rejected. Replace GEMINI_API_KEY in your server environment with a valid Google AI Studio API key.' })
    }
    console.error('Gemini gap analysis failed:', error?.status || error?.statusCode || 'unknown status')
    return res.status(502).json({ error: 'The research-gap service could not complete the request.' })
  }
})

app.post('/api/ai/analyze', async (req, res) => {
  if (!hasGeminiApiKey()) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured',
      instruction: 'Add GEMINI_API_KEY to .env, then restart the server.',
    })
  }

  const wasteMaterial = readText(req.body, 'wasteMaterial', 300)
  const composition = readText(req.body, 'composition', 1000)
  const purity = readText(req.body, 'purity', 200)
  const technology = readText(req.body, 'technology', 300)
  const application = readText(req.body, 'application', 300)
  if (!wasteMaterial || !composition || !technology) {
    return res.status(400).json({ error: 'Waste material, composition and target technology are required.' })
  }

  try {
    const interaction = await withGeminiApiKey(apiKey => {
      const ai = new GoogleGenAI({ apiKey })
      return ai.interactions.create({
        model: process.env.GEMINI_MODEL || 'gemini-4-neon',
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: materialAnalysisSchema,
        },
        input: `Act as a cautious materials scientist. Analyze this proposed pathway. Never invent measured values or citations. Separate established evidence, hypotheses and unknown data. Waste: ${wasteMaterial}. Composition: ${composition}. Purity: ${purity || 'Unknown'}. Target technology: ${technology}. Application: ${application || 'General solar use'}. Provide references only when verifiable; otherwise return an empty references list. Explicitly identify missing data.`,
      })
    })
    const analysis = JSON.parse(interaction.output_text)
    const arrays = ['potentialApplications', 'compatibilityReasons', 'importantProperties', 'processing', 'modifications', 'limitations', 'environmentalConcerns', 'researchReferences', 'experiments', 'missingData']
    if (arrays.some(field => !isStringArray(analysis[field])) || typeof analysis.confidence !== 'string' || typeof analysis.evidenceLevel !== 'string') {
      throw new Error('Gemini returned an invalid material-analysis response shape')
    }
    return res.json(analysis)
  } catch (error) {
    if (isInvalidGeminiKey(error)) {
      return res.status(503).json({ error: 'The configured Gemini API key was rejected. Replace GEMINI_API_KEY in your server environment with a valid Google AI Studio API key.' })
    }
    console.error('Gemini analysis failed:', error?.status || error?.statusCode || 'unknown status')
    return res.status(502).json({ error: 'The AI analysis service could not complete the request.' })
  }
})

const port = Number(process.env.PORT || 8787)
app.listen(port, () => console.log(`NanoWaste API listening on port ${port}`))
