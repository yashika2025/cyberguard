import React, { useState, useEffect, useRef, useCallback } from 'react'
import { fetchThreats } from '../utils/api'
import { useNavigate } from 'react-router-dom'
import { Shield, AlertTriangle, Phone, Globe, Newspaper, MessageSquare, ChevronRight, Lock, Eye, ArrowRight, ExternalLink } from 'lucide-react'

/* ─── IMAGES ───────────────────────────────────────────────────────── */
const IMGS = {
  hero:        'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1800&q=75',
  paris:       'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800&q=75',
  luxembourg:  'https://images.unsplash.com/photo-1592906209472-a36b1f3782ef?w=800&q=75',
  advisories:  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&q=65',
  helplines:   'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=65',
  portals:     'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&q=65',
  ai:          'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=600&q=65',
  threat:      'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=600&q=65',
  privacy:     'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=600&q=65',
  emergency:   'https://images.unsplash.com/photo-1587925358603-c2eea5305bbc?w=1200&q=70',
  aiPromo:     'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&q=70',
}

/* ─── THREAT DATA (fetched from API) ──────────────────────────────── */
// Fallback static data used before API responds
const THREATS_FALLBACK = [
  { id:1,  cx:46.5, cy:57,   flag:'🇫🇷', name:'France',       city:'Paris',      type:'Phishing Campaign',   sev:'high',     n:247 },
  { id:2,  cx:52.2, cy:53.5, flag:'🇱🇺', name:'Luxembourg',   city:'Lux. City',  type:'Data Breach',         sev:'medium',   n:12  },
  { id:3,  cx:54.8, cy:49.5, flag:'🇩🇪', name:'Germany',      city:'Berlin',     type:'Ransomware',          sev:'critical', n:89  },
  { id:4,  cx:43.5, cy:61,   flag:'🇪🇸', name:'Spain',        city:'Madrid',     type:'BEC Fraud',           sev:'medium',   n:56  },
  { id:5,  cx:60,   cy:46,   flag:'🇵🇱', name:'Poland',       city:'Warsaw',     type:'APT Activity',        sev:'high',     n:31  },
  { id:6,  cx:50.5, cy:47.5, flag:'🇳🇱', name:'Netherlands',  city:'Amsterdam',  type:'DDoS',                sev:'high',     n:143 },
  { id:7,  cx:57,   cy:63,   flag:'🇮🇹', name:'Italy',        city:'Rome',       type:'Fraud Network',       sev:'medium',   n:78  },
  { id:8,  cx:62,   cy:42,   flag:'🇱🇻', name:'Latvia',       city:'Riga',       type:'State-Sponsored APT', sev:'critical', n:7   },
  { id:9,  cx:54.5, cy:65.5, flag:'🇦🇹', name:'Austria',      city:'Vienna',     type:'Spyware',             sev:'low',      n:19  },
  { id:10, cx:41.5, cy:55.5, flag:'🇵🇹', name:'Portugal',     city:'Lisbon',     type:'Cryptomining',        sev:'low',      n:34  },
  { id:11, cx:48.8, cy:46,   flag:'🇧🇪', name:'Belgium',      city:'Brussels',   type:'Malware',             sev:'high',     n:67  },
  { id:12, cx:63.5, cy:54.5, flag:'🇨🇿', name:'Czech Rep.',   city:'Prague',     type:'Phishing',            sev:'medium',   n:44  },
]

const SEV = {
  critical: { c:'#ff1a4b', label:'CRITICAL' },
  high:     { c:'#ff7c3b', label:'HIGH'     },
  medium:   { c:'#f0c000', label:'MEDIUM'   },
  low:      { c:'#00d4ff', label:'LOW'      },
}

/* ─── THREAT MAP ───────────────────────────────────────────────────── */
function ThreatMap({ threats, meta }) {
  const [hov, setHov] = useState(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setTick(p => (p + 1) % 360), 50)
    return () => clearInterval(t)
  }, [])

  const pulseR = (base, idx) => base + Math.sin((tick / 360) * Math.PI * 2 + idx * 0.7) * base * 0.4

  return (
    <div style={{
      background: 'linear-gradient(160deg, #03060f 0%, #060d1f 60%, #03060f 100%)',
      border: '1px solid rgba(0,212,255,0.18)',
      borderRadius: 22,
      overflow: 'hidden',
      position: 'relative',
      boxShadow: '0 0 80px rgba(0,212,255,0.06), inset 0 1px 0 rgba(255,255,255,0.04)',
    }}>

      {/* ── Top bar ── */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 22px', borderBottom:'1px solid rgba(255,255,255,0.05)', background:'rgba(0,212,255,0.025)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div className="live-dot" />
          <span style={{ fontFamily:'JetBrains Mono', fontSize:11, color:'#00e5a0', letterSpacing:'0.12em' }}>
            LIVE THREAT INTELLIGENCE — EU CYBERSPACE
          </span>
        </div>
        <div style={{ display:'flex', gap:18 }}>
          {Object.entries(SEV).map(([k,v]) => (
            <div key={k} style={{ display:'flex', alignItems:'center', gap:5 }}>
              <div style={{ width:8, height:8, borderRadius:'50%', background:v.c, boxShadow:`0 0 7px ${v.c}` }} />
              <span style={{ fontFamily:'JetBrains Mono', fontSize:10, color:'#4a5568', textTransform:'capitalize' }}>{k}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── SVG Map — centered, proper viewBox ── */}
      <div style={{ position:'relative', padding:'8px 0' }}>
        <div className="scanline" />
        <svg
          viewBox="30 30 55 55"
          preserveAspectRatio="xMidYMid meet"
          style={{ width:'100%', display:'block', maxHeight:460 }}
        >
          <defs>
            <filter id="fcrit" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="2.5" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <filter id="fhigh" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="1.8" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <filter id="fmed" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="1.2" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <filter id="flow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="0.8" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <radialGradient id="bgGrad" cx="52%" cy="54%" r="45%">
              <stop offset="0%" stopColor="rgba(0,212,255,0.07)" />
              <stop offset="100%" stopColor="rgba(0,212,255,0)" />
            </radialGradient>
            <pattern id="dots" x="0" y="0" width="4" height="4" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="0.3" fill="rgba(0,212,255,0.15)" />
            </pattern>
          </defs>

          {/* Dot-grid background */}
          <rect x="30" y="30" width="55" height="55" fill="url(#dots)" />
          {/* Radial glow centre */}
          <ellipse cx="52.5" cy="54" rx="20" ry="18" fill="url(#bgGrad)" />

          {/* Europe landmass (stylised polygon) */}
          <path
            d="M37,46 L38.5,42 L40.5,38.5 L43.5,35.5 L47,33.5 L51,32.5 L55,32.5
               L59,33.5 L63,36 L66,39 L68,43 L67.5,47.5 L65.5,52.5 L63,57.5
               L60,62.5 L57.5,66.5 L54,68.5 L50,67.5 L46,65 L42,61
               L38.5,57 L36.5,52.5 Z"
            fill="rgba(0,212,255,0.035)"
            stroke="rgba(0,212,255,0.14)"
            strokeWidth="0.35"
          />

          {/* Latitude lines */}
          {[35,40,45,50,55,60,65,70,75,80].map(v => (
            <line key={`h${v}`} x1="30" y1={v} x2="85" y2={v} stroke="rgba(0,212,255,0.04)" strokeWidth="0.2"/>
          ))}
          {/* Longitude lines */}
          {[35,40,45,50,55,60,65,70,75,80].map(v => (
            <line key={`vl${v}`} x1={v} y1="30" x2={v} y2="85" stroke="rgba(0,212,255,0.04)" strokeWidth="0.2"/>
          ))}

          {/* Connection arcs between critical/high */}
          {(threats||THREATS_FALLBACK).filter(t => t.sev === 'critical' || t.sev === 'high').map((a, i, arr) => {
            const b = arr[(i + 1) % arr.length]
            const mx = (a.cx + b.cx) / 2
            const my = (a.cy + b.cy) / 2 - 3
            return (
              <path key={`arc${i}`}
                d={`M${a.cx},${a.cy} Q${mx},${my} ${b.cx},${b.cy}`}
                fill="none" stroke="rgba(255,59,107,0.1)" strokeWidth="0.25" strokeDasharray="1 2"
              />
            )
          })}

          {/* ── Threat nodes ── */}
          {(threats||THREATS_FALLBACK).map((t, idx) => {
            const s = SEV[t.sev]
            const isH = hov === t.id
            const coreR   = t.sev==='critical' ? 1.8 : t.sev==='high' ? 1.4 : t.sev==='medium' ? 1.1 : 0.9
            const midR    = t.sev==='critical' ? 3.2 : t.sev==='high' ? 2.5 : t.sev==='medium' ? 2.0 : 1.6
            const outerR  = pulseR(t.sev==='critical' ? 5.5 : t.sev==='high' ? 4.2 : t.sev==='medium' ? 3.2 : 2.4, idx)
            const filt    = t.sev==='critical' ? 'url(#fcrit)' : t.sev==='high' ? 'url(#fhigh)' : t.sev==='medium' ? 'url(#fmed)' : 'url(#flow)'

            // Tooltip position — flip left if near right edge
            const tipX  = t.cx > 62 ? t.cx - 26 : t.cx + midR + 1.5
            const tipW  = 24
            const tipH  = 11

            return (
              <g key={t.id}
                onMouseEnter={() => setHov(t.id)}
                onMouseLeave={() => setHov(null)}
                style={{ cursor:'pointer' }}
              >
                {/* Outer pulsing ring */}
                <circle cx={t.cx} cy={t.cy} r={outerR}
                  fill="none" stroke={s.c} strokeWidth={isH ? 0.5 : 0.3}
                  opacity={isH ? 0.45 : 0.2}
                />
                {/* Mid ring */}
                <circle cx={t.cx} cy={t.cy} r={midR}
                  fill={`${s.c}18`} stroke={s.c} strokeWidth="0.5"
                  filter={filt}
                />
                {/* Core dot */}
                <circle cx={t.cx} cy={t.cy} r={coreR}
                  fill={s.c} filter={filt}
                />
                {/* Flag */}
                <text x={t.cx} y={t.cy - midR - 1.4}
                  textAnchor="middle" fontSize="3.8" fontFamily="sans-serif"
                  style={{ userSelect:'none' }}>
                  {t.flag}
                </text>

                {/* Tooltip */}
                {isH && (
                  <g>
                    <rect x={tipX} y={t.cy - tipH/2 - 1} width={tipW} height={tipH}
                      rx="1.5"
                      fill="rgba(3,6,15,0.97)"
                      stroke={s.c} strokeWidth="0.4"
                    />
                    {/* Country + city */}
                    <text x={tipX + tipW/2} y={t.cy - 2.5} textAnchor="middle" fontSize="2.5"
                      fill="#e8edf5" fontFamily="Outfit,sans-serif" fontWeight="700">
                      {t.name}
                    </text>
                    {/* Threat type */}
                    <text x={tipX + tipW/2} y={t.cy + 0.5} textAnchor="middle" fontSize="2.0"
                      fill={s.c} fontFamily="JetBrains Mono,monospace">
                      {t.type}
                    </text>
                    {/* Count + severity */}
                    <text x={tipX + tipW/2} y={t.cy + 3.5} textAnchor="middle" fontSize="1.8"
                      fill="#4a5568" fontFamily="JetBrains Mono,monospace">
                      {t.n} incidents · {s.label}
                    </text>
                  </g>
                )}
              </g>
            )
          })}
        </svg>
      </div>

      {/* ── Scrolling ticker ── */}
      <div style={{ borderTop:'1px solid rgba(255,255,255,0.05)', padding:'10px 22px', display:'flex', gap:24, overflowX:'auto', background:'rgba(0,0,0,0.25)' }}>
        {[...(threats||THREATS_FALLBACK)].sort((a,b) => b.n - a.n).map(t => (
          <div key={t.id} style={{ display:'flex', alignItems:'center', gap:6, flexShrink:0 }}>
            <div style={{ width:6, height:6, borderRadius:'50%', background:SEV[t.sev].c, boxShadow:`0 0 5px ${SEV[t.sev].c}` }} />
            <span style={{ fontFamily:'JetBrains Mono', fontSize:10, color:'#4a5568', whiteSpace:'nowrap' }}>
              {t.flag} <span style={{ color:SEV[t.sev].c }}>{t.type}</span> · {t.n}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─── COUNTER ──────────────────────────────────────────────────────── */
function Counter({ to, suffix='', label, color }) {
  const [val, setVal] = useState(0)
  const ref = useRef(null)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      const start = Date.now()
      const run = () => {
        const p = Math.min((Date.now() - start) / 1600, 1)
        setVal(Math.floor((1 - Math.pow(1 - p, 3)) * to))
        if (p < 1) requestAnimationFrame(run)
      }
      requestAnimationFrame(run)
      obs.disconnect()
    }, { threshold: 0.4 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [to])
  return (
    <div ref={ref} style={{ textAlign:'center', padding:'0 32px' }}>
      <div style={{ fontFamily:'Bebas Neue', fontSize:54, lineHeight:1, color, textShadow:`0 0 28px ${color}45` }}>{val}{suffix}</div>
      <div style={{ fontSize:11, color:'#4a5568', marginTop:6, letterSpacing:'0.1em', textTransform:'uppercase' }}>{label}</div>
    </div>
  )
}

/* ─── FEATURE CARD (always has image) ─────────────────────────────── */
function FeatureCard({ icon: Icon, img, title, desc, accent, cta, onClick }) {
  const [hov, setHov] = useState(false)
  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      onClick={onClick}
      style={{
        background: hov ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.03)',
        border: `1px solid ${hov ? accent + '55' : 'rgba(255,255,255,0.08)'}`,
        borderRadius: 18, overflow:'hidden', cursor: onClick ? 'pointer' : 'default',
        transition:'all 0.3s ease',
        transform: hov ? 'translateY(-6px)' : 'none',
        boxShadow: hov ? `0 28px 56px rgba(0,0,0,0.5), 0 0 0 1px ${accent}20` : 'none',
      }}
    >
      {/* Image strip — always present */}
      <div style={{ height:130, overflow:'hidden', position:'relative' }}>
        <img src={img} alt={title} loading="lazy"
          onError={e => { e.target.style.display='none' }}
          style={{ width:'100%', height:'100%', objectFit:'cover', opacity: hov ? 0.55 : 0.38, filter:'grayscale(25%)', transition:'all 0.4s ease', transform: hov ? 'scale(1.05)' : 'scale(1)' }} />
        <div style={{ position:'absolute', inset:0, background:`linear-gradient(to bottom, ${accent}10, #03060f)` }} />
        {/* Icon badge over image */}
        <div style={{ position:'absolute', bottom:14, left:16, width:42, height:42, borderRadius:12, background:`rgba(3,6,15,0.85)`, border:`1px solid ${accent}50`, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(8px)' }}>
          <Icon size={20} color={accent} />
        </div>
        {/* Accent line */}
        <div style={{ position:'absolute', bottom:0, left:0, right:0, height:2, background:`linear-gradient(90deg, ${accent}, transparent)` }} />
      </div>

      <div style={{ padding:'18px 22px 22px' }}>
        <h3 style={{ fontFamily:'Bebas Neue', fontSize:21, color:'#e8edf5', letterSpacing:'0.04em', marginBottom:9 }}>{title}</h3>
        <p style={{ fontSize:13, color:'#4a5568', lineHeight:1.65, marginBottom: cta ? 16 : 0 }}>{desc}</p>
        {cta && onClick && (
          <div style={{ display:'flex', alignItems:'center', gap:6, color:accent, fontSize:13, fontWeight:600 }}>
            {cta} <ArrowRight size={13} />
          </div>
        )}
      </div>
    </div>
  )
}

/* ─── CITY CARD (with landmark image) ─────────────────────────────── */
function CityCard({ flag, country, city, cityImg, certName, certUrl, tagline, metrics, accent, onClick }) {
  const [hov, setHov] = useState(false)
  const [imgErr, setImgErr] = useState(false)

  return (
    <button
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      onClick={onClick}
      style={{
        width:'100%', textAlign:'left', cursor:'pointer',
        background: hov ? 'rgba(255,255,255,0.055)' : 'rgba(255,255,255,0.025)',
        border: `1px solid ${hov ? accent + '55' : 'rgba(255,255,255,0.09)'}`,
        borderRadius: 24, overflow:'hidden',
        transition:'all 0.35s ease',
        transform: hov ? 'translateY(-8px)' : 'none',
        boxShadow: hov ? `0 36px 72px rgba(0,0,0,0.6), 0 0 0 1px ${accent}20, inset 0 1px 0 rgba(255,255,255,0.04)` : 'none',
        padding: 0,
      }}
    >
      {/* City landmark photo */}
      <div style={{ height:220, position:'relative', overflow:'hidden', background:`linear-gradient(135deg, ${accent}18, rgba(3,6,15,0.9))` }}>
        {!imgErr && (
          <img src={cityImg} alt={`${city} landmark`} loading="lazy"
            onError={() => setImgErr(true)}
            style={{ width:'100%', height:'100%', objectFit:'cover', filter:'grayscale(15%) brightness(0.55)', transition:'transform 0.5s ease', transform: hov ? 'scale(1.07)' : 'scale(1)' }} />
        )}
        {/* Fallback: show city emoji + name if image fails */}
        {imgErr && (
          <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:8 }}>
            <span style={{ fontSize:72 }}>{flag}</span>
            <span style={{ fontFamily:'Bebas Neue', fontSize:28, color: accent, letterSpacing:'0.1em' }}>{city}</span>
          </div>
        )}
        {/* Gradient overlay */}
        <div style={{ position:'absolute', inset:0, background:`linear-gradient(170deg, ${accent}18 0%, rgba(3,6,15,0.75) 100%)` }} />
        {/* Bottom gradient for text */}
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(3,6,15,0.95) 0%, rgba(3,6,15,0.2) 50%, transparent 100%)' }} />

        {/* City name overlay */}
        <div style={{ position:'absolute', top:18, left:20, background:'rgba(3,6,15,0.7)', backdropFilter:'blur(12px)', border:`1px solid ${accent}30`, borderRadius:10, padding:'6px 14px' }}>
          <span style={{ fontFamily:'JetBrains Mono', fontSize:11, color:accent, letterSpacing:'0.12em' }}>📍 {city}</span>
        </div>

        {/* Bottom: flag + country */}
        <div style={{ position:'absolute', bottom:0, left:0, right:0, padding:'20px 26px', display:'flex', alignItems:'flex-end', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:14 }}>
            <span style={{ fontSize:50, filter:'drop-shadow(0 4px 16px rgba(0,0,0,0.6))' }}>{flag}</span>
            <div>
              <div style={{ fontFamily:'Bebas Neue', fontSize:36, color:'#fff', letterSpacing:'0.05em', lineHeight:1, textShadow:`0 2px 16px rgba(0,0,0,0.6)` }}>{country}</div>
              <div style={{ fontFamily:'JetBrains Mono', fontSize:10, color:accent, marginTop:3, letterSpacing:'0.1em' }}>
                CERT: {certName}
              </div>
            </div>
          </div>
          {/* Enter arrow */}
          <div style={{ width:40, height:40, borderRadius:'50%', background:`rgba(3,6,15,0.7)`, border:`1px solid ${accent}50`, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(8px)', transition:'all 0.25s', transform: hov ? 'scale(1.1)' : 'scale(1)' }}>
            <ChevronRight size={18} color={accent} />
          </div>
        </div>
      </div>

      {/* Card body */}
      <div style={{ padding:'22px 26px 28px' }}>
        <p style={{ fontSize:13.5, color:'#4a5568', lineHeight:1.65, marginBottom:22 }}>{tagline}</p>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:0 }}>
          {metrics.map(m => (
            <div key={m.label} style={{ background:'rgba(255,255,255,0.04)', borderRadius:10, padding:'11px 8px', textAlign:'center' }}>
              <div style={{ fontFamily:'Bebas Neue', fontSize:24, color:accent, letterSpacing:'0.04em', lineHeight:1 }}>{m.val}</div>
              <div style={{ fontSize:10, color:'#4a5568', marginTop:3 }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>
    </button>
  )
}

/* ─── MAIN LANDING PAGE ────────────────────────────────────────────── */
export default function Landing() {
  const navigate = useNavigate()
  const [scrollY, setScrollY] = useState(0)
  const [threats, setThreats] = useState(null)
  const [threatMeta, setThreatMeta] = useState(null)

  useEffect(() => {
    const fn = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', fn, { passive:true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  // Fetch live threat data from backend
  useEffect(() => {
    fetchThreats()
      .then(r => {
        setThreats(r.data.threats)
        setThreatMeta(r.data)
      })
      .catch(() => {}) // silently fall back to static data
  }, [])

  return (
    <div style={{ background:'var(--ink)', minHeight:'100vh', overflowX:'hidden' }}>

      {/* ══ NAV ═══════════════════════════════════════════════════════ */}
      <nav style={{
        position:'fixed', top:0, left:0, right:0, zIndex:100,
        height:64, padding:'0 48px',
        display:'flex', alignItems:'center', justifyContent:'space-between',
        background: scrollY > 50 ? 'rgba(3,6,15,0.94)' : 'transparent',
        backdropFilter: scrollY > 50 ? 'blur(22px)' : 'none',
        borderBottom: scrollY > 50 ? '1px solid rgba(255,255,255,0.06)' : 'none',
        transition:'all 0.35s ease',
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:38, height:38, borderRadius:11, background:'linear-gradient(135deg,#00d4ff,#7c3aed)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 24px rgba(0,212,255,0.3)' }}>
            <Shield size={18} color="white" />
          </div>
          <div>
            <div style={{ fontFamily:'Bebas Neue', fontSize:18, color:'#e8edf5', letterSpacing:'0.1em', lineHeight:1 }}>CYBERGUARD</div>
            <div style={{ fontFamily:'JetBrains Mono', fontSize:8, color:'#4a5568', letterSpacing:'0.15em' }}>INTELLIGENCE PLATFORM</div>
          </div>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={() => navigate('/')} style={{ background:'rgba(0,212,255,0.1)', border:'1px solid rgba(0,212,255,0.25)', borderRadius:10, padding:'8px 16px', color:'#00d4ff', fontSize:13, cursor:'pointer', fontFamily:'Outfit,sans-serif', fontWeight:500, transition:'all 0.2s' }}>
            🇫🇷 France
          </button>
          <button onClick={() => navigate('/')} style={{ background:'rgba(0,229,160,0.1)', border:'1px solid rgba(0,229,160,0.25)', borderRadius:10, padding:'8px 16px', color:'#00e5a0', fontSize:13, cursor:'pointer', fontFamily:'Outfit,sans-serif', fontWeight:500, transition:'all 0.2s' }}>
            🇱🇺 Luxembourg
          </button>
        </div>
      </nav>

      {/* ══ HERO ══════════════════════════════════════════════════════ */}
      <section style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'120px 24px 80px', position:'relative', overflow:'hidden' }}>
        {/* Background image */}
        <div style={{ position:'absolute', inset:0 }}>
          <img src={IMGS.hero} alt="" loading="eager"
            style={{ width:'100%', height:'100%', objectFit:'cover', opacity:0.1, filter:'grayscale(50%)' }} />
          <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at 50% 60%, rgba(0,212,255,0.08) 0%, transparent 70%)' }} />
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(to bottom, rgba(3,6,15,0.4) 0%, transparent 40%, rgba(3,6,15,0.7) 100%)' }} />
        </div>

        {/* Ghost CYBER text */}
        <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-55%)', fontFamily:'Bebas Neue', fontSize:'clamp(90px,17vw,240px)', color:'rgba(0,212,255,0.03)', letterSpacing:'0.1em', whiteSpace:'nowrap', pointerEvents:'none', userSelect:'none' }}>
          CYBER
        </div>

        <div style={{ position:'relative', zIndex:2, maxWidth:940, textAlign:'center', width:'100%' }}>
          {/* Live badge */}
          <div className="anim-up" style={{ display:'inline-flex', alignItems:'center', gap:8, background:'rgba(0,229,160,0.08)', border:'1px solid rgba(0,229,160,0.2)', borderRadius:100, padding:'6px 20px', marginBottom:32 }}>
            <div className="live-dot" />
            <span style={{ fontFamily:'JetBrains Mono', fontSize:11, color:'#00e5a0', letterSpacing:'0.1em' }}>
              MONITORING {(threats||THREATS_FALLBACK).length} ACTIVE THREATS · FRANCE & LUXEMBOURG
            </span>
          </div>

          {/* Headline */}
          <h1 className="anim-up-1" style={{ fontFamily:'Bebas Neue', fontSize:'clamp(46px,8.5vw,110px)', lineHeight:0.95, letterSpacing:'0.04em', marginBottom:26 }}>
            <span style={{ color:'#e8edf5' }}>EUROPE'S UNIFIED</span><br />
            <span className="grad-full">CYBER INTELLIGENCE</span><br />
            <span style={{ color:'#e8edf5' }}>COMMAND CENTER</span>
          </h1>

          <p className="anim-up-2" style={{ fontSize:'clamp(14px,1.8vw,18px)', color:'#4a5568', lineHeight:1.8, maxWidth:600, margin:'0 auto 46px', fontWeight:300 }}>
            Real-time advisories, victim helplines, AI-powered guidance, and live threat intelligence for France and Luxembourg — all in one platform.
          </p>

          {/* CTAs */}
          <div className="anim-up-3" style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap', marginBottom:72 }}>
            <button onClick={() => navigate('/')} className="btn-primary" style={{ fontSize:15, padding:'14px 34px', borderRadius:12 }}>
              Enter Platform →
            </button>
            <button onClick={() => navigate('/chatbot')} className="btn-ghost" style={{ fontSize:15, padding:'14px 34px', borderRadius:12 }}>
              🦙 Ask Llama AI
            </button>
          </div>

          {/* Stats */}
          <div className="anim-up-4" style={{ display:'flex', justifyContent:'center', flexWrap:'wrap', borderTop:'1px solid rgba(255,255,255,0.06)', paddingTop:40 }}>
            {[
              { to:12,  suffix:'',  label:'Active EU Threats',  color:'#ff3b6b' },
              { to:10,  suffix:'+', label:'Official Helplines', color:'#00d4ff' },
              { to:10,  suffix:'+', label:'Report Portals',     color:'#00e5a0' },
              { to:20,  suffix:'+', label:'Live Advisories',    color:'#f0a500' },
            ].map((s, i, arr) => (
              <div key={s.label} style={{ borderRight: i < arr.length-1 ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
                <Counter {...s} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ THREAT MAP — CENTERED ═════════════════════════════════════ */}
      <section style={{ padding:'60px 24px 80px', width:'100%', maxWidth:1200, margin:'0 auto' }}>

        {/* Section heading — centered */}
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:'rgba(255,59,107,0.1)', border:'1px solid rgba(255,59,107,0.2)', borderRadius:100, padding:'5px 16px', marginBottom:16 }}>
            <AlertTriangle size={11} color="#ff3b6b" />
            <span style={{ fontFamily:'JetBrains Mono', fontSize:10, color:'#ff3b6b', letterSpacing:'0.1em' }}>LIVE THREAT INTELLIGENCE</span>
          </div>
          <h2 style={{ fontFamily:'Bebas Neue', fontSize:'clamp(28px,4.5vw,52px)', color:'#e8edf5', letterSpacing:'0.04em', marginBottom:10 }}>
            EU Cyberspace Under Watch
          </h2>
          <p style={{ fontSize:14, color:'#4a5568', maxWidth:520, margin:'0 auto', lineHeight:1.65 }}>
            Hover any node for incident details. Data derived from CERT-FR, CIRCL, and ENISA article frequency — updated every hour.
          {threatMeta && <span style={{ display:'block', marginTop:6, fontFamily:'JetBrains Mono', fontSize:10, color:'#1e2535' }}>Last updated: {new Date(threatMeta.generated_at).toLocaleTimeString()} · {threatMeta.total_incidents} total incidents</span>}
          </p>
        </div>

        {/* Map + side panel side by side */}
        <div className="map-grid" style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:24, alignItems:'start' }}>
          {/* Map — takes the large left column */}
          <ThreatMap threats={threats} meta={threatMeta} />

          {/* Incidents panel */}
          <div className="threat-side" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:18, padding:'20px', position:'sticky', top:80 }}>
            <div style={{ fontFamily:'Bebas Neue', fontSize:17, color:'#e8edf5', letterSpacing:'0.07em', marginBottom:16, paddingBottom:10, borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
              TOP INCIDENTS
            </div>
            {[...(threats||THREATS_FALLBACK)].sort((a,b) => b.n - a.n).map(t => (
              <div key={t.id} style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 10px', borderRadius:10, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.05)', marginBottom:8 }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:SEV[t.sev].c, boxShadow:`0 0 6px ${SEV[t.sev].c}`, flexShrink:0 }} />
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:12, fontWeight:600, color:'#e8edf5', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{t.flag} {t.name}</div>
                  <div style={{ fontFamily:'JetBrains Mono', fontSize:9.5, color:'#4a5568' }}>{t.type}</div>
                </div>
                <div style={{ fontFamily:'JetBrains Mono', fontSize:12, color:SEV[t.sev].c, flexShrink:0, fontWeight:600 }}>{t.n}</div>
              </div>
            ))}
            <div style={{ marginTop:12, paddingTop:12, borderTop:'1px solid rgba(255,255,255,0.05)', fontFamily:'JetBrains Mono', fontSize:9, color:'#1e2535', textAlign:'center', letterSpacing:'0.08em' }}>
              CERT-FR · CIRCL · ENISA · EUROPOL
            </div>
          </div>
        </div>
      </section>

      {/* ══ CITY CARDS ════════════════════════════════════════════════ */}
      <section style={{ padding:'60px 24px 80px', maxWidth:1200, margin:'0 auto' }}>
        <div style={{ textAlign:'center', marginBottom:48 }}>
          <h2 style={{ fontFamily:'Bebas Neue', fontSize:'clamp(28px,5vw,54px)', color:'#e8edf5', letterSpacing:'0.04em', marginBottom:12 }}>
            SELECT YOUR REGION
          </h2>
          <p style={{ color:'#4a5568', fontSize:15, maxWidth:480, margin:'0 auto' }}>
            Full cyber intelligence dashboards tailored per country — advisories, helplines, portals, and AI guidance
          </p>
        </div>
        <div className="city-grid" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(380px,1fr))', gap:28 }}>
          <CityCard
            flag="🇫🇷" country="FRANCE" city="Paris" accent="#00d4ff"
            cityImg={IMGS.paris}
            certName="ANSSI / CERT-FR" certUrl="https://www.ssi.gouv.fr"
            tagline="Access France's comprehensive cyber threat database — real-time ANSSI advisories, Cybermalveillance guidance, PHAROS illegal content reporting, and verified emergency helplines."
            metrics={[{val:'5',label:'Helplines'},{val:'5',label:'Portals'},{val:'10+',label:'Advisories'},{val:'24/7',label:'Emergency'}]}
            onClick={() => navigate('/')}
          />
          <CityCard
            flag="🇱🇺" country="LUXEMBOURG" city="Luxembourg City" accent="#00e5a0"
            cityImg={IMGS.luxembourg}
            certName="CIRCL" certUrl="https://www.circl.lu"
            tagline="Luxembourg's cyber intelligence hub — CIRCL incident feeds, BEE SECURE awareness resources, CNPD data protection complaints, and Police Grand-Ducale reporting portals."
            metrics={[{val:'5',label:'Helplines'},{val:'5',label:'Portals'},{val:'10+',label:'Advisories'},{val:'24/7',label:'Emergency'}]}
            onClick={() => navigate('/')}
          />
        </div>
      </section>

      {/* ══ FEATURES — all with images ════════════════════════════════ */}
      <section style={{ padding:'60px 24px 80px', maxWidth:1200, margin:'0 auto' }}>
        <div style={{ textAlign:'center', marginBottom:48 }}>
          <h2 style={{ fontFamily:'Bebas Neue', fontSize:'clamp(28px,5vw,54px)', color:'#e8edf5', letterSpacing:'0.04em', marginBottom:12 }}>
            PLATFORM CAPABILITIES
          </h2>
          <p style={{ color:'#4a5568', fontSize:15, maxWidth:480, margin:'0 auto' }}>
            Every tool a cybercrime victim, researcher, or first responder needs
          </p>
        </div>
        <div className="feature-grid" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(300px,1fr))', gap:18 }}>
          <FeatureCard icon={Newspaper} img={IMGS.advisories} accent="#00d4ff" title="LIVE ADVISORIES"
            desc="Real-time threat advisories from ANSSI, CERT-FR and CIRCL Luxembourg. Filtered by type and sorted newest first."
            cta="Browse Advisories" onClick={() => navigate('/articles')} />
          <FeatureCard icon={Phone} img={IMGS.helplines} accent="#ff3b6b" title="EMERGENCY HELPLINES"
            desc="Verified emergency and support helplines with live availability badges. One tap to call — 24/7 emergency access."
            cta="View Helplines" onClick={() => navigate('/helplines')} />
          <FeatureCard icon={Globe} img={IMGS.portals} accent="#00e5a0" title="PORTAL MAPPER"
            desc="Tell us what happened — we instantly match you to the exact official reporting portal for your crime type."
            cta="Find Your Portal" onClick={() => navigate('/portals')} />
          <FeatureCard icon={MessageSquare} img={IMGS.ai} accent="#a78bfa" title="🦙 LLAMA AI GUIDE"
            desc="Powered by Meta Llama 3.3 70B via Groq. Step-by-step victim guidance, multilingual, fully anonymous sessions."
            cta="Chat Now" onClick={() => navigate('/chatbot')} />
          <FeatureCard icon={Eye} img={IMGS.threat} accent="#f0a500" title="THREAT INTELLIGENCE"
            desc="Live EU threat map aggregating incidents from 12 countries. Visual severity indicators and real-time CERT feeds." />
          <FeatureCard icon={Lock} img={IMGS.privacy} accent="#34d399" title="ZERO PII DESIGN"
            desc="No login required. No cookies. No personal data stored. Chatbot sessions are 100% anonymous. GDPR by design." />
        </div>
      </section>

      {/* ══ AI PROMO BANNER ══════════════════════════════════════════ */}
      <section style={{ padding:'40px 24px 60px', maxWidth:1200, margin:'0 auto' }}>
        <div className="ai-promo" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:0, borderRadius:24, overflow:'hidden', border:'1px solid rgba(124,58,237,0.22)' }}>
          {/* Left: image */}
          <div style={{ position:'relative', minHeight:380, overflow:'hidden' }}>
            <img src={IMGS.aiPromo} alt="AI" loading="lazy"
              style={{ width:'100%', height:'100%', objectFit:'cover', filter:'grayscale(15%) brightness(0.5)' }} />
            <div style={{ position:'absolute', inset:0, background:'linear-gradient(to right, rgba(3,6,15,0.2), rgba(3,6,15,0.5) 60%, #03060f 100%)' }} />
          </div>
          {/* Right: content */}
          <div style={{ padding:'52px 48px', background:'rgba(124,58,237,0.05)' }}>
            <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:'rgba(124,58,237,0.1)', border:'1px solid rgba(124,58,237,0.25)', borderRadius:100, padding:'5px 14px', marginBottom:22 }}>
              <span style={{ fontSize:14 }}>🦙</span>
              <span style={{ fontFamily:'JetBrains Mono', fontSize:10, color:'#a78bfa', letterSpacing:'0.1em' }}>META LLAMA 3.3 70B · GROQ</span>
            </div>
            <h2 style={{ fontFamily:'Bebas Neue', fontSize:'clamp(26px,3.5vw,44px)', color:'#e8edf5', letterSpacing:'0.04em', lineHeight:1.1, marginBottom:14 }}>
              AI-POWERED VICTIM SUPPORT
            </h2>
            <p style={{ fontSize:14, color:'#4a5568', lineHeight:1.7, marginBottom:28 }}>
              One of the world's most powerful open AI models guides you through your cybercrime situation — step-by-step, in English or French, completely free and anonymous.
            </p>
            <div style={{ display:'flex', flexDirection:'column', gap:9, marginBottom:30 }}>
              {['✅ Identifies your cybercrime type automatically','✅ Matches you to the correct reporting portal','✅ Step-by-step recovery guidance','✅ 100% anonymous — no data stored'].map(t => (
                <p key={t} style={{ fontSize:13, color:'#64748b' }}>{t}</p>
              ))}
            </div>
            <button onClick={() => navigate('/chatbot')} className="btn-primary" style={{ fontSize:15, padding:'13px 28px', background:'linear-gradient(135deg,#7c3aed,#4f46e5)', boxShadow:'0 8px 28px rgba(124,58,237,0.35)', color:'#fff' }}>
              🦙 Start Chatting →
            </button>
          </div>
        </div>
      </section>

      {/* ══ EMERGENCY CTA ════════════════════════════════════════════ */}
      <section style={{ padding:'20px 24px 100px', maxWidth:900, margin:'0 auto', textAlign:'center' }}>
        <div style={{ position:'relative', borderRadius:24, overflow:'hidden' }}>
          <img src={IMGS.emergency} alt="" loading="lazy"
            style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', opacity:0.15, filter:'grayscale(50%)' }} />
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(135deg, rgba(255,59,107,0.15), rgba(3,6,15,0.9))' }} />
          <div style={{ position:'relative', padding:'60px 48px', zIndex:1 }}>
            <div style={{ fontSize:48, marginBottom:14 }}>🚨</div>
            <h2 style={{ fontFamily:'Bebas Neue', fontSize:'clamp(26px,5vw,48px)', color:'#fff', letterSpacing:'0.04em', marginBottom:12 }}>
              VICTIM OF CYBERCRIME?
            </h2>
            <p style={{ color:'#4a5568', fontSize:15, marginBottom:34, lineHeight:1.7, maxWidth:500, margin:'0 auto 34px' }}>
              Don't face it alone. Get immediate guidance from our Llama AI or find emergency contacts right now.
            </p>
            <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
              <button onClick={() => navigate('/chatbot')} className="btn-primary" style={{ background:'linear-gradient(135deg,#ff3b6b,#cc1a44)', boxShadow:'0 8px 32px rgba(255,59,107,0.3)', fontSize:15, padding:'14px 28px', color:'#fff' }}>
                Get Immediate Help →
              </button>
              <button onClick={() => navigate('/helplines')} className="btn-ghost" style={{ borderColor:'rgba(255,59,107,0.3)', color:'#ff7096', fontSize:15, padding:'14px 28px' }}>
                📞 Emergency Numbers
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ══ FOOTER ═══════════════════════════════════════════════════ */}
      <footer style={{ borderTop:'1px solid rgba(255,255,255,0.05)', padding:'28px 48px', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:16 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <Shield size={15} color="#00d4ff" />
          <span style={{ fontFamily:'Bebas Neue', fontSize:13, color:'#4a5568', letterSpacing:'0.08em' }}>CYBERGUARD INTELLIGENCE PLATFORM — FR & LU</span>
        </div>
        <p style={{ fontFamily:'JetBrains Mono', fontSize:10, color:'#1e2535' }}>
          FOR GUIDANCE ONLY · IN EMERGENCIES CONTACT LOCAL AUTHORITIES
        </p>
      </footer>
    </div>
  )
}
