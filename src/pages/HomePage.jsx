import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import ReviewForm from '../components/ReviewForm'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { productService } from '../services/productService'
import { reviewService } from '../services/reviewService'

export default function HomePage() {
  const [showForm, setShowForm] = useState(false)
  const [products, setProducts] = useState([])
  const { user } = useAuth()
  const { toast } = useToast()
  const nav = useNavigate()

  useEffect(() => {
    productService.getAll()
      .then(setProducts)
      .catch(error => toast(error.message, 'error'))
  }, [])

  const handleSubmit = async data => {
    await reviewService.create(data)
    toast('Review submitted! It will appear after admin approval.', 'success')
    setShowForm(false)
  }

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-eyebrow">Trusted by thousands</div>
            <h1>Honest reviews for <em>smarter</em> decisions.</h1>
            <p className="hero-subtitle">
              Browse genuine product reviews from real, verified community members.
              Register to share your own experiences.
            </p>
            <div className="hero-actions">
              {user
                ? <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>{showForm ? 'Cancel' : '+ Write a Review'}</button>
                : <Link to="/register" className="btn btn-primary">Join & Write Reviews</Link>
              }
              <Link to="/reviews" className="btn btn-outline">Browse All Reviews</Link>
            </div>
            <div className="hero-stat-row">
              {[['2,400+','Reviews Written'],['4.3','Avg. Rating'],['98%','Verified Buyers']].map(([n, l]) => (
                <div key={l}><div className="hero-stat-num">{n}</div><div className="hero-stat-label">{l}</div></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {showForm && (
        <section className="section-sm" style={{ background:'var(--warm-white)', borderBottom:'1px solid var(--border)' }}>
          <div className="container" style={{ maxWidth:640 }}>
            <ReviewForm products={products} onSubmit={handleSubmit} onCancel={() => setShowForm(false)} />
          </div>
        </section>
      )}

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">Explore</div>
            <h2 className="section-title">Featured Products</h2>
            <p className="section-subtitle">Click any product to read community reviews.</p>
          </div>
          <div className="products-grid">
            {products.map((p, i) => (
              <div key={p.id} className="product-card" style={{ animationDelay:`${i * 0.08}s` }} onClick={() => nav(`/products/${p.id}`)}>
                <div className="product-img">{p.emoji}</div>
                <div className="product-body">
                  <div className="product-category">{p.category}</div>
                  <div className="product-name">{p.name}</div>
                  <div className="product-footer">
                    <span className="product-price">{p.price}</span>
                    <span className="product-reviews-count">View reviews -&gt;</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
