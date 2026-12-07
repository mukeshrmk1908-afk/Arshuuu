import { GoogleGenAI } from '@google/genai'
import { hasGeminiApiKey, isInvalidGeminiKey, isStringArray, materialAnalysisSchema, readText, withGeminiApiKey } from './material-schema.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  if (!hasGeminiApiKey()) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured', instruction: 'Add GEMINI_API_KEY in Vercel project environment variables.' })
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
    return res.status(200).json(analysis)
  } catch (error) {
    if (isInvalidGeminiKey(error)) {
      return res.status(503).json({ error: 'The configured Gemini API key was rejected. Replace GEMINI_API_KEY in Vercel with a valid Google AI Studio API key.' })
    }
    console.error('Gemini analysis failed:', error?.status || error?.statusCode || 'unknown status')
    return res.status(502).json({ error: 'The AI analysis service could not complete the request.' })
  }
}
