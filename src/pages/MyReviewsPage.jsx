import { useState, useEffect } from 'react'
import ReviewCard from '../components/ReviewCard'
import ReviewForm from '../components/ReviewForm'
import { useToast } from '../context/ToastContext'
import { productService } from '../services/productService'
import { reviewService } from '../services/reviewService'

export default function MyReviewsPage() {
  const [products, setProducts] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const { toast } = useToast()

  const productMap = Object.fromEntries(products.map(product => [product.id, product]))

  const load = async () => {
    setLoading(true)
    try {
      const [myReviews, productList] = await Promise.all([
        reviewService.getMyReviews(),
        productService.getAll(),
      ])
      setReviews(myReviews)
      setProducts(productList)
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
    toast('Submitted! Pending approval.', 'success')
    setShowForm(false)
    load()
  }

  const handleUpdate = async data => {
    await reviewService.update(editing.id, { ...data, productId: editing.productId })
    toast('Updated.', 'success')
    setEditing(null)
    load()
  }

  const handleDelete = async id => {
    if (!confirm('Delete?')) return
    await reviewService.delete(id)
    toast('Deleted.', 'info')
    load()
  }

  const pending = reviews.filter(r => r.status === 'PENDING')
  const approved = reviews.filter(r => r.status === 'APPROVED')
  const rejected = reviews.filter(r => r.status === 'REJECTED')

  return (
    <>
      <div className="page-header">
        <div className="container">
          <div className="page-header-eyebrow">My Account</div>
          <h1>My Reviews</h1>
          <p>Manage all reviews written by you.</p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:28, flexWrap:'wrap', gap:12 }}>
            <div className="summary-badges">
              <span className="status-badge" style={{ background:'#fff8e1', color:'#f57f17' }}>Pending: {pending.length}</span>
              <span className="status-badge" style={{ background:'#e8f5e9', color:'#2e7d32' }}>Approved: {approved.length}</span>
              <span className="status-badge" style={{ background:'#ffebee', color:'#c62828' }}>Rejected: {rejected.length}</span>
            </div>
            <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setEditing(null) }}>
              {showForm ? 'Cancel' : '+ Write a Review'}
            </button>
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

          {loading && <div className="spinner-wrap"><div className="spinner" /></div>}

          {!loading && reviews.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">Write</div>
              <div className="empty-title">No reviews yet</div>
              <div className="empty-subtitle">Write your first review above!</div>
            </div>
          )}

          {!loading && reviews.length > 0 && (
            <div className="reviews-grid">
              {reviews.map((r, i) => (
                <div key={r.id} style={{ animationDelay:`${i * 0.06}s` }}>
                  <ReviewCard review={r} showProduct showStatus productMap={productMap} onEdit={setEditing} onDelete={handleDelete} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
