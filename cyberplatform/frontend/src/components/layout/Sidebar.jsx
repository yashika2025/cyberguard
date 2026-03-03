import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useRegion } from '../../context/RegionContext'
import { LayoutDashboard, Newspaper, Phone, Globe, MessageSquare, ChevronDown, Shield, Menu, X, Home, ChevronRight, Lock } from 'lucide-react'

const NAV = [
  { to: '/home', icon: Home, label: 'Home' },
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/articles', icon: Newspaper, label: 'Advisories' },
  { to: '/helplines', icon: Phone, label: 'Helplines' },
  { to: '/portals', icon: Globe, label: 'Portals' },
  { to: '/chatbot', icon: MessageSquare, label: 'AI Assistant' },
  { to: '/privacy', icon: Lock, label: 'Privacy Policy' },
]

function SidebarContent({ onClose }) {
  const { region, setRegion, regions } = useRegion()
  const [regionOpen, setRegionOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '0' }}>
      {/* Logo */}
      <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #00d4ff, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(0,212,255,0.3)', flexShrink: 0 }}>
            <Shield size={17} color="white" />
          </div>
          <div>
            <div style={{ fontFamily: 'Bebas Neue', fontSize: 17, color: '#e8edf5', letterSpacing: '0.1em', lineHeight: 1 }}>CYBERGUARD</div>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#4a5568', letterSpacing: '0.12em' }}>INTELLIGENCE PLATFORM</div>
          </div>
        </div>
      </div>

      {/* Region selector */}
      <div style={{ padding: '16px 14px 8px' }}>
        <div style={{ fontSize: 9, color: '#4a5568', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8, paddingLeft: 4, fontFamily: 'JetBrains Mono' }}>Region</div>
        <button onClick={() => setRegionOpen(o => !o)} style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 12px', borderRadius: 10, cursor: 'pointer',
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
          color: '#e8edf5', fontFamily: 'Outfit, sans-serif', fontSize: 13, fontWeight: 500,
          transition: 'all 0.2s',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 18 }}>{region.flag}</span>
            <span>{region.name}</span>
          </div>
          <ChevronDown size={13} color="#4a5568" style={{ transform: regionOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
        </button>

        {regionOpen && (
          <div style={{ marginTop: 4, borderRadius: 10, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(3,6,15,0.95)' }}>
            {regions.map(r => (
              <button key={r.code} onClick={() => { setRegion(r); setRegionOpen(false) }} style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 8,
                padding: '10px 12px', cursor: 'pointer', background: region.code === r.code ? 'rgba(0,212,255,0.08)' : 'transparent',
                border: 'none', color: region.code === r.code ? '#00d4ff' : '#4a5568',
                fontSize: 13, fontFamily: 'Outfit, sans-serif', transition: 'all 0.15s',
              }}>
                <span style={{ fontSize: 16 }}>{r.flag}</span>
                <span>{r.name}</span>
                {region.code === r.code && <ChevronRight size={12} style={{ marginLeft: 'auto' }} />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '8px 14px', overflowY: 'auto' }}>
        <div style={{ fontSize: 9, color: '#4a5568', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8, paddingLeft: 4, fontFamily: 'JetBrains Mono' }}>Navigation</div>
        {NAV.map(({ to, icon: Icon, label, end }) => (
          <NavLink key={to} to={to} end={end}
            onClick={onClose}
            className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '9px 12px', marginBottom: 3, textDecoration: 'none',
              color: isActive ? '#00d4ff' : '#4a5568', fontSize: 13, fontWeight: 500,
              fontFamily: 'Outfit, sans-serif',
              background: isActive ? 'rgba(0,212,255,0.08)' : 'transparent',
              border: isActive ? '1px solid rgba(0,212,255,0.18)' : '1px solid transparent',
              borderRadius: 10, transition: 'all 0.2s',
            })}>
            <Icon size={15} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Live status footer */}
      <div style={{ padding: '12px 14px 20px' }}>
        <div style={{ background: 'rgba(0,229,160,0.06)', border: '1px solid rgba(0,229,160,0.15)', borderRadius: 10, padding: '12px 14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <div className="live-dot" style={{ width: 6, height: 6 }} />
            <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#00e5a0', letterSpacing: '0.08em' }}>DATA LIVE</span>
          </div>
          <div style={{ fontSize: 11, color: '#4a5568' }}>Refreshed every 6 hours</div>
          <div style={{ fontSize: 10, color: '#1e2535', marginTop: 4, fontFamily: 'JetBrains Mono' }}>⚠ Guidance only</div>
        </div>
      </div>
    </div>
  )
}

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  const sidebarStyle = {
    width: 220, background: 'rgba(3,6,15,0.98)',
    borderRight: '1px solid rgba(255,255,255,0.05)',
    backdropFilter: 'blur(24px)',
  }

  return (
    <>
      {/* Desktop */}
      <aside style={{ ...sidebarStyle, display: 'none', flexDirection: 'column', minHeight: '100vh', position: 'sticky', top: 0 }}
        className="lg-sidebar">
        <style>{`.lg-sidebar { display: flex !important; } @media(max-width:1024px){ .lg-sidebar { display: none !important; } }`}</style>
        <SidebarContent onClose={() => {}} />
      </aside>

      {/* Mobile header */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', background: 'rgba(3,6,15,0.95)', borderBottom: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)' }}
        className="mobile-header">
        <style>{`.mobile-header { display: flex; } @media(min-width:1025px){ .mobile-header { display: none !important; } }`}</style>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg,#00d4ff,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={14} color="white" />
          </div>
          <span style={{ fontFamily: 'Bebas Neue', fontSize: 15, color: '#e8edf5', letterSpacing: '0.1em' }}>CYBERGUARD</span>
        </div>
        <button onClick={() => setMobileOpen(o => !o)} style={{ background: 'none', border: 'none', color: '#4a5568', cursor: 'pointer' }}>
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 40, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }} onClick={() => setMobileOpen(false)}>
          <aside style={{ ...sidebarStyle, width: 260, height: '100%' }} onClick={e => e.stopPropagation()}>
            <div style={{ paddingTop: 56 }}>
              <SidebarContent onClose={() => setMobileOpen(false)} />
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
