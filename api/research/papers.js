export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const query = String(req.query.q || '').trim()
  const perPage = Math.min(25, Math.max(1, Number(req.query.perPage || 6)))
  if (!query) return res.status(400).json({ error: 'A search query is required.' })

  try {
    const url = new URL('https://api.openalex.org/works')
    url.searchParams.set('search', query)
    url.searchParams.set('per-page', String(perPage))
    url.searchParams.set('mailto', process.env.OPENALEX_EMAIL || 'nanowaste@example.org')
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'NanoWaste-to-Solar/1.0 (https://nanowaste-to-solar.vercel.app)',
      },
    })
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
    return res.status(200).json({ results })
  } catch (error) {
    console.error('OpenAlex search failed:', error)
    return res.status(502).json({ error: 'OpenAlex is currently unavailable. Try again later.' })
  }
}
