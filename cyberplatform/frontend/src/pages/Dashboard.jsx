import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useRegion } from '../context/RegionContext'
import { fetchDashboard } from '../utils/api'
import { StatCard, ArticleBadge, SkeletonCard } from '../components/ui/Components'
import { Newspaper, Phone, Globe, TrendingUp, ExternalLink, Clock, AlertTriangle, ChevronRight, BarChart3, CheckCircle, WifiOff } from 'lucide-react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts'

const TYPE_COLORS = { advisory:'#ff3b6b', awareness:'#00e5a0', case:'#f0a500' }

const REGION_IMG = {
  FR: { hero:'https://images.unsplash.com/photo-1431274172761-fca41d9af3f6?w=1200&q=70', cert:'ANSSI / CERT-FR', certUrl:'https://www.ssi.gouv.fr' },
  LU: { hero:'https://images.unsplash.com/photo-1592906209472-a36b1f3782ef?w=1200&q=70', cert:'CIRCL Luxembourg', certUrl:'https://www.circl.lu' },
}

function ScraperBadge({ total }) {
  if (total > 10) return (
    <span style={{ fontFamily:'JetBrains Mono', fontSize:9, padding:'2px 8px', borderRadius:100, color:'#00e5a0', background:'rgba(0,229,160,0.1)', border:'1px solid rgba(0,229,160,0.25)', display:'flex', alignItems:'center', gap:4 }}>
      <CheckCircle size={9} /> LIVE DATA
    </span>
  )
  if (total > 0) return (
    <span style={{ fontFamily:'JetBrains Mono', fontSize:9, padding:'2px 8px', borderRadius:100, color:'#f0a500', background:'rgba(240,165,0,0.1)', border:'1px solid rgba(240,165,0,0.25)', display:'flex', alignItems:'center', gap:4 }}>
      ⚠ STATIC FALLBACK
    </span>
  )
  return (
    <span style={{ fontFamily:'JetBrains Mono', fontSize:9, padding:'2px 8px', borderRadius:100, color:'#ff3b6b', background:'rgba(255,59,107,0.1)', border:'1px solid rgba(255,59,107,0.25)', display:'flex', alignItems:'center', gap:4 }}>
      <WifiOff size={9} /> NO DATA
    </span>
  )
}

export default function Dashboard() {
  const { region } = useRegion()
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [imgErr, setImgErr] = useState(false)
  const ri = REGION_IMG[region.code] || REGION_IMG.FR

  useEffect(() => {
    setLoading(true); setData(null); setImgErr(false)
    fetchDashboard(region.code)
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [region.code])

  const timeAgo = s => {
    if (!s) return ''
    const d = (Date.now() - new Date(s)) / 1000
    if (d < 3600) return `${Math.floor(d/60)}m ago`
    if (d < 86400) return `${Math.floor(d/3600)}h ago`
    return new Date(s).toLocaleDateString()
  }

  const breakdown  = data?.stats?.article_type_breakdown || {}
  const chartData  = Object.entries(breakdown).map(([t,c]) => ({ name:t.charAt(0).toUpperCase()+t.slice(1), count:c, type:t }))
  const totalArts  = data?.stats?.total_articles || 0

  return (
    <div style={{ paddingBottom:48, animation:'fadeUp 0.4s ease both' }}>

      {/* ── Hero banner ── */}
      <div style={{ position:'relative', height:200, overflow:'hidden', marginBottom:28 }}>
        {!imgErr && (
          <img src={ri.hero} alt={region.name} loading="lazy"
            onError={() => setImgErr(true)}
            style={{ width:'100%', height:'100%', objectFit:'cover', filter:'grayscale(20%) brightness(0.38)' }} />
        )}
        {imgErr && (
          <div style={{ position:'absolute', inset:0, background:`linear-gradient(135deg, #060d1f, #03060f)` }} />
        )}
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(135deg, rgba(3,6,15,0.3), rgba(3,6,15,0.85))' }} />
        <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'flex-end', padding:'20px 28px' }}>
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
              <span style={{ fontSize:38 }}>{region.flag}</span>
              <div>
                <h1 style={{ fontFamily:'Bebas Neue', fontSize:34, color:'#fff', letterSpacing:'0.06em', lineHeight:1 }}>
                  {region.name} <span className="grad-cyan">CYBER DASHBOARD</span>
                </h1>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginTop:4, flexWrap:'wrap' }}>
                  {!loading && data && <>
                    <div className="live-dot" style={{ width:6, height:6 }} />
                    <span style={{ fontFamily:'JetBrains Mono', fontSize:10, color:'#00e5a0', letterSpacing:'0.08em' }}>
                      UPDATED {timeAgo(data.fetched_at).toUpperCase()}
                    </span>
                    <ScraperBadge total={totalArts} />
                  </>}
                  <a href={ri.certUrl} target="_blank" rel="noopener noreferrer"
                    style={{ fontFamily:'JetBrains Mono', fontSize:10, color:'#00d4ff', textDecoration:'none' }}>
                    {ri.cert} ↗
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding:'0 28px' }}>

        {/* ── Stats ── */}
        <div className="stats-grid" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:24 }}>
          <StatCard label="Total Advisories" value={loading ? null : totalArts}                    icon={Newspaper}  color="cyan"  subtitle="All sources" />
          <StatCard label="Active Helplines" value={loading ? null : data?.stats?.helpline_count} icon={Phone}      color="red"   subtitle={region.name} />
          <StatCard label="Report Portals"   value={loading ? null : data?.stats?.portal_count}   icon={Globe}      color="green" subtitle="Official only" />
          <StatCard label="Gov. Advisories"  value={loading ? null : breakdown.advisory ?? 0}     icon={TrendingUp} color="gold"  subtitle="CERT alerts" />
        </div>

        {/* ── Main grid ── */}
        <div className="dashboard-grid" style={{ display:'grid', gridTemplateColumns:'1fr 290px', gap:20 }}>

          {/* Articles list */}
          <div>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
              <h2 style={{ fontFamily:'Bebas Neue', fontSize:20, color:'#e8edf5', letterSpacing:'0.06em' }}>LATEST ADVISORIES</h2>
              <Link to="/articles" style={{ display:'flex', alignItems:'center', gap:4, color:'#00d4ff', fontSize:12, textDecoration:'none', fontFamily:'JetBrains Mono' }}>
                ALL <ChevronRight size={12} />
              </Link>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
              {loading
                ? Array(5).fill(0).map((_,i) => <SkeletonCard key={i} />)
                : data?.latest_articles?.length
                  ? data.latest_articles.map(a => (
                      <a key={a.id} href={a.url} target="_blank" rel="noopener noreferrer"
                        className="card-lift"
                        style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:12, textDecoration:'none' }}>
                        <ArticleBadge type={a.article_type} />
                        <div style={{ flex:1, minWidth:0 }}>
                          <p style={{ fontSize:13, fontWeight:500, color:'#c8d4e0', lineHeight:1.35, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{a.title}</p>
                          <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:3 }}>
                            <span style={{ fontSize:10, color:'#1e2535', fontFamily:'JetBrains Mono' }}>{a.source}</span>
                            <span style={{ fontSize:10, color:'#4a5568', display:'flex', alignItems:'center', gap:3 }}>
                              <Clock size={9} /> {timeAgo(a.published_at)}
                            </span>
                          </div>
                        </div>
                        <ExternalLink size={11} color="#4a5568" style={{ flexShrink:0 }} />
                      </a>
                    ))
                  : (
                    <div style={{ padding:'40px 20px', textAlign:'center', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)', borderRadius:14 }}>
                      <Newspaper size={26} color="#1e2535" style={{ marginBottom:10 }} />
                      <p style={{ color:'#4a5568', fontSize:13, marginBottom:8 }}>No advisories yet.</p>
                      <p style={{ color:'#1e2535', fontSize:11, fontFamily:'JetBrains Mono' }}>Backend seeds data on first startup</p>
                    </div>
                  )
              }
            </div>
          </div>

          {/* Right column */}
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>

            {/* Chart */}
            <div className="glass-flat" style={{ padding:16 }}>
              <div style={{ display:'flex', alignItems:'center', gap:7, marginBottom:12 }}>
                <BarChart3 size={13} color="#00d4ff" />
                <span style={{ fontFamily:'Bebas Neue', fontSize:15, color:'#e8edf5', letterSpacing:'0.06em' }}>CONTENT MIX</span>
              </div>
              {loading
                ? <div className="shimmer" style={{ height:110, borderRadius:8 }} />
                : chartData.length > 0
                  ? <ResponsiveContainer width="100%" height={110}>
                      <BarChart data={chartData} margin={{ top:0, right:0, bottom:0, left:-20 }}>
                        <XAxis dataKey="name" tick={{ fill:'#4a5568', fontSize:9, fontFamily:'JetBrains Mono' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill:'#4a5568', fontSize:9, fontFamily:'JetBrains Mono' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background:'#03060f', border:'1px solid rgba(255,255,255,0.08)', borderRadius:8, fontSize:11, fontFamily:'JetBrains Mono' }} cursor={{ fill:'rgba(255,255,255,0.03)' }} />
                        <Bar dataKey="count" radius={[4,4,0,0]}>
                          {chartData.map(e => <Cell key={e.type} fill={TYPE_COLORS[e.type]||'#00d4ff'} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  : <p style={{ color:'#4a5568', fontSize:12, textAlign:'center', padding:'16px 0' }}>No data yet</p>
              }
            </div>

            {/* Emergency */}
            <div style={{ background:'linear-gradient(135deg,rgba(255,59,107,0.1),rgba(255,59,107,0.03))', border:'1px solid rgba(255,59,107,0.2)', borderRadius:14, padding:14 }}>
              <div style={{ display:'flex', alignItems:'center', gap:7, marginBottom:7 }}>
                <AlertTriangle size={13} color="#ff3b6b" />
                <span style={{ fontFamily:'Bebas Neue', fontSize:15, color:'#ff7096', letterSpacing:'0.06em' }}>IN DANGER?</span>
              </div>
              <p style={{ fontSize:12, color:'#4a5568', marginBottom:10, lineHeight:1.55 }}>
                {region.code === 'FR' ? 'Call 17 (Police) or 112 (EU Emergency)' : 'Call 113 (Police) or 112 (EU Emergency)'}
              </p>
              <Link to="/helplines" style={{ display:'block', textAlign:'center', padding:'8px', borderRadius:8, background:'rgba(255,59,107,0.15)', border:'1px solid rgba(255,59,107,0.3)', color:'#ff7096', textDecoration:'none', fontSize:12, fontWeight:600 }}>
                All Helplines →
              </Link>
            </div>

            {/* AI */}
            <div style={{ background:'rgba(124,58,237,0.06)', border:'1px solid rgba(124,58,237,0.2)', borderRadius:14, padding:14 }}>
              <div style={{ fontSize:24, marginBottom:6 }}>🦙</div>
              <div style={{ fontFamily:'Bebas Neue', fontSize:15, color:'#a78bfa', letterSpacing:'0.06em', marginBottom:5 }}>LLAMA 3.3 AI</div>
              <p style={{ fontSize:12, color:'#4a5568', marginBottom:10, lineHeight:1.55 }}>Meta Llama 3.3 70B via Groq. Instant cybercrime guidance.</p>
              <Link to="/chatbot" style={{ display:'block', textAlign:'center', padding:'8px', borderRadius:8, background:'rgba(124,58,237,0.15)', border:'1px solid rgba(124,58,237,0.3)', color:'#a78bfa', textDecoration:'none', fontSize:12, fontWeight:600 }}>
                Ask AI Now →
              </Link>
            </div>

            {/* Quick nav */}
            <div className="glass-flat" style={{ padding:14 }}>
              <div style={{ fontFamily:'Bebas Neue', fontSize:15, color:'#e8edf5', letterSpacing:'0.06em', marginBottom:8 }}>QUICK ACCESS</div>
              {[
                { to:'/articles', label:'Browse Advisories', icon:'📋' },
                { to:'/portals',  label:'Find Report Portal', icon:'🔍' },
                { to:'/chatbot',  label:'AI Guidance',        icon:'🦙' },
                { to:'/privacy',  label:'Privacy Policy',     icon:'🔒' },
              ].map(({ to, label, icon }) => (
                <Link key={to} to={to} className="nav-item" style={{ marginBottom:2 }}>
                  <span>{icon} {label}</span>
                  <ChevronRight size={12} style={{ marginLeft:'auto' }} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
