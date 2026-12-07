import { useMemo, useRef, useState } from 'react'
import { BrowserRouter, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight, Atom, BarChart3, BookOpen, CircleGauge,
  Database, Download, FlaskConical, Leaf, Menu, Microscope, Search,
  ShieldCheck, Sparkles, Sun, Upload, User, X, Zap,
} from 'lucide-react'
import {
  Radar, RadarChart, PolarAngleAxis,
  PolarGrid, PolarRadiusAxis, ResponsiveContainer,
} from 'recharts'
import './App.css'

type Material = {
  id: string; name: string; formula: string; source: string; category: string
  suitability: number; circularity: number; color: string; accent: string
  description: string; application: string
}

const materials: Material[] = [
  { id: 'MW-001', name: 'Recovered Silicon', formula: 'Si', source: 'PV panel waste', category: 'Semiconductor', suitability: 92, circularity: 88, color: '#48d9e8', accent: '#13c998', description: 'Purified silicon feedstock from end-of-life photovoltaic modules. Requires removal of metallization and verification of crystalline structure.', application: 'Photovoltaic absorbers' },
  { id: 'MW-002', name: 'Battery Graphite', formula: 'C', source: 'Lithium-ion batteries', category: 'Carbon', suitability: 84, circularity: 91, color: '#91a4b5', accent: '#13c998', description: 'Recovered graphite with potential for conductive coatings and counter electrodes after purification and reprocessing.', application: 'Conductive components' },
  { id: 'MW-003', name: 'Plastic-Derived Carbon', formula: 'C', source: 'Plastic waste', category: 'Nanocarbon', suitability: 76, circularity: 94, color: '#b4c6d4', accent: '#48d9e8', description: 'Carbon-rich nanomaterial candidate derived from controlled feedstock conversion. Its morphology and purity require detailed characterization.', application: 'Catalytic supports' },
  { id: 'MW-004', name: 'Recovered Copper', formula: 'Cu', source: 'Electronic waste', category: 'Metal', suitability: 81, circularity: 89, color: '#d69b67', accent: '#f1b06a', description: 'Recovered conductive copper suitable for contacts and interconnect research after contamination control.', application: 'Solar contacts' },
  { id: 'MW-005', name: 'Iron Oxide', formula: 'Fe₂O₃', source: 'Industrial waste', category: 'Metal oxide', suitability: 68, circularity: 82, color: '#c07968', accent: '#e29b80', description: 'Iron oxide recovered from industrial streams can support catalytic or protective layers, not necessarily an efficient absorber.', application: 'Photocatalysis' },
  { id: 'MW-006', name: 'Recovered Tin', formula: 'Sn', source: 'Electronic waste', category: 'Metal', suitability: 72, circularity: 86, color: '#adb8c2', accent: '#48d9e8', description: 'Tin-bearing waste streams may provide precursors for thin-film research, subject to oxidation and toxicity controls.', application: 'Thin-film precursors' },
]

const navItems = [
  ['/', 'Discover'], ['/lab', 'NanoLab'], ['/matcher', 'AI Matcher'],
  ['/suitability', 'Suitability'], ['/simulator', 'Simulator'], ['/passport', 'Passports'],
]

function Logo() {
  return (
    <NavLink to="/" className="brand" aria-label="NanoWaste to Solar home">
      <div className="brand-mark"><Atom size={21} /></div>
      <div><b>NANOWASTE</b><span>TO SOLAR</span></div>
    </NavLink>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const results = search.trim()
    ? materials.filter(m => `${m.name} ${m.formula} ${m.source} ${m.category}`.toLowerCase().includes(search.toLowerCase()))
    : []
  return (
    <>
    <header className="header">
      <Logo />
      <nav className={open ? 'nav open' : 'nav'}>
        {navItems.map(([to, label]) => (
          <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => isActive ? 'active' : ''}>{label}</NavLink>
        ))}
        <NavLink to="/research" onClick={() => setOpen(false)} className={({ isActive }) => isActive ? 'active' : ''}>Research</NavLink>
        <NavLink to="/alternatives" onClick={() => setOpen(false)} className={({ isActive }) => isActive ? 'active' : ''}>Compare</NavLink>
        <NavLink to="/impact" onClick={() => setOpen(false)} className={({ isActive }) => isActive ? 'active' : ''}>Impact</NavLink>
      </nav>
      <div className="header-actions">
        <button className="icon-btn" aria-label="Search" onClick={() => setSearchOpen(true)}><Search size={18} /></button>
        <NavLink to="/dashboard" className="profile-btn"><User size={16} /> <span>Profile</span></NavLink>
        <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
      </div>
    </header>
    {searchOpen && <div className="search-overlay" role="dialog" aria-modal="true">
      <div className="search-dialog">
        <div className="search-dialog-head"><label className="search-box"><Search size={17} /><input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Search materials, formulas or waste sources" /></label><button className="icon-btn" onClick={() => setSearchOpen(false)} aria-label="Close search"><X /></button></div>
        <div className="search-results">
          {search.trim() && results.length === 0 && <p>No matching educational records.</p>}
          {results.map(m => <button key={m.id} onClick={() => { setSearchOpen(false); navigate(`/lab/${m.id}`) }}><div><b>{m.name}</b><small>{m.formula} · {m.source}</small></div><ArrowRight size={15} /></button>)}
        </div>
      </div>
    </div>}
    </>
  )
}

function NanoVisual() {
  return (
    <div className="nano-stage" aria-label="Animated nanomaterial and solar panel visualization">
      <div className="orbital orbital-one"><i /><i /><i /></div>
      <div className="orbital orbital-two"><i /><i /><i /></div>
      <div className="nano-core">
        <div className="core-ring" />
        <div className="core-node" />
      </div>
      <div className="solar-panel">
        {Array.from({ length: 24 }).map((_, i) => <span key={i} />)}
      </div>
      <div className="energy-flow"><span /><span /><span /></div>
      <div className="stage-label"><Zap size={12} /> ENERGY POTENTIAL</div>
    </div>
  )
}

function Home() {
  const navigate = useNavigate()
  return (
    <main>
      <section className="hero">
        <div className="hero-grid" />
        <motion.div className="hero-copy" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
          <div className="eyebrow"><span /> CIRCULAR MATERIAL INTELLIGENCE</div>
          <h1>TURN WASTE INTO THE NEXT GENERATION OF <em>SOLAR INNOVATION.</em></h1>
          <p>Discover, analyze and simulate the transformation of discarded materials into tomorrow's solar technologies.</p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={() => navigate('/lab')}>Explore Material Lab <ArrowRight size={17} /></button>
            <button className="secondary-btn" onClick={() => navigate('/research')}>Discover the Science</button>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .15 }}>
          <NanoVisual />
        </motion.div>
      </section>

      <section className="stats-strip">
        <div><strong>06</strong><span>Sample materials</span></div>
        <div><strong>2.4k</strong><span>kg diversion modeled</span></div>
        <div><strong>18</strong><span>Research pathways</span></div>
        <div><strong>11</strong><span>Discovery tools</span></div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div><div className="eyebrow"><span /> FEATURED DISCOVERIES</div><h2>Recovered material candidates</h2></div>
          <button className="text-btn" onClick={() => navigate('/lab')}>View NanoLab <ArrowRight size={15} /></button>
        </div>
        <div className="material-grid">
          {materials.slice(0, 4).map((m) => (
            <motion.article className="material-card" key={m.id} whileHover={{ y: -5 }} role="button" tabIndex={0} onClick={() => navigate(`/lab/${m.id}`)} onKeyDown={event => { if (event.key === 'Enter') navigate(`/lab/${m.id}`) }}>
              <div className="atom-art" style={{ '--m': m.color } as React.CSSProperties}>
                <div className="atom-orbit one" /><div className="atom-orbit two" /><div className="atom-center">{m.formula}</div>
              </div>
              <div className="card-body">
                <div className="card-meta"><span>{m.id}</span><b>{m.suitability}%</b></div>
                <h3>{m.name}</h3>
                <p>{m.source} · {m.category}</p>
                <div className="progress"><i style={{ width: `${m.suitability}%` }} /></div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="section process-section">
        <div className="section-heading">
          <div><div className="eyebrow"><span /> DISCOVERY WORKFLOW</div><h2>One material. Many possibilities.</h2></div>
        </div>
        <div className="process-grid">
          {[
            [Database, '01', 'Identify waste', 'Catalog origin, composition and available quantity.'],
            [FlaskConical, '02', 'Recover', 'Separate and purify the target fraction.'],
            [Microscope, '03', 'Characterize', 'Measure structure, optical and electrical properties.'],
            [Sun, '04', 'Integrate', 'Screen responsible routes into solar technologies.'],
          ].map(([Icon, num, title, desc]) => {
            const I = Icon as typeof Database
            return <article key={String(num)}><div className="process-icon"><I size={22} /></div><span>{String(num)}</span><h3>{String(title)}</h3><p>{String(desc)}</p></article>
          })}
        </div>
      </section>
    </main>
  )
}

function Lab() {
  const [query, setQuery] = useState('')
  const [source, setSource] = useState('All sources')
  const [sort, setSort] = useState('Suitability')
  const [categories, setCategories] = useState<string[]>([])
  const navigate = useNavigate()
  const filtered = useMemo(() => {
    let items = materials.filter(m =>
      (m.name + m.formula + m.source).toLowerCase().includes(query.toLowerCase()) &&
      (source === 'All sources' || m.source === source) &&
      (categories.length === 0 || categories.includes(m.category)))
    if (sort === 'Circularity') items = [...items].sort((a, b) => b.circularity - a.circularity)
    else items = [...items].sort((a, b) => b.suitability - a.suitability)
    return items
  }, [query, source, sort, categories])
  return (
    <main className="page-shell">
      <PageTitle eyebrow="MATERIAL DISCOVERY ENGINE" title="NanoLab" subtitle="Explore waste-derived material candidates and their potential solar roles." />
      <div className="toolbar">
        <label className="search-box"><Search size={17} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search material, formula or waste source" /></label>
        <select value={source} onChange={e => setSource(e.target.value)}><option>All sources</option>{Array.from(new Set(materials.map(m => m.source))).map(s => <option key={s}>{s}</option>)}</select>
        <select value={sort} onChange={e => setSort(e.target.value)}><option>Suitability</option><option>Circularity</option></select>
      </div>
      <div className="lab-layout">
        <aside className="filter-panel"><h3>Filters</h3>{['Semiconductor', 'Carbon', 'Nanocarbon', 'Metal oxide', 'Metal'].map(c => <label key={c}><input type="checkbox" checked={categories.includes(c)} onChange={e => setCategories(prev => e.target.checked ? [...prev, c] : prev.filter(v => v !== c))} /> {c}</label>)}</aside>
        <div className="lab-grid">
          {filtered.map(m => (
            <article className="lab-card" key={m.id}>
              <div className="lab-card-top"><span>{m.id}</span><div className="mini-atom" style={{ '--m': m.color } as React.CSSProperties}>{m.formula}</div></div>
              <h3>{m.name}</h3><p>{m.description}</p>
              <div className="metric-row"><span>Suitability <b>{m.suitability}</b></span><span>Circularity <b>{m.circularity}</b></span></div>
              <button onClick={() => navigate(`/lab/${m.id}`)}>Open profile <ArrowRight size={14} /></button>
            </article>
          ))}
        </div>
      </div>
    </main>
  )
}

function PageTitle({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return <div className="page-title"><div className="eyebrow"><span /> {eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>
}

function MaterialProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const material = materials.find(m => m.id === id) || materials[0]
  const [isSaved, setIsSaved] = useState(() => {
    const saved = JSON.parse(localStorage.getItem('nanowaste-saved') || '[]') as string[]
    return saved.includes(material.id)
  })
  const save = () => {
    const saved = JSON.parse(localStorage.getItem('nanowaste-saved') || '[]') as string[]
    const next = saved.includes(material.id) ? saved.filter(v => v !== material.id) : [...saved, material.id]
    localStorage.setItem('nanowaste-saved', JSON.stringify(next))
    setIsSaved(next.includes(material.id))
  }
  return (
    <main className="page-shell">
      <button className="text-btn" onClick={() => navigate('/lab')}><ArrowRight size={15} style={{ transform: 'rotate(180deg)' }} /> Back to NanoLab</button>
      <div className="profile-layout">
        <aside className="panel profile-summary">
          <div className="passport-atom" style={{ '--m': material.color } as React.CSSProperties}><b>{material.formula}</b></div>
          <span>{material.id}</span><h1>{material.name}</h1><p>{material.source}</p>
          <button className="primary-btn full" onClick={save}>{isSaved ? 'Saved locally' : 'Save material'}</button>
        </aside>
        <section className="panel profile-details">
          <h2>Scientific overview</h2><p>{material.description}</p>
          <div className="data-grid">
            {[['Formula', material.formula], ['Category', material.category], ['Waste origin', material.source], ['Potential role', material.application], ['Purity', 'Not provided'], ['Data confidence', 'Educational sample']].map(([a,b]) => <div key={a}><span>{a}</span><b>{b}</b></div>)}
          </div>
          <h2>Processing considerations</h2>
          <p>Recovery should begin with source characterization and separation, followed by purification and characterization of composition, morphology, optical behavior and contamination. Suitability for a solar device remains hypothetical until measured and independently reviewed.</p>
          <h2>Safety and evidence</h2>
          <p>Assess dust, corrosive process chemicals, heavy-metal contamination and end-of-life handling before work begins. This profile contains no measured properties or validated publication claims.</p>
        </section>
      </div>
    </main>
  )
}

function Matcher() {
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [waste, setWaste] = useState('End-of-life photovoltaic silicon')
  const [composition, setComposition] = useState('Si / trace Ag / Al')
  const [purity, setPurity] = useState('Unknown — require analysis')
  const [technology, setTechnology] = useState('Crystalline silicon photovoltaic')
  const [analysis, setAnalysis] = useState<Record<string, unknown> | null>(null)
  const run = async () => {
    setLoading(true); setDone(false); setError('')
    try {
      const response = await fetch('/api/ai/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ wasteMaterial: waste, composition, purity, technology }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Analysis unavailable')
      setAnalysis(data)
      setDone(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis unavailable')
    } finally {
      setLoading(false)
    }
  }
  return (
    <main className="page-shell">
      <PageTitle eyebrow="GEMINI-POWERED ANALYSIS" title="AI Material Matcher" subtitle="Screen candidate pathways without substituting AI hypotheses for measured evidence." />
      <div className="split-layout">
        <section className="panel form-panel">
          <h2>Discovery input</h2>
          <label>Waste material<select value={waste} onChange={e => setWaste(e.target.value)}><option>End-of-life photovoltaic silicon</option><option>Spent lithium-ion battery graphite</option><option>Post-consumer plastic</option></select></label>
          <label>Chemical composition<input value={composition} onChange={e => setComposition(e.target.value)} /></label>
          <label>Available purity<select value={purity} onChange={e => setPurity(e.target.value)}><option>Unknown — require analysis</option><option>90–95%</option><option>Above 98%</option></select></label>
          <label>Desired solar technology<select value={technology} onChange={e => setTechnology(e.target.value)}><option>Crystalline silicon photovoltaic</option><option>Perovskite support layer</option><option>Photocatalytic hydrogen</option></select></label>
          <button className="primary-btn full" onClick={run} disabled={loading}>{loading ? 'Analyzing candidate...' : 'Run scientific analysis'} <Sparkles size={16} /></button>
        </section>
        <section className="panel result-panel">
          {!done ? <div className="empty-result"><Atom size={38} /><h3>{error ? 'Analysis unavailable' : 'Ready for analysis'}</h3><p>{error || 'Enter the available evidence. Missing properties will be identified rather than estimated.'}</p></div> : (
            <div><div className="result-head"><div><span>RANKED MATCHES</span><h2>Top candidate pathways</h2></div><span className="confidence">Preliminary</span></div>
              {[
                ['Potential applications', analysis?.potentialApplications],
                ['Compatibility reasons', analysis?.compatibilityReasons],
                ['Required processing', analysis?.processing],
              ].map(([title, detail]) => <article className="match-card" key={String(title)}><div className="score-ring">AI<small /></div><div><h3>{String(title)}</h3><p>{Array.isArray(detail) ? detail.join('; ') : String(detail || 'No data returned')}</p><small>Confidence: {String(analysis?.confidence || 'Unknown')} · Evidence: {String(analysis?.evidenceLevel || 'Unknown')}</small></div></article>)}
            </div>)}
        </section>
      </div>
    </main>
  )
}

function Suitability() {
  const [values, setValues] = useState({ gap: 72, conductivity: 88, absorption: 78, stability: 74, purity: 81, process: 67 })
  const data = Object.entries(values).map(([key, value]) => ({ subject: key[0].toUpperCase() + key.slice(1), value }))
  const score = Math.round(Object.values(values).reduce((a, b) => a + b, 0) / Object.values(values).length)
  return (
    <main className="page-shell">
      <PageTitle eyebrow="PRELIMINARY SCREENING" title="Solar Suitability Lab" subtitle="Explore a transparent weighted screen. This score is not proof of photovoltaic efficiency." />
      <div className="suitability-layout">
        <section className="panel"><h2>Material parameters</h2>{Object.entries(values).map(([key, value]) => <label className="range-row" key={key}><span>{key === 'gap' ? 'Band gap fit' : key[0].toUpperCase() + key.slice(1)} <b>{value}</b></span><input type="range" min="0" max="100" value={value} onChange={e => setValues(v => ({ ...v, [key]: Number(e.target.value) }))} /></label>)}</section>
        <section className="panel score-panel"><div className="score-title"><div><span>OVERALL SUITABILITY</span><h2>{score}<small>/100</small></h2></div><CircleGauge size={38} /></div><div className="radar"><ResponsiveContainer width="100%" height={260}><RadarChart data={data}><PolarGrid stroke="#284155" /><PolarAngleAxis dataKey="subject" stroke="#91a4b5" /><PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} /><Radar dataKey="value" stroke="#48d9e8" fill="#48d9e8" fillOpacity={0.22} /></RadarChart></ResponsiveContainer></div></section>
      </div>
    </main>
  )
}

function Simulator() {
  const [stage, setStage] = useState(0)
  const [wasteSource, setWasteSource] = useState('Photovoltaic panel waste')
  const [recoveredMaterial, setRecoveredMaterial] = useState('Recovered silicon')
  const stages = ['Waste identification', 'Collection', 'Material separation', 'Recovery', 'Purification', 'Nanostructuring', 'Characterization', 'Solar integration']
  const techniques = ['Visual inspection', 'Source mapping', 'Density separation', 'Leaching / smelting', 'Filtration', 'Controlled synthesis', 'SEM, XRD, XPS', 'Cell-level screening']
  return (
    <main className="page-shell">
      <PageTitle eyebrow="WASTE-TO-SOLAR PATHWAY" title="Conversion Simulator" subtitle="Explore a proposed workflow. Each stage is illustrative and requires validation." />
      <div className="sim-controls"><label>Waste source<select value={wasteSource} onChange={e => setWasteSource(e.target.value)}><option>Photovoltaic panel waste</option><option>Lithium-ion battery waste</option><option>Electronic waste</option></select></label><label>Recovered material<select value={recoveredMaterial} onChange={e => setRecoveredMaterial(e.target.value)}><option>Recovered silicon</option><option>Battery graphite</option><option>Recovered copper</option></select></label></div>
      <section className="panel pathway">
        <div className="stage-track">{stages.map((s, i) => <button key={s} className={i === stage ? 'active' : i < stage ? 'done' : ''} onClick={() => setStage(i)}><b>{i + 1}</b><span>{s}</span></button>)}</div>
        <div className="stage-detail"><div><div className="eyebrow"><span /> STAGE {stage + 1} OF 8</div><h2>{stages[stage]}</h2><p>Illustrative pathway: {wasteSource} → {recoveredMaterial}. This stage defines the controls, equipment and quality evidence needed before the pathway proceeds.</p></div><div><span>Candidate technique</span><h3>{techniques[stage]}</h3><p>Challenge: contamination control and documented yield.</p></div></div>
      </section>
    </main>
  )
}

function Passport() {
  const [saved, setSaved] = useState(Boolean(localStorage.getItem('nanowaste-passport-MW-001')))
  const [uploaded, setUploaded] = useState(JSON.parse(localStorage.getItem('nanowaste-passport-MW-001') || 'null')?.documentName || '')
  const [uploadError, setUploadError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const savePassport = () => {
    const next = { passportId: 'MW-001', name: 'Recovered Silicon', savedAt: new Date().toISOString(), documentName: uploaded }
    localStorage.setItem('nanowaste-passport-MW-001', JSON.stringify(next))
    setSaved(true)
  }
  const handleUpload = (file?: File) => {
    setUploadError('')
    if (!file) return
    if (file.size > 25 * 1024 * 1024) { setUploadError('File exceeds the 25 MB limit.'); return }
    setUploaded(file.name)
  }
  const exportPdf = () => {
    import('jspdf').then(({ jsPDF }) => { const doc = new jsPDF(); doc.text('NanoWaste to Solar — Material Passport', 15, 20); doc.text('Material ID: MW-001', 15, 32); doc.text('Status: Educational sample — unverified', 15, 44); doc.save('material-passport-MW-001.pdf') })
  }
  return (
    <main className="page-shell">
      <PageTitle eyebrow="DIGITAL MATERIAL IDENTITY" title="Material Passport" subtitle="A traceable record of origin, processing, characterization and verification." />
      <div className="passport-layout">
        <aside className="passport-id"><div className="passport-atom"><Atom size={54} /></div><span>MATERIAL ID</span><h2>MW-001</h2><div className="verified"><ShieldCheck size={15} /> Educational sample</div></aside>
        <section className="passport-content">
          <div className="passport-head"><div><h2>Recovered Silicon</h2><p>Si · PV panel waste</p></div><div><button onClick={exportPdf}><Download size={16} /> Export PDF</button><button onClick={savePassport}>{saved ? 'Saved locally' : 'Save passport'}</button></div></div>
          <div className="data-grid">{[['Origin', 'Photovoltaic panel waste'], ['Purity', 'Requires verification'], ['Recovery date', 'Not provided'], ['Processing', 'Separation → purification'], ['Verification', 'Unverified'], ['Documents', uploaded ? '1 selected' : '0 uploaded']].map(([a,b]) => <div key={a}><span>{a}</span><b>{b}</b></div>)}</div>
          <input ref={fileInput} type="file" accept=".pdf,.csv,.png,.jpg,.jpeg" hidden onChange={e => handleUpload(e.target.files?.[0])} />
          <button className="upload-zone" onClick={() => fileInput.current?.click()}><Upload size={18} /><span><b>{uploaded || 'Upload supporting documents'}</b><small>{uploadError || 'PDF, CSV or image · max 25 MB'}</small></span></button>
        </section>
      </div>
    </main>
  )
}

function Research() {
  const [query, setQuery] = useState('')
  const [papers, setPapers] = useState<Array<{ title: string; authors: string; year: number; journal: string; doi: string; url: string }>>([])
  const [researchLoading, setResearchLoading] = useState(false)
  const [researchError, setResearchError] = useState('')
  const [gapQuestion, setGapQuestion] = useState('')
  const [gapLoading, setGapLoading] = useState(false)
  const [gapResult, setGapResult] = useState('')
  const [savedPaperUrls, setSavedPaperUrls] = useState<string[]>(() => JSON.parse(localStorage.getItem('nanowaste-papers') || '[]'))
  const toggleSavedPaper = (paper: { title: string; authors: string; year: number; journal: string; doi: string; url: string }) => {
    const next = savedPaperUrls.includes(paper.url)
      ? savedPaperUrls.filter(url => url !== paper.url)
      : [...savedPaperUrls, paper.url]
    setSavedPaperUrls(next)
    localStorage.setItem('nanowaste-papers', JSON.stringify(next))
    localStorage.setItem(`nanowaste-paper-${encodeURIComponent(paper.url)}`, JSON.stringify(paper))
  }
  const searchPapers = async () => {
    if (!query.trim()) { setResearchError('Enter a material or solar technology to search.'); return }
    setResearchLoading(true); setResearchError(''); setPapers([])
    try {
      const response = await fetch(`/api/research/papers?q=${encodeURIComponent(query)}&perPage=6`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Research search unavailable')
      setPapers(data.results || [])
    } catch (err) {
      setResearchError(err instanceof Error ? err.message : 'Research search unavailable')
    } finally {
      setResearchLoading(false)
    }
  }
  const exploreGaps = async () => {
    setGapLoading(true); setGapResult('')
    try {
      const response = await fetch('/api/ai/gaps', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ material: query || 'Recovered silicon', question: gapQuestion }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Gap analysis unavailable')
      setGapResult(typeof data.analysis === 'string' ? data.analysis : 'Gemini returned no analysis text.')
    } catch (err) {
      setGapResult(err instanceof Error ? err.message : 'Gap analysis unavailable')
    } finally {
      setGapLoading(false)
    }
  }
  return (
    <main className="page-shell"><PageTitle eyebrow="RESEARCH OBSERVATORY" title="Scientific Literature" subtitle="Search metadata and separate established findings from AI-generated hypotheses." />
      <div className="toolbar"><label className="search-box"><Search size={17} /><input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && searchPapers()} placeholder="Search recovered silicon, perovskites, carbon..." /></label><button className="primary-btn" onClick={searchPapers} disabled={researchLoading}>{researchLoading ? 'Searching...' : 'Search OpenAlex'}</button></div>
      <div className="research-layout"><section>{researchError && <div className="empty-result" style={{ height: 180 }}><p>{researchError}</p></div>} {!researchLoading && !researchError && papers.length === 0 && <div className="empty-result" style={{ height: 180 }}><BookOpen size={30} /><p>Search a topic to retrieve verified OpenAlex metadata.</p></div>} {papers.map(p => <article className="paper-card" key={p.url}><div className="paper-icon"><BookOpen size={20} /></div><div><span>{p.authors} · {p.journal} · {p.year}</span><h3>{p.title}</h3>{p.doi && <p>DOI: {p.doi}</p>}<div className="paper-actions"><a href={p.url} target="_blank" rel="noreferrer">View publication <ArrowRight size={14} /></a><button onClick={() => toggleSavedPaper(p)}>{savedPaperUrls.includes(p.url) ? 'Saved' : 'Save paper'}</button></div></div></article>)}</section><aside className="panel gap-panel"><Sparkles size={22} /><h3>AI Research Gap Explorer</h3><p>Ask about known challenges, unresolved properties and responsible student experiments.</p><textarea value={gapQuestion} onChange={e => setGapQuestion(e.target.value)} placeholder="What should be investigated next?" /><button className="primary-btn full" onClick={exploreGaps} disabled={gapLoading}>{gapLoading ? 'Analyzing...' : 'Explore gaps'}</button>{gapResult && <p className="gap-result">{gapResult}</p>}</aside></div>
    </main>
  )
}

function Impact() {
  const [waste, setWaste] = useState(1000)
  const [yieldPct, setYieldPct] = useState(72)
  const [energy, setEnergy] = useState(0.8)
  const recovered = waste * yieldPct / 100
  const estimated = recovered * 1.3 - energy * waste * 0.05
  const saveRecord = () => {
    const records = JSON.parse(localStorage.getItem('nanowaste-impact') || '[]') as unknown[]
    records.push({ wasteQuantity: waste, recoveryYield: yieldPct, processingEnergy: energy, estimatedRecovered: recovered, estimatedCarbon: Math.max(0, estimated), createdAt: new Date().toISOString() })
    localStorage.setItem('nanowaste-impact', JSON.stringify(records))
  }
  return (
    <main className="page-shell"><PageTitle eyebrow="CIRCULAR ECONOMY TRACKER" title="Impact Calculator" subtitle="Screen potential recovery and emissions using explicit assumptions, not verified measurements." />
      <div className="suitability-layout"><section className="panel"><h2>Input assumptions</h2><label>Waste quantity (kg)<input type="number" value={waste} onChange={e => setWaste(Number(e.target.value))} /></label><label>Recovery yield (%)<input type="number" value={yieldPct} onChange={e => setYieldPct(Number(e.target.value))} /></label><label>Processing energy (kWh/kg)<input type="number" value={energy} onChange={e => setEnergy(Number(e.target.value))} /></label><button className="primary-btn full" onClick={saveRecord}>Save impact record</button></section><section className="impact-results"><div><Leaf /><span>Estimated recovered material</span><strong>{recovered.toLocaleString()} kg</strong></div><div><BarChart3 /><span>Illustrative carbon benefit</span><strong>{Math.max(0, estimated).toFixed(1)} kg CO₂e</strong></div></section></div>
    </main>
  )
}

function Alternatives() {
  const [pair, setPair] = useState('silicon')
  const comparisons = pair === 'silicon'
    ? { conventional: 'Virgin / conventional silicon', recovered: 'Recovered silicon from PV waste', values: [['Purity', 'Specification-dependent', 'Requires verification'], ['Optical role', 'Established absorber', 'Potential absorber after purification'], ['Processing', 'Controlled feedstock route', 'Separation, purification and characterization'], ['Maturity', 'Established', 'Site and stream dependent']] }
    : pair === 'graphite'
      ? { conventional: 'Virgin battery graphite', recovered: 'Recovered battery graphite', values: [['Purity', 'Specification-dependent', 'Often contaminated'], ['Electrical role', 'Established conductive carbon', 'Potential conductive carbon'], ['Processing', 'Resource extraction and refinement', 'Sorting, treatment and regeneration'], ['Maturity', 'Established', 'Research and process dependent']] }
      : { conventional: 'Conventional copper', recovered: 'Recovered copper', values: [['Purity', 'Specification-dependent', 'Requires verification'], ['Electrical role', 'Established conductor', 'Potential conductor / interconnect'], ['Processing', 'Mining and refining', 'Sorting and controlled refining'], ['Maturity', 'Established', 'Stream and alloy dependent']] }
  return (
    <main className="page-shell">
      <PageTitle eyebrow="CONVENTIONAL VS RECOVERED" title="Alternative Finder" subtitle="Compare pathways without assuming recovered materials are automatically cheaper or better." />
      <div className="toolbar"><select value={pair} onChange={e => setPair(e.target.value)}><option value="silicon">Silicon comparison</option><option value="graphite">Graphite comparison</option><option value="copper">Copper comparison</option></select></div>
      <section className="comparison-panel">
        <div className="comparison-head"><div><span>CONVENTIONAL</span><h2>{comparisons.conventional}</h2></div><div><span>RECOVERED</span><h2>{comparisons.recovered}</h2></div></div>
        {comparisons.values.map(([label, conventional, recovered]) => <div className="comparison-row" key={label}><b>{label}</b><span>{conventional}</span><span>{recovered}</span></div>)}
      </section>
    </main>
  )
}

function Dashboard() {
  const saved = JSON.parse(localStorage.getItem('nanowaste-saved') || '[]') as string[]
  const impact = JSON.parse(localStorage.getItem('nanowaste-impact') || '[]') as unknown[]
  const passport = localStorage.getItem('nanowaste-passport-MW-001')
  const papers = JSON.parse(localStorage.getItem('nanowaste-papers') || '[]') as string[]
  const [accountMode, setAccountMode] = useState<'login' | 'register' | 'forgot'>('login')
  const [email, setEmail] = useState(localStorage.getItem('nanowaste-demo-email') || '')
  const [name, setName] = useState(localStorage.getItem('nanowaste-demo-name') || '')
  const [password, setPassword] = useState('')
  const [accountError, setAccountError] = useState('')
  const [signedIn, setSignedIn] = useState(Boolean(localStorage.getItem('nanowaste-demo-session')))
  const submitAccount = (event: React.FormEvent) => {
    event.preventDefault()
    setAccountError('')
    if (!email.trim() || (accountMode !== 'forgot' && !password.trim()) || (accountMode === 'register' && !name.trim())) {
      setAccountError('Please complete the required fields.')
      return
    }
    if (accountMode === 'forgot') {
      setAccountError(`A reset link would be sent to ${email} when Firebase email recovery is configured.`)
      return
    }
    localStorage.setItem('nanowaste-demo-email', email.trim())
    if (name.trim()) localStorage.setItem('nanowaste-demo-name', name.trim())
    localStorage.setItem('nanowaste-demo-session', 'local-demo')
    setSignedIn(true)
  }
  const signOut = () => {
    localStorage.removeItem('nanowaste-demo-session')
    setSignedIn(false)
  }
  if (!signedIn) return (
    <main className="page-shell account-shell">
      <section className="panel account-card">
        <div className="eyebrow"><span /> LOCAL DEMO ACCOUNT</div>
        <h1>{accountMode === 'login' ? 'Welcome back' : accountMode === 'register' ? 'Create discovery account' : 'Reset password'}</h1>
        <p>{accountMode === 'forgot' ? 'Request a recovery email.' : 'Firebase Authentication is not configured. This demo account persists locally in this browser.'}</p>
        <form onSubmit={submitAccount}>
          {accountMode === 'register' && <label>Name<input value={name} onChange={e => setName(e.target.value)} /></label>}
          <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
          {accountMode !== 'forgot' && <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} /></label>}
          {accountError && <p className="form-error">{accountError}</p>}
          <button className="primary-btn full" type="submit">{accountMode === 'login' ? 'Sign in' : accountMode === 'register' ? 'Create account' : 'Request reset'}</button>
        </form>
        <div className="account-links">
          {accountMode !== 'login' && <button onClick={() => setAccountMode('login')}>Sign in</button>}
          {accountMode !== 'register' && <button onClick={() => setAccountMode('register')}>Create account</button>}
          {accountMode !== 'forgot' && <button onClick={() => setAccountMode('forgot')}>Forgot password</button>}
        </div>
      </section>
    </main>
  )
  return (
    <main className="page-shell"><PageTitle eyebrow="PERSONAL DISCOVERY SPACE" title={name ? `${name}'s dashboard` : 'Your dashboard'} subtitle="Saved materials, analyses and circularity records." />
      <button className="secondary-btn signout-btn" onClick={signOut}>Sign out</button>
      <div className="dashboard-grid">{[['Saved materials',String(saved.length),'Bookmark'], ['Saved papers',String(papers.length),'BookOpen'], ['Passports',passport ? '1' : '0','Database'], ['Impact records',String(impact.length),'Leaf']].map(([a,b]) => <article className="metric-card" key={a}><span>{a}</span><strong>{b}</strong></article>)}</div>
      <section className="panel"><h2>Recent activity</h2>{passport ? <div className="activity"><p><Database size={16} /> Saved a material passport</p><span>Locally</span></div> : null}{impact.length > 0 ? <div className="activity"><p><Leaf size={16} /> Saved an impact record</p><span>Locally</span></div> : null}{saved.length > 0 ? <div className="activity"><p><Atom size={16} /> Saved {saved.length} material record{saved.length === 1 ? '' : 's'}</p><span>Locally</span></div> : <div className="activity"><p><Atom size={16} /> No saved discoveries yet</p><span>Start in NanoLab</span></div>}</section>
    </main>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/lab" element={<Lab />} />
      <Route path="/lab/:id" element={<MaterialProfile />} />
      <Route path="/matcher" element={<Matcher />} />
      <Route path="/suitability" element={<Suitability />} />
      <Route path="/simulator" element={<Simulator />} />
      <Route path="/passport" element={<Passport />} />
      <Route path="/research" element={<Research />} />
      <Route path="/impact" element={<Impact />} />
      <Route path="/alternatives" element={<Alternatives />} />
      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  )
}

export default function App() {
  return <BrowserRouter><Header /><AppRoutes /></BrowserRouter>
}
