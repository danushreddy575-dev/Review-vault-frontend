import api from './api'
export const authService = {
  register: d => api.post('/auth/register', d),
  login:    d => api.post('/auth/login', d),
  getMe:    () => api.get('/users/me'),
}
