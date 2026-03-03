import React from 'react'
import { ExternalLink, Clock, AlertTriangle, CheckCircle, Phone } from 'lucide-react'

/* ── Article Badge ─────────────────────── */
export function ArticleBadge({ type }) {
  const map = { advisory: 'badge-advisory', awareness: 'badge-awareness', case: 'badge-case' }
  const labels = { advisory: 'Advisory', awareness: 'Awareness', case: 'Case' }
  return <span className={map[type] || 'badge-advisory'}>{labels[type] || 'Advisory'}</span>
}

/* ── Article Card ──────────────────────── */
export function ArticleCard({ article }) {
  const timeAgo = (d) => {
    if (!d) return ''
    const s = (Date.now() - new Date(d)) / 1000
    if (s < 3600) return `${Math.floor(s/60)}m ago`
    if (s < 86400) return `${Math.floor(s/3600)}h ago`
    if (s < 604800) return `${Math.floor(s/86400)}d ago`
    return new Date(d).toLocaleDateString()
  }
  return (
    <a href={article.url} target="_blank" rel="noopener noreferrer"
      className="article-card"
      style={{ display: 'block', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '18px', textDecoration: 'none' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <ArticleBadge type={article.article_type} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#4a5568', fontSize: 11, fontFamily: 'JetBrains Mono' }}>
          <Clock size={10} />
          {timeAgo(article.published_at)}
        </div>
      </div>
      <h3 style={{ fontSize: 13.5, fontWeight: 600, color: '#c8d4e0', lineHeight: 1.5, marginBottom: 8, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {article.title}
      </h3>
      {article.summary && <p style={{ fontSize: 12, color: '#4a5568', lineHeight: 1.55, marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{article.summary}</p>}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 11, color: '#1e2535', fontFamily: 'JetBrains Mono' }}>{article.source}</span>
        <ExternalLink size={12} color="#4a5568" />
      </div>
    </a>
  )
}

/* ── Helpline Card ─────────────────────── */
export function HelplineCard({ helpline }) {
  const em = helpline.is_emergency
  return (
    <div className={`glass ${em ? 'card-emergency' : ''}`} style={{ padding: '22px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          {em ? <AlertTriangle size={14} color="#ff3b6b" /> : <CheckCircle size={14} color="#00d4ff" />}
          <span style={{ fontSize: 11, borderRadius: 100, padding: '2px 10px', background: em ? 'rgba(255,59,107,0.12)' : 'rgba(0,212,255,0.1)', color: em ? '#ff7096' : '#00d4ff', border: `1px solid ${em ? 'rgba(255,59,107,0.25)' : 'rgba(0,212,255,0.2)'}`, fontWeight: 500 }}>
            {em ? 'Emergency' : 'Support'}
          </span>
        </div>
        <span style={{ fontSize: 11, borderRadius: 100, padding: '2px 10px', background: helpline.availability === '24/7' ? 'rgba(0,229,160,0.1)' : 'rgba(240,165,0,0.1)', color: helpline.availability === '24/7' ? '#00e5a0' : '#f0a500', border: `1px solid ${helpline.availability === '24/7' ? 'rgba(0,229,160,0.2)' : 'rgba(240,165,0,0.2)'}` }}>
          {helpline.availability}
        </span>
      </div>
      <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 18, color: '#e8edf5', letterSpacing: '0.04em', marginBottom: 6 }}>{helpline.name}</h3>
      <p style={{ fontSize: 12.5, color: '#4a5568', lineHeight: 1.6, marginBottom: 16 }}>{helpline.purpose}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {helpline.phone && (
          <a href={`tel:${helpline.phone.replace(/\s/g,'')}`}
            style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', color: em ? '#ff7096' : '#00d4ff', fontFamily: 'JetBrains Mono', fontSize: 16, fontWeight: 500 }}>
            <Phone size={14} /> {helpline.phone}
          </a>
        )}
        {helpline.email && <a href={`mailto:${helpline.email}`} style={{ fontSize: 12, color: '#4a5568', textDecoration: 'none' }}>✉ {helpline.email}</a>}
        {helpline.website && (
          <a href={helpline.website} target="_blank" rel="noopener noreferrer"
            style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#4a5568', textDecoration: 'none' }}>
            <ExternalLink size={11} /> Visit website
          </a>
        )}
      </div>
    </div>
  )
}

/* ── Portal Card ───────────────────────── */
export function PortalCard({ portal }) {
  const icons = { shield:'🛡️', flag:'🚩', 'help-circle':'❓', mail:'✉️', lock:'🔒', 'alert-triangle':'⚠️', globe:'🌐' }
  return (
    <div className="glass portal-card" style={{ padding: '22px' }}>
      <div style={{ display: 'flex', alignItems: 'start', gap: 14, marginBottom: 14 }}>
        <div style={{ fontSize: 28, lineHeight: 1 }}>{icons[portal.icon] || '🔗'}</div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 17, color: '#e8edf5', letterSpacing: '0.04em' }}>{portal.name}</h3>
            {portal.is_official && <span style={{ fontSize: 10, background: 'rgba(0,229,160,0.1)', color: '#00e5a0', border: '1px solid rgba(0,229,160,0.2)', borderRadius: 100, padding: '1px 8px' }}>✓ Official</span>}
          </div>
        </div>
      </div>
      <p style={{ fontSize: 12.5, color: '#4a5568', lineHeight: 1.6, marginBottom: 14 }}>{portal.description}</p>
      {portal.use_cases?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 16 }}>
          {portal.use_cases.map(uc => (
            <span key={uc} style={{ fontSize: 10, background: 'rgba(0,212,255,0.07)', color: '#00a8cc', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 100, padding: '2px 9px' }}>
              {uc.replace(/_/g,' ')}
            </span>
          ))}
        </div>
      )}
      <a href={portal.url} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ display: 'block', textAlign: 'center', textDecoration: 'none', fontSize: 13, padding: '9px 16px' }}>
        Open Portal →
      </a>
    </div>
  )
}

/* ── Skeleton ──────────────────────────── */
export function SkeletonCard() {
  return (
    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '18px' }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <div className="shimmer" style={{ height: 20, width: 64, borderRadius: 100 }} />
        <div className="shimmer" style={{ height: 20, width: 48, borderRadius: 100, marginLeft: 'auto' }} />
      </div>
      <div className="shimmer" style={{ height: 14, width: '100%', borderRadius: 6, marginBottom: 8 }} />
      <div className="shimmer" style={{ height: 14, width: '80%', borderRadius: 6, marginBottom: 12 }} />
      <div className="shimmer" style={{ height: 11, width: '40%', borderRadius: 6 }} />
    </div>
  )
}

export function SkeletonLine({ style }) {
  return <div className="shimmer" style={{ height: 16, borderRadius: 6, ...style }} />
}

/* ── Empty State ───────────────────────── */
export function EmptyState({ icon: Icon, title, message }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 24px', textAlign: 'center' }}>
      <div style={{ width: 64, height: 64, borderRadius: 18, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
        <Icon size={28} color="#4a5568" />
      </div>
      <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 22, color: '#4a5568', letterSpacing: '0.06em', marginBottom: 10 }}>{title}</h3>
      <p style={{ fontSize: 13, color: '#1e2535', maxWidth: 300, lineHeight: 1.6 }}>{message}</p>
    </div>
  )
}

/* ── Filter Pills ──────────────────────── */
export function FilterBar({ options, selected, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {options.map(o => (
        <button key={o.value} onClick={() => onChange(o.value)}
          className={`pill ${selected === o.value ? 'active' : ''}`}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/* ── Section Header ────────────────────── */
export function SectionHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 28 }}>
      <div>
        <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 32, color: '#e8edf5', letterSpacing: '0.06em', lineHeight: 1 }}>{title}</h2>
        {subtitle && <p style={{ fontSize: 13, color: '#4a5568', marginTop: 6 }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

/* ── Stat Card ─────────────────────────── */
export function StatCard({ label, value, icon: Icon, color = 'cyan', subtitle }) {
  const tops = { cyan: 'stat-top-cyan', red: 'stat-top-red', green: 'stat-top-green', gold: 'stat-top-gold' }
  const iconColors = { cyan: '#00d4ff', red: '#ff3b6b', green: '#00e5a0', gold: '#f0a500' }
  const ic = iconColors[color] || '#00d4ff'

  return (
    <div className={`glass-static ${tops[color] || 'stat-top-cyan'}`} style={{ padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: `${ic}18`, border: `1px solid ${ic}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={16} color={ic} />
        </div>
      </div>
      <div style={{ fontFamily: 'Bebas Neue', fontSize: 38, color: '#e8edf5', letterSpacing: '0.04em', lineHeight: 1, marginBottom: 4 }}>
        {value ?? <div className="shimmer" style={{ height: 36, width: 60, borderRadius: 6 }} />}
      </div>
      <div style={{ fontSize: 12, color: '#4a5568' }}>{label}</div>
      {subtitle && <div style={{ fontSize: 10, color: '#1e2535', marginTop: 3, fontFamily: 'JetBrains Mono' }}>{subtitle}</div>}
    </div>
  )
}
