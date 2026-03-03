import React, { useEffect, useState } from 'react'
import { useRegion } from '../context/RegionContext'
import { fetchHelplines } from '../utils/api'
import { HelplineCard, SkeletonCard, EmptyState, SectionHeader } from '../components/ui/Components'
import { Phone, AlertTriangle, AlertCircle, Shield } from 'lucide-react'

const HERO_IMG = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&q=65'

export default function Helplines() {
  const { region } = useRegion()
  const [helplines, setHelplines] = useState([])
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState(false)

  useEffect(() => {
    setLoading(true); setError(false)
    fetchHelplines(region.code)
      .then(r => setHelplines(r.data.items || []))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [region.code])

  const emergency = helplines.filter(h => h.is_emergency)
  const support   = helplines.filter(h => !h.is_emergency)

  return (
    <div style={{ paddingBottom:48, animation:'fadeUp 0.5s ease both' }}>

      {/* Hero banner */}
      <div style={{ position:'relative', height:160, overflow:'hidden', marginBottom:28 }}>
        <img src={HERO_IMG} alt="" loading="lazy" onError={e => e.target.style.display='none'}
          style={{ width:'100%', height:'100%', objectFit:'cover', filter:'grayscale(20%) brightness(0.35)' }} />
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to bottom, transparent, rgba(3,6,15,0.95))' }} />
        <div style={{ position:'absolute', bottom:20, left:28 }}>
          <h1 style={{ fontFamily:'Bebas Neue', fontSize:30, color:'#e8edf5', letterSpacing:'0.06em', lineHeight:1 }}>
            HELPLINES & EMERGENCY CONTACTS
          </h1>
          <p style={{ fontSize:11, color:'#4a5568', fontFamily:'JetBrains Mono', marginTop:4 }}>
            {region.flag} {region.name} · Verified official contacts
          </p>
        </div>
      </div>

      <div style={{ padding:'0 28px' }}>

        {/* Error */}
        {error && (
          <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 16px', borderRadius:10, background:'rgba(255,59,107,0.08)', border:'1px solid rgba(255,59,107,0.2)', marginBottom:20 }}>
            <AlertCircle size={14} color="#ff3b6b" />
            <span style={{ fontSize:12, color:'#ff7096' }}>Could not load helplines. Check the backend is running.</span>
          </div>
        )}

        {/* Emergency 999 banner */}
        <div style={{ display:'flex', alignItems:'center', gap:14, padding:'16px 20px', borderRadius:14, background:'linear-gradient(135deg,rgba(255,59,107,0.12),transparent)', border:'1px solid rgba(255,59,107,0.25)', marginBottom:28 }}>
          <div style={{ width:40, height:40, borderRadius:12, background:'rgba(255,59,107,0.15)', border:'1px solid rgba(255,59,107,0.3)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <AlertTriangle size={18} color="#ff3b6b" />
          </div>
          <div>
            <p style={{ fontSize:13, fontWeight:600, color:'#ff7096', marginBottom:3 }}>Immediate danger? Call emergency services now</p>
            <p style={{ fontSize:12, color:'#4a5568' }}>
              {region.code === 'FR'
                ? <><strong style={{ color:'#ff7096', fontFamily:'JetBrains Mono' }}>17</strong> Police · <strong style={{ color:'#ff7096', fontFamily:'JetBrains Mono' }}>15</strong> Medical · <strong style={{ color:'#ff7096', fontFamily:'JetBrains Mono' }}>112</strong> EU Emergency</>
                : <><strong style={{ color:'#ff7096', fontFamily:'JetBrains Mono' }}>113</strong> Police · <strong style={{ color:'#ff7096', fontFamily:'JetBrains Mono' }}>112</strong> EU Emergency · <strong style={{ color:'#ff7096', fontFamily:'JetBrains Mono' }}>8002 1234</strong> BEE SECURE</>
              }
            </p>
          </div>
        </div>

        {loading ? (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:16 }}>
            {Array(5).fill(0).map((_,i) => <SkeletonCard key={i} />)}
          </div>
        ) : helplines.length === 0 ? (
          <EmptyState icon={Phone} title="NO HELPLINES FOUND" message="Data will be available after initial setup." />
        ) : (
          <>
            {emergency.length > 0 && (
              <div style={{ marginBottom:28 }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
                  <div style={{ width:3, height:16, borderRadius:2, background:'#ff3b6b' }} />
                  <span style={{ fontFamily:'JetBrains Mono', fontSize:11, color:'#ff3b6b', letterSpacing:'0.1em' }}>EMERGENCY LINES</span>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:14 }}>
                  {emergency.map(h => <HelplineCard key={h.id} helpline={h} />)}
                </div>
              </div>
            )}
            {support.length > 0 && (
              <div style={{ marginBottom:28 }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
                  <div style={{ width:3, height:16, borderRadius:2, background:'#00d4ff' }} />
                  <span style={{ fontFamily:'JetBrains Mono', fontSize:11, color:'#00d4ff', letterSpacing:'0.1em' }}>SUPPORT & GUIDANCE</span>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:14 }}>
                  {support.map(h => <HelplineCard key={h.id} helpline={h} />)}
                </div>
              </div>
            )}
          </>
        )}

        {/* Disclaimer + Privacy */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginTop:16 }}>
          <div style={{ padding:'14px 16px', borderRadius:12, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)', fontSize:11, color:'#1e2535', fontFamily:'JetBrains Mono', lineHeight:1.6 }}>
            ⚠ DISCLAIMER: Helpline data is verified at deployment. Always confirm with official sources before use.
          </div>
          <div style={{ padding:'14px 16px', borderRadius:12, background:'rgba(0,229,160,0.04)', border:'1px solid rgba(0,229,160,0.12)', display:'flex', alignItems:'center', gap:10 }}>
            <Shield size={14} color="#00e5a0" />
            <span style={{ fontSize:11, color:'#00e5a0', fontFamily:'JetBrains Mono', lineHeight:1.6 }}>
              NO PERSONAL DATA COLLECTED · GDPR COMPLIANT
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
