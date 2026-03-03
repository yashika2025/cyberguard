import React from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { RegionProvider } from './context/RegionContext'
import Sidebar from './components/layout/Sidebar'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Articles from './pages/Articles'
import Helplines from './pages/Helplines'
import Portals from './pages/Portals'
import Chatbot from './pages/Chatbot'
import Privacy from './pages/Privacy'
import { ErrorBoundary } from './components/ui/ErrorBoundary'

function AppShell() {
  const { pathname } = useLocation()
  if (pathname === '/home') return <Landing />
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ flex: 1, overflowY: 'auto', paddingTop: '56px' }} className="main-content">
        <style>{`@media(min-width:1025px){ .main-content { padding-top: 0 !important; } }`}</style>
        <ErrorBoundary>
          <Routes>
            <Route path="/"          element={<Dashboard />} />
            <Route path="/articles"  element={<Articles />} />
            <Route path="/helplines" element={<Helplines />} />
            <Route path="/portals"   element={<Portals />} />
            <Route path="/chatbot"   element={<Chatbot />} />
            <Route path="/privacy"   element={<Privacy />} />
          </Routes>
        </ErrorBoundary>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <RegionProvider>
        <Routes>
          <Route path="/home" element={<Landing />} />
          <Route path="/*"    element={<AppShell />} />
        </Routes>
      </RegionProvider>
    </BrowserRouter>
  )
}
