import React, { createContext, useContext, useState, useEffect } from 'react'

const RegionContext = createContext(null)

const REGIONS = [
  { code: 'FR', name: 'France', flag: '🇫🇷', language: 'fr' },
  { code: 'LU', name: 'Luxembourg', flag: '🇱🇺', language: 'fr' },
]

export function RegionProvider({ children }) {
  const [region, setRegionState] = useState(() => {
    const saved = localStorage.getItem('selectedRegion')
    if (saved) {
      const found = REGIONS.find(r => r.code === saved)
      if (found) return found
    }
    // Auto-detect from browser language
    const lang = navigator.language || ''
    if (lang.startsWith('fr-LU')) return REGIONS[1]
    return REGIONS[0] // default France
  })

  const setRegion = (regionOrCode) => {
    const r = typeof regionOrCode === 'string'
      ? REGIONS.find(x => x.code === regionOrCode)
      : regionOrCode
    if (r) {
      setRegionState(r)
      localStorage.setItem('selectedRegion', r.code)
    }
  }

  return (
    <RegionContext.Provider value={{ region, setRegion, regions: REGIONS }}>
      {children}
    </RegionContext.Provider>
  )
}

export function useRegion() {
  const ctx = useContext(RegionContext)
  if (!ctx) throw new Error('useRegion must be used within RegionProvider')
  return ctx
}
