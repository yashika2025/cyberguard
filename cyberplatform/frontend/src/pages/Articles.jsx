import React, { useEffect, useState, useCallback } from 'react'
import { useRegion } from '../context/RegionContext'
import { fetchArticles } from '../utils/api'
import { ArticleCard, FilterBar, SkeletonCard, EmptyState, SectionHeader } from '../components/ui/Components'
import { Newspaper, RefreshCw, AlertCircle } from 'lucide-react'

const FILTERS = [
  { value:'all',       label:'All Types' },
  { value:'advisory',  label:'🚨 Advisory' },
  { value:'awareness', label:'✅ Awareness' },
  { value:'case',      label:'📁 Case Study' },
]

// Hero images per article type
const TYPE_IMGS = {
  advisory:  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1200&q=60',
  awareness: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=1200&q=60',
  case:      'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=1200&q=60',
  all:       'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&q=60',
}

export default function Articles() {
  const { region } = useRegion()
  const [articles, setArticles] = useState([])
  const [total,    setTotal]    = useState(0)
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(false)
  const [filter,   setFilter]   = useState('all')
  const [page,     setPage]     = useState(0)
  const [fetching, setFetching] = useState(false)
  const LIMIT = 18

  const load = useCallback((reset = false) => {
    const offset = reset ? 0 : page * LIMIT
    if (reset) { setLoading(true); setError(false) } else setFetching(true)
    fetchArticles(region.code, filter, LIMIT, offset)
      .then(r => {
        if (reset) { setArticles(r.data.items || []); setPage(1) }
        else { setArticles(p => [...p, ...(r.data.items || [])]); setPage(p => p + 1) }
        setTotal(r.data.total || 0)
      })
      .catch(() => setError(true))
      .finally(() => { setLoading(false); setFetching(false) })
  }, [region.code, filter, page])

  useEffect(() => { setArticles([]); setPage(0); setFilter('all') }, [region.code])
  useEffect(() => { load(true) }, [region.code, filter])

  const heroImg = TYPE_IMGS[filter] || TYPE_IMGS.all

  return (
    <div style={{ paddingBottom:48, animation:'fadeUp 0.5s ease both' }}>

      {/* Hero image banner */}
      <div style={{ position:'relative', height:160, overflow:'hidden', marginBottom:28 }}>
        <img src={heroImg} alt="" loading="lazy" onError={e => e.target.style.display='none'}
          style={{ width:'100%', height:'100%', objectFit:'cover', filter:'grayscale(30%) brightness(0.35)' }} />
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to bottom, transparent, rgba(3,6,15,0.95))' }} />
        <div style={{ position:'absolute', bottom:20, left:28, right:28, display:'flex', alignItems:'flex-end', justifyContent:'space-between' }}>
          <div>
            <h1 style={{ fontFamily:'Bebas Neue', fontSize:30, color:'#e8edf5', letterSpacing:'0.06em', lineHeight:1 }}>
              ADVISORIES & ARTICLES
            </h1>
            <p style={{ fontSize:11, color:'#4a5568', fontFamily:'JetBrains Mono', marginTop:4 }}>
              {loading ? 'Loading...' : `${total} items · ${region.flag} ${region.name} · Latest first`}
            </p>
          </div>
          <button onClick={() => load(true)} disabled={loading}
            style={{ display:'flex', alignItems:'center', gap:6, padding:'8px 14px', borderRadius:8, background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', color:'#4a5568', fontSize:12, cursor:'pointer', fontFamily:'JetBrains Mono', backdropFilter:'blur(8px)' }}>
            <RefreshCw size={11} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
          </button>
        </div>
      </div>

      <div style={{ padding:'0 28px' }}>

        {/* Error banner */}
        {error && (
          <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 16px', borderRadius:10, background:'rgba(255,59,107,0.08)', border:'1px solid rgba(255,59,107,0.2)', marginBottom:20 }}>
            <AlertCircle size={14} color="#ff3b6b" />
            <span style={{ fontSize:12, color:'#ff7096' }}>Could not reach backend. Check that the server is running, then refresh.</span>
            <button onClick={() => load(true)} style={{ marginLeft:'auto', fontSize:11, color:'#ff7096', background:'transparent', border:'none', cursor:'pointer', textDecoration:'underline' }}>Retry</button>
          </div>
        )}

        <div style={{ marginBottom:20 }}>
          <FilterBar options={FILTERS} selected={filter} onChange={v => { setFilter(v); setPage(0) }} />
        </div>

        {loading ? (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px,1fr))', gap:14 }}>
            {Array(9).fill(0).map((_,i) => <SkeletonCard key={i} />)}
          </div>
        ) : articles.length === 0 ? (
          <EmptyState icon={Newspaper} title="NO ARTICLES YET"
            message="The scraper runs on first startup and populates this section. Try refreshing or selecting a different filter." />
        ) : (
          <>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px,1fr))', gap:14 }}>
              {articles.map(a => <ArticleCard key={a.id} article={a} />)}
            </div>
            {articles.length < total && (
              <div style={{ textAlign:'center', marginTop:32 }}>
                <button onClick={() => load(false)} disabled={fetching} className="btn-ghost" style={{ padding:'12px 32px' }}>
                  {fetching ? 'Loading...' : `Load More (${total - articles.length} remaining)`}
                </button>
              </div>
            )}
          </>
        )}
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}
