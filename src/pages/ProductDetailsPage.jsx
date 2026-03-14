import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import ReviewCard from '../components/ReviewCard'
import ReviewForm from '../components/ReviewForm'
import StatsBar from '../components/StatsBar'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { productService } from '../services/productService'
import { reviewService } from '../services/reviewService'

export default function ProductDetailsPage() {
  const { productId } = useParams()
  const pid = Number(productId)

  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const { user, isAdmin } = useAuth()
  const { toast } = useToast()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [productData, reviewData, statData] = await Promise.all([
        productService.getById(pid),
        reviewService.getByProduct(pid),
        reviewService.getStats(pid),
      ])
      setProduct(productData)
      setReviews(reviewData)
      setStats(statData)
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setLoading(false)
    }
  }, [pid, toast])

  useEffect(() => {
    load()
  }, [load])

  const handleCreate = async data => {
    await reviewService.create({ ...data, productId: pid })
    toast('Review submitted! Pending admin approval.', 'success')
    setShowForm(false)
    load()
  }

  const handleUpdate = async data => {
    await reviewService.update(editing.id, { ...data, productId: pid })
    toast('Review updated.', 'success')
    setEditing(null)
    load()
  }

  const handleDelete = async id => {
    if (!confirm('Delete this review?')) return
    await reviewService.delete(id)
    toast('Review deleted.', 'info')
    load()
  }

  return (
    <>
      <div className="page-header">
        <div className="container">
          <div className="page-header-eyebrow">{product?.category || 'Product'}</div>
          <h1>{product?.emoji || 'Product'} {product?.name || `Product #${pid}`}</h1>
          <p>{product?.price || 'N/A'} - Product #{pid}</p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link><span className="breadcrumb-sep">/</span>
            <span>{product?.name || `Product #${pid}`}</span>
          </div>

          {!loading && <StatsBar stats={stats} reviews={reviews} />}

          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:28, flexWrap:'wrap', gap:12 }}>
            <div>
              <div className="section-eyebrow">Community</div>
              <h2 className="section-title" style={{ fontSize:'1.6rem' }}>
                Customer Reviews
                {reviews.length > 0 && <span style={{ color:'var(--muted)', fontSize:'1rem', fontFamily:'var(--font-body)', fontWeight:400 }}> ({reviews.length})</span>}
              </h2>
            </div>
            {user && (
              <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setEditing(null) }}>
                {showForm ? 'Cancel' : '+ Write a Review'}
              </button>
            )}
          </div>

          {showForm && (
            <div style={{ marginBottom:36 }}>
              <ReviewForm
                products={product ? [product] : []}
                productLocked
                defaultProductId={pid}
                onSubmit={handleCreate}
                onCancel={() => setShowForm(false)}
              />
            </div>
          )}

          {editing && (
            <div className="modal-overlay" onClick={() => setEditing(null)}>
              <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <span style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'1.2rem' }}>Edit Review</span>
                  <button className="modal-close" onClick={() => setEditing(null)}>X</button>
                </div>
                <ReviewForm
                  initialData={editing}
                  products={product ? [product] : []}
                  productLocked
                  onSubmit={handleUpdate}
                  onCancel={() => setEditing(null)}
                />
              </div>
            </div>
          )}

          {loading && <div className="spinner-wrap"><div className="spinner" /><div className="spinner-text">Loading reviews...</div></div>}

          {!loading && reviews.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">Reviews</div>
              <div className="empty-title">No approved reviews yet</div>
              <div className="empty-subtitle">{user ? 'Be the first to review!' : 'Login to write a review.'}</div>
            </div>
          )}

          {!loading && reviews.length > 0 && (
            <div className="reviews-grid">
              {reviews.map((r, i) => (
                <div key={r.id} style={{ animationDelay:`${i * 0.06}s` }}>
                  <ReviewCard
                    review={r}
                    productMap={product ? { [pid]: product } : {}}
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
