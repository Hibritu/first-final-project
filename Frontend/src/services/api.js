import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept-Language': localStorage.getItem('i18nextLng') || 'en',
  },
})

// Add token to requests if available
const token = localStorage.getItem('token')
if (token) {
  api.defaults.headers.common['Authorization'] = `Bearer ${token}`
}

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Update Accept-Language header when language changes
api.interceptors.request.use(
  (config) => {
    const currentLang = localStorage.getItem('i18nextLng') || 'en'
    config.headers['Accept-Language'] = currentLang
    return config
  },
  (error) => Promise.reject(error)
)

export default api

