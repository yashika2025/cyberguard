import React, { useEffect, useState } from 'react'
import { useRegion } from '../context/RegionContext'
import { fetchPortals } from '../utils/api'
import { PortalCard, SkeletonCard, EmptyState } from '../components/ui/Components'
import { Globe, AlertCircle, Search, Shield } from 'lucide-react'

const HERO_IMG = 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&q=65'

const USE_CASES = [
  { value:'',                  label:'All Portals',    icon:'🌐' },
  { value:'financial_fraud',   label:'Financial Fraud', icon:'💳' },
  { value:'phishing',          label:'Phishing',        icon:'🎣' },
  { value:'identity_theft',    label:'Identity Theft',  icon:'🪪' },
  { value:'ransomware',        label:'Ransomware',      icon:'🔒' },
  { value:'cyberbullying',     label:'Cyberbullying',   icon:'🛡️' },
  { value:'data_breach',       label:'Data Breach',     icon:'💾' },
  { value:'account_hacking',   label:'Hacking',         icon:'🔓' },
  { value:'csam',              label:'Child Safety',    icon:'👶' },
  { value:'illegal_content',   label:'Illegal Content', icon:'🚫' },
  { value:'gdpr',              label:'GDPR / Privacy',  icon:'🔐' },
  { value:'spam',              label:'Spam/Email',      icon:'📧' },
]

export default function Portals() {
  const { region } = useRegion()
  const [portals,  setPortals]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(false)
  const [useCase,  setUseCase]  = useState('')
  const [search,   setSearch]   = useState('')

  useEffect(() => {
    setLoading(true); setError(false)
    fetchPortals(region.code, useCase || undefined)
      .then(r => setPortals(r.data.items || []))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [region.code, useCase])

  const filtered = portals.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.description?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ paddingBottom:48, animation:'fadeUp 0.5s ease both' }}>

      {/* Hero */}
      <div style={{ position:'relative', height:160, overflow:'hidden', marginBottom:28 }}>
        <img src={HERO_IMG} alt="" loading="lazy" onError={e => e.target.style.display='none'}
          style={{ width:'100%', height:'100%', objectFit:'cover', filter:'grayscale(20%) brightness(0.35)' }} />
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to bottom, transparent, rgba(3,6,15,0.95))' }} />
        <div style={{ position:'absolute', bottom:20, left:28 }}>
          <h1 style={{ fontFamily:'Bebas Neue', fontSize:30, color:'#e8edf5', letterSpacing:'0.06em', lineHeight:1 }}>
            OFFICIAL REPORTING PORTALS
          </h1>
          <p style={{ fontSize:11, color:'#4a5568', fontFamily:'JetBrains Mono', marginTop:4 }}>
            {region.flag} {region.name} · Select your crime type to find the right portal
          </p>
        </div>
      </div>

      <div style={{ padding:'0 28px' }}>

        {error && (
          <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 16px', borderRadius:10, background:'rgba(255,59,107,0.08)', border:'1px solid rgba(255,59,107,0.2)', marginBottom:20 }}>
            <AlertCircle size={14} color="#ff3b6b" />
            <span style={{ fontSize:12, color:'#ff7096' }}>Could not load portals. Check the backend is running.</span>
          </div>
        )}

        {/* Search bar */}
        <div style={{ position:'relative', marginBottom:16 }}>
          <Search size={14} color="#4a5568" style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)' }} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search portals by name or description..."
            className="glass-input" style={{ paddingLeft:40 }}
          />
        </div>

        {/* Use case filter grid */}
        <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:24 }}>
          {USE_CASES.map(u => (
            <button key={u.value} onClick={() => setUseCase(u.value)}
              className={`pill${useCase === u.value ? ' active' : ''}`}
              style={{ fontSize:12 }}>
              {u.icon} {u.label}
            </button>
          ))}
        </div>

        {/* Results count */}
        {!loading && (
          <p style={{ fontSize:11, color:'#4a5568', fontFamily:'JetBrains Mono', marginBottom:16 }}>
            {filtered.length} portal{filtered.length !== 1 ? 's' : ''} found
            {useCase && ` · filtered by: ${USE_CASES.find(u=>u.value===useCase)?.label}`}
          </p>
        )}

        {loading ? (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:14 }}>
            {Array(6).fill(0).map((_,i) => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={Globe} title="NO PORTALS FOUND"
            message={search ? `No portals match "${search}". Try clearing your search.` : "No portals available for this filter."} />
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:14 }}>
            {filtered.map(p => <PortalCard key={p.id} portal={p} />)}
          </div>
        )}

        {/* GDPR notice */}
        <div style={{ marginTop:24, padding:'12px 16px', borderRadius:12, background:'rgba(0,229,160,0.04)', border:'1px solid rgba(0,229,160,0.12)', display:'flex', alignItems:'center', gap:10 }}>
          <Shield size={14} color="#00e5a0" />
          <span style={{ fontSize:11, color:'#00e5a0', fontFamily:'JetBrains Mono' }}>
            ALL PORTALS ARE OFFICIAL GOVERNMENT OR CERTIFIED SOURCES · NO AFFILIATION
          </span>
        </div>
      </div>
    </div>
  )
}
