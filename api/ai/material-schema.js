export const materialAnalysisSchema = {
  type: 'object',
  properties: {
    potentialApplications: { type: 'array', items: { type: 'string' } },
    compatibilityReasons: { type: 'array', items: { type: 'string' } },
    importantProperties: { type: 'array', items: { type: 'string' } },
    processing: { type: 'array', items: { type: 'string' } },
    modifications: { type: 'array', items: { type: 'string' } },
    limitations: { type: 'array', items: { type: 'string' } },
    environmentalConcerns: { type: 'array', items: { type: 'string' } },
    researchReferences: { type: 'array', items: { type: 'string' } },
    experiments: { type: 'array', items: { type: 'string' } },
    confidence: { type: 'string' },
    evidenceLevel: { type: 'string' },
    missingData: { type: 'array', items: { type: 'string' } },
  },
  required: [
    'potentialApplications',
    'compatibilityReasons',
    'importantProperties',
    'processing',
    'modifications',
    'limitations',
    'environmentalConcerns',
    'researchReferences',
    'experiments',
    'confidence',
    'evidenceLevel',
    'missingData',
  ],
}

export function isStringArray(value) {
  return Array.isArray(value) && value.every(item => typeof item === 'string')
}

export function readText(body, field, maxLength) {
  const value = body?.[field]
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

export function isInvalidGeminiKey(error) {
  const details = `${error?.message || ''} ${error?.body || ''}`
  return details.includes('API_KEY_INVALID')
}

export function hasGeminiApiKey() {
  return Boolean(process.env.GEMINI_API_KEY || process.env.Arshuu_Key)
}

export async function withGeminiApiKey(request) {
  const keys = [process.env.GEMINI_API_KEY, process.env.Arshuu_Key].filter(Boolean)
  let lastError
  for (const key of keys) {
    try {
      return await request(key)
    } catch (error) {
      if (!isInvalidGeminiKey(error)) throw error
      lastError = error
    }
  }
  throw lastError || new Error('No Gemini API key is configured')
}
