import api from './api'
export const adminService = {
  getStats:      ()         => api.get('/admin/stats'),
  getUsers:      ()         => api.get('/admin/users'),
  toggleUser:    id         => api.patch(`/admin/users/${id}/toggle`),
  changeRole:    (id, role) => api.patch(`/admin/users/${id}/role?role=${role}`),
  getProducts:   ()         => api.get('/admin/products'),
  createProduct: data       => api.post('/admin/products', data),
  getReviews:    ()         => api.get('/admin/reviews'),
  getByStatus:   s          => api.get(`/admin/reviews/status/${s}`),
  approve:       id         => api.patch(`/admin/reviews/${id}/approve`),
  reject:        id         => api.patch(`/admin/reviews/${id}/reject`),
  deleteReview:  id         => api.delete(`/admin/reviews/${id}`),
}
