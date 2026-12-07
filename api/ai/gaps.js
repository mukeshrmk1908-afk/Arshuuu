import { GoogleGenerativeAI } from '@google/generative-ai'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the deployment.' })
  }
  const { material = 'Unknown material', question = '' } = req.body ?? {}
  try {
    const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    const model = ai.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-1.5-flash' })
    const prompt = `Act as a cautious materials research assistant. Material: ${String(material).slice(0, 300)}. Question: ${String(question).slice(0, 1000)}. Separate established findings from hypotheses. Do not invent citations or measured results. Give concise unresolved challenges, properties to measure, responsible experiments, and student research questions.`
    const result = await model.generateContent(prompt)
    return res.status(200).json({ analysis: result.response.text() })
  } catch (error) {
    console.error('Gemini gap analysis failed:', error)
    return res.status(502).json({ error: 'The research-gap service could not complete the request.' })
  }
}
