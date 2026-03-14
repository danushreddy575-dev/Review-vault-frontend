import api from './api'
export const reviewService = {
  getByProduct:  pid      => api.get(`/reviews/product/${pid}`),
  getStats:      pid      => api.get(`/reviews/product/${pid}/stats`),
  getMyReviews:  ()       => api.get('/reviews/my'),
  create:        data     => api.post('/reviews', data),
  update:        (id, d)  => api.put(`/reviews/${id}`, d),
  delete:        id       => api.delete(`/reviews/${id}`),
}
