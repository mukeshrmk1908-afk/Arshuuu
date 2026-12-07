import { GoogleGenAI } from '@google/genai'
import { hasGeminiApiKey, isInvalidGeminiKey, readText, withGeminiApiKey } from './material-schema.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  if (!hasGeminiApiKey()) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the deployment.' })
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
    return res.status(200).json({ analysis: interaction.output_text })
  } catch (error) {
    if (isInvalidGeminiKey(error)) {
      return res.status(503).json({ error: 'The configured Gemini API key was rejected. Replace GEMINI_API_KEY in Vercel with a valid Google AI Studio API key.' })
    }
    console.error('Gemini gap analysis failed:', error?.status || error?.statusCode || 'unknown status')
    return res.status(502).json({ error: 'The research-gap service could not complete the request.' })
  }
}
