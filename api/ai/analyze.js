import { GoogleGenerativeAI } from '@google/generative-ai'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured', instruction: 'Add GEMINI_API_KEY in Vercel project environment variables.' })
  }

  const { wasteMaterial, composition, purity, technology, application } = req.body ?? {}
  if (!wasteMaterial || !composition || !technology) {
    return res.status(400).json({ error: 'Waste material, composition and target technology are required.' })
  }

  try {
    const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    const model = ai.getGenerativeModel({
      model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
      generationConfig: { responseMimeType: 'application/json' },
    })
    const prompt = `Act as a cautious materials scientist. Analyze this proposed pathway. Never invent measured values or citations. Separate established evidence, hypotheses and unknown data. Waste: ${wasteMaterial}. Composition: ${composition}. Purity: ${purity || 'Unknown'}. Target technology: ${technology}. Application: ${application || 'General solar use'}. Return JSON with: potentialApplications, compatibilityReasons, importantProperties, processing, modifications, limitations, environmentalConcerns, researchReferences, experiments, confidence, evidenceLevel, missingData.`
    const result = await model.generateContent(prompt)
    return res.status(200).json(JSON.parse(result.response.text()))
  } catch (error) {
    console.error('Gemini analysis failed:', error)
    return res.status(502).json({ error: 'The AI analysis service could not complete the request.' })
  }
}
