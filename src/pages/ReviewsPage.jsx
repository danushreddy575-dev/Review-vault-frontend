import { useState, useEffect } from 'react'
import ReviewCard from '../components/ReviewCard'
import ReviewForm from '../components/ReviewForm'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { productService } from '../services/productService'
import { reviewService } from '../services/reviewService'

const FILTERS = [
  { label:'All', value:'all' },
  { label:'5 star', value:5 },
  { label:'4 star', value:4 },
  { label:'3 star', value:3 },
  { label:'1-2 star', value:'low' },
]

export default function ReviewsPage() {
  const [products, setProducts] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('newest')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const { user, isAdmin } = useAuth()
  const { toast } = useToast()

  const productMap = Object.fromEntries(products.map(product => [product.id, product]))

  const load = async () => {
    setLoading(true)
    try {
      const productList = await productService.getAll()
      const results = await Promise.all(productList.map(product => reviewService.getByProduct(product.id)))
      setProducts(productList)
      setReviews(results.flat())
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleCreate = async data => {
    await reviewService.create(data)
    toast('Review submitted! Pending admin approval.', 'success')
    setShowForm(false)
    load()
  }

  const handleUpdate = async data => {
    await reviewService.update(editing.id, { ...data, productId: editing.productId })
    toast('Review updated.', 'success')
    setEditing(null)
    load()
  }

  const handleDelete = async id => {
    if (!confirm('Delete this review?')) return
    await reviewService.delete(id)
    toast('Deleted.', 'info')
    load()
  }

  const shown = reviews
    .filter(r => filter === 'all' ? true : filter === 'low' ? r.rating <= 2 : r.rating === filter)
    .filter(r => !search || [r.title, r.content, r.username, productMap[r.productId]?.name].some(s => s?.toLowerCase().includes(search.toLowerCase())))
    .sort((a, b) => sort === 'highest' ? b.rating - a.rating : sort === 'lowest' ? a.rating - b.rating : new Date(b.createdAt) - new Date(a.createdAt))

  return (
    <>
      <div className="page-header">
        <div className="container">
          <div className="page-header-eyebrow">Community</div>
          <h1>All Reviews</h1>
          <p>Approved reviews from our community.</p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div style={{ display:'flex', gap:12, marginBottom:20, flexWrap:'wrap', alignItems:'center' }}>
            <input
              className="form-input"
              style={{ flex:'1 1 220px', maxWidth:300 }}
              placeholder="Search reviews..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <select className="form-select" style={{ width:'auto' }} value={sort} onChange={e => setSort(e.target.value)}>
              <option value="newest">Newest First</option>
              <option value="highest">Highest Rated</option>
              <option value="lowest">Lowest Rated</option>
            </select>
            {user && (
              <button className="btn btn-primary" style={{ marginLeft:'auto' }} onClick={() => { setShowForm(!showForm); setEditing(null) }}>
                {showForm ? 'Cancel' : '+ Write a Review'}
              </button>
            )}
          </div>

          <div className="filter-bar">
            <span className="filter-label">Filter:</span>
            {FILTERS.map(f => (
              <button key={f.value} className={`filter-chip ${filter === f.value ? 'active' : ''}`} onClick={() => setFilter(f.value)}>
                {f.label}
              </button>
            ))}
          </div>

          {showForm && (
            <div style={{ marginBottom:36 }}>
              <ReviewForm products={products} onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
            </div>
          )}

          {editing && (
            <div className="modal-overlay" onClick={() => setEditing(null)}>
              <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <span style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'1.2rem' }}>Edit Review</span>
                  <button className="modal-close" onClick={() => setEditing(null)}>X</button>
                </div>
                <ReviewForm initialData={editing} products={products} onSubmit={handleUpdate} onCancel={() => setEditing(null)} />
              </div>
            </div>
          )}

          {!loading && <p style={{ color:'var(--muted)', fontSize:'0.85rem', marginBottom:20 }}>Showing {shown.length} of {reviews.length} reviews</p>}

          {loading && <div className="spinner-wrap"><div className="spinner" /><div className="spinner-text">Loading...</div></div>}

          {!loading && shown.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">Search</div>
              <div className="empty-title">No reviews match</div>
              <div className="empty-subtitle">Try adjusting your filters.</div>
            </div>
          )}

          {!loading && shown.length > 0 && (
            <div className="reviews-grid">
              {shown.map((r, i) => (
                <div key={r.id} style={{ animationDelay:`${i * 0.05}s` }}>
                  <ReviewCard
                    review={r}
                    showProduct
                    productMap={productMap}
                    onEdit={(user?.username === r.username || isAdmin) ? setEditing : undefined}
                    onDelete={(user?.username === r.username || isAdmin) ? handleDelete : undefined}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
