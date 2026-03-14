import axios from 'axios'
const api = axios.create({ baseURL: '/api' })
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})
api.interceptors.response.use(
  res => res.data,
  err => {
    if (err.response?.status === 401) { localStorage.clear(); window.location.href = '/login' }
    return Promise.reject(new Error(err.response?.data?.message || 'Request failed'))
  }
)
export default api
