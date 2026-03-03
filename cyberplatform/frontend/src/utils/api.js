import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: BASE,
  timeout: 15000,
})

// Retry failed requests once after 1s (handles brief backend startup delay)
api.interceptors.response.use(
  res => res,
  async err => {
    const config = err.config
    if (!config || config._retry) return Promise.reject(err)
    if (err.code === 'ECONNABORTED' || (err.response?.status >= 500)) {
      config._retry = true
      await new Promise(r => setTimeout(r, 1000))
      return api(config)
    }
    return Promise.reject(err)
  }
)

export const fetchDashboard  = (region)              => api.get(`/api/dashboard?region=${region}`)
export const fetchArticles   = (region, type, limit=50, offset=0) => {
  const p = new URLSearchParams({ region, limit, offset })
  if (type && type !== 'all') p.set('article_type', type)
  return api.get(`/api/articles?${p}`)
}
export const fetchHelplines  = (region)              => api.get(`/api/helplines?region=${region}`)
export const fetchPortals    = (region, useCase)     => {
  const p = new URLSearchParams({ region })
  if (useCase) p.set('use_case', useCase)
  return api.get(`/api/portals?${p}`)
}
export const sendChatMessage = (payload)             => api.post('/api/chatbot', payload)
export const fetchRegions    = ()                    => api.get('/api/regions')
export const fetchThreats    = ()                    => api.get('/api/threats')

export default api
