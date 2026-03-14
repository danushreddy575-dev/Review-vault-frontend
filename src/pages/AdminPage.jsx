import { useState, useEffect } from 'react'
import { adminService } from '../services/adminService'
import { useToast } from '../context/ToastContext'
import { avatarColor, initials, fmtDate } from '../utils/helpers'
import RatingStars from '../components/RatingStars'

const STATUS_STYLE = {
  APPROVED:{ bg:'#e8f5e9', color:'#2e7d32', label:'Approved' },
  PENDING: { bg:'#fff8e1', color:'#f57f17', label:'Pending' },
  REJECTED:{ bg:'#ffebee', color:'#c62828', label:'Rejected' },
}

const EMPTY_PRODUCT = { name:'', category:'', emoji:'', price:'', description:'' }

function StatCard({ num, label, color, icon }) {
  return (
    <div className="admin-stat-card">
      <div className="admin-stat-icon" style={{ background: `${color}22`, color }}>{icon}</div>
      <div>
        <div className="admin-stat-num">{num}</div>
        <div className="admin-stat-label">{label}</div>
      </div>
    </div>
  )
}

export default function AdminPage() {
  const [tab, setTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [products, setProducts] = useState([])
  const [reviews, setReviews] = useState([])
  const [rvFilter, setRvFilter] = useState('ALL')
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT)
  const [loading, setLoading] = useState(true)
  const [savingProduct, setSavingProduct] = useState(false)
  const { toast } = useToast()

  const loadAll = async () => {
    setLoading(true)
    try {
      const [s, u, p, r] = await Promise.all([
        adminService.getStats(),
        adminService.getUsers(),
        adminService.getProducts(),
        adminService.getReviews(),
      ])
      setStats(s)
      setUsers(u)
      setProducts(p)
      setReviews(r)
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadAll() }, [])

  const toggleUser = async id => {
    const u = await adminService.toggleUser(id)
    setUsers(prev => prev.map(x => x.id === id ? u : x))
    toast(`User ${u.enabled ? 'enabled' : 'disabled'}.`, u.enabled ? 'success' : 'info')
  }

  const changeRole = async (id, role) => {
    const u = await adminService.changeRole(id, role)
    setUsers(prev => prev.map(x => x.id === id ? u : x))
    toast('Role updated.', 'success')
  }

  const approve = async id => {
    const r = await adminService.approve(id)
    setReviews(prev => prev.map(x => x.id === id ? r : x))
    toast('Review approved!', 'success')
  }

  const reject = async id => {
    const r = await adminService.reject(id)
    setReviews(prev => prev.map(x => x.id === id ? r : x))
    toast('Review rejected.', 'info')
  }

  const deleteReview = async id => {
    if (!confirm('Delete this review permanently?')) return
    await adminService.deleteReview(id)
    setReviews(prev => prev.filter(x => x.id !== id))
    toast('Review deleted.', 'info')
  }

  const submitProduct = async e => {
    e.preventDefault()
    setSavingProduct(true)
    try {
      const product = await adminService.createProduct(productForm)
      setProducts(prev => [...prev, product].sort((a, b) => a.id - b.id))
      setProductForm(EMPTY_PRODUCT)
      toast('Product added.', 'success')
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setSavingProduct(false)
    }
  }

  const filteredReviews = rvFilter === 'ALL' ? reviews : reviews.filter(r => r.status === rvFilter)

  if (loading) {
    return <div className="spinner-wrap"><div className="spinner" /><div className="spinner-text">Loading admin panel...</div></div>
  }

  return (
    <>
      <div className="page-header" style={{ background:'#1a1714' }}>
        <div className="container">
          <div className="page-header-eyebrow">Admin Panel</div>
          <h1>Dashboard</h1>
          <p>Manage users, products, reviews, and platform health.</p>
        </div>
      </div>

      <div className="admin-tabs-bar">
        <div className="container">
          {[['overview', 'Overview'], ['products', 'Products'], ['users', 'Users'], ['reviews', 'Reviews']].map(([t, l]) => (
            <button key={t} className={`admin-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{l}</button>
          ))}
        </div>
      </div>

      <section className="section-sm">
        <div className="container">
          {tab === 'overview' && stats && (
            <>
              <div className="admin-stats-grid">
                <StatCard num={stats.totalUsers} label="Total Users" color="#5b7fa6" icon="U" />
                <StatCard num={products.length} label="Products" color="#8f6ccf" icon="P" />
                <StatCard num={stats.totalReviews} label="Total Reviews" color="#c8873a" icon="R" />
                <StatCard num={stats.pendingReviews} label="Pending Approval" color="#f57f17" icon="W" />
                <StatCard num={stats.approvedReviews} label="Approved Reviews" color="#27ae60" icon="A" />
                <StatCard num={stats.rejectedReviews} label="Rejected Reviews" color="#c0392b" icon="X" />
              </div>

              <div className="admin-section-title">Recent Pending Reviews</div>
              {reviews.filter(r => r.status === 'PENDING').slice(0, 4).map(r => (
                <div key={r.id} className="admin-review-row">
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:600 }}>{r.title}</div>
                    <div style={{ fontSize:'0.82rem', color:'var(--muted)' }}>by {r.userFullName} - Product #{r.productId}</div>
                    <div style={{ fontSize:'0.85rem', marginTop:4, color:'var(--ink-soft)' }}>{r.content.slice(0, 100)}...</div>
                  </div>
                  <RatingStars rating={r.rating} size="sm" />
                  <div style={{ display:'flex', gap:8 }}>
                    <button className="btn btn-sm" style={{ background:'#e8f5e9', color:'#2e7d32', border:'none' }} onClick={() => approve(r.id)}>Approve</button>
                    <button className="btn btn-sm" style={{ background:'#ffebee', color:'#c62828', border:'none' }} onClick={() => reject(r.id)}>Reject</button>
                  </div>
                </div>
              ))}
              {reviews.filter(r => r.status === 'PENDING').length === 0 && (
                <div className="empty-state" style={{ padding:'40px 0' }}>
                  <div className="empty-icon">Done</div>
                  <div className="empty-title">All caught up!</div>
                  <div className="empty-subtitle">No pending reviews.</div>
                </div>
              )}
            </>
          )}

          {tab === 'products' && (
            <>
              <div className="admin-section-title">Product Catalog</div>
              <div className="review-form-wrap" style={{ marginBottom:28 }}>
                <div className="form-title" style={{ fontSize:'1.25rem' }}>Add Product</div>
                <div className="form-subtitle">Admins can expand the catalog directly from the dashboard.</div>
                <form onSubmit={submitProduct}>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Name</label>
                      <input className="form-input" value={productForm.name} onChange={e => setProductForm(p => ({ ...p, name:e.target.value }))} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <input className="form-input" value={productForm.category} onChange={e => setProductForm(p => ({ ...p, category:e.target.value }))} required />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Emoji</label>
                      <input className="form-input" value={productForm.emoji} onChange={e => setProductForm(p => ({ ...p, emoji:e.target.value }))} placeholder="e.g. 🎧" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Price</label>
                      <input className="form-input" value={productForm.price} onChange={e => setProductForm(p => ({ ...p, price:e.target.value }))} placeholder="$199" required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea className="form-textarea" rows={4} value={productForm.description} onChange={e => setProductForm(p => ({ ...p, description:e.target.value }))} required />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={savingProduct}>
                    {savingProduct ? 'Saving...' : 'Add Product'}
                  </button>
                </form>
              </div>

              <div className="products-grid">
                {products.map((product, i) => (
                  <div key={product.id} className="product-card" style={{ animationDelay:`${i * 0.04}s` }}>
                    <div className="product-img">{product.emoji}</div>
                    <div className="product-body">
                      <div className="product-category">{product.category}</div>
                      <div className="product-name">{product.name}</div>
                      <p style={{ color:'var(--muted)', fontSize:'0.84rem', minHeight:66 }}>{product.description}</p>
                      <div className="product-footer">
                        <span className="product-price">{product.price}</span>
                        <span className="product-reviews-count">ID {product.id}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'users' && (
            <>
              <div className="admin-section-title">{users.length} registered users</div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>User</th><th>Email</th><th>Role</th><th>Reviews</th><th>Joined</th><th>Status</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id}>
                        <td>
                          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                            <div className="review-avatar" style={{ width:32, height:32, fontSize:'0.8rem', background:avatarColor(u.username) }}>
                              {initials(u.fullName || u.username)}
                            </div>
                            <div>
                              <div style={{ fontWeight:600, fontSize:'0.9rem' }}>{u.fullName}</div>
                              <div style={{ fontSize:'0.75rem', color:'var(--muted)' }}>@{u.username}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ fontSize:'0.85rem', color:'var(--muted)' }}>{u.email}</td>
                        <td>
                          <select className="role-select" value={u.role} onChange={e => changeRole(u.id, e.target.value)}>
                            <option value="ROLE_USER">User</option>
                            <option value="ROLE_ADMIN">Admin</option>
                          </select>
                        </td>
                        <td style={{ textAlign:'center' }}>{u.reviewCount}</td>
                        <td style={{ fontSize:'0.82rem', color:'var(--muted)' }}>{fmtDate(u.createdAt)}</td>
                        <td>
                          <span className="status-badge" style={u.enabled ? { background:'#e8f5e9', color:'#2e7d32' } : { background:'#ffebee', color:'#c62828' }}>
                            {u.enabled ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td>
                          <button className="btn btn-sm btn-outline-dark" onClick={() => toggleUser(u.id)}>
                            {u.enabled ? 'Disable' : 'Enable'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === 'reviews' && (
            <>
              <div style={{ display:'flex', gap:10, marginBottom:24, flexWrap:'wrap', alignItems:'center' }}>
                <div className="admin-section-title" style={{ margin:0 }}>{reviews.length} total reviews</div>
                <div style={{ display:'flex', gap:8, marginLeft:'auto' }}>
                  {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map(s => (
                    <button key={s} className={`filter-chip ${rvFilter === s ? 'active' : ''}`} onClick={() => setRvFilter(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {filteredReviews.length === 0 && (
                <div className="empty-state" style={{ padding:'40px 0' }}>
                  <div className="empty-icon">Empty</div>
                  <div className="empty-title">No reviews</div>
                </div>
              )}

              <div className="reviews-grid">
                {filteredReviews.map(r => {
                  const ss = STATUS_STYLE[r.status]
                  return (
                    <div key={r.id} className="review-card" style={{ animationDelay:'0s' }}>
                      <div className="review-card-header">
                        <div className="review-card-meta">
                          <div className="review-avatar" style={{ background:avatarColor(r.username), width:36, height:36, fontSize:'0.85rem' }}>
                            {initials(r.userFullName || r.username)}
                          </div>
                          <div>
                            <div className="review-author">{r.userFullName || r.username}</div>
                            <div className="review-date">{fmtDate(r.createdAt)} - Product #{r.productId}</div>
                          </div>
                        </div>
                        <RatingStars rating={r.rating} size="sm" />
                      </div>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                        <h3 className="review-title" style={{ margin:0 }}>{r.title}</h3>
                        <span className="status-badge" style={{ background:ss.bg, color:ss.color }}>{ss.label}</span>
                      </div>
                      <p className="review-content">{r.content}</p>
                      <div className="review-card-footer">
                        <div style={{ display:'flex', gap:8 }}>
                          {r.status !== 'APPROVED' && <button className="btn btn-sm" style={{ background:'#e8f5e9', color:'#2e7d32', border:'none' }} onClick={() => approve(r.id)}>Approve</button>}
                          {r.status !== 'REJECTED' && <button className="btn btn-sm" style={{ background:'#fff8e1', color:'#f57f17', border:'none' }} onClick={() => reject(r.id)}>Reject</button>}
                          <button className="btn btn-danger btn-sm" onClick={() => deleteReview(r.id)}>Delete</button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  )
}
