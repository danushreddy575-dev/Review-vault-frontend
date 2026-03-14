import { useState, useEffect } from 'react'
import RatingStars from './RatingStars'

const EMPTY = { productId:'', title:'', content:'', rating:0 }

const validate = f => {
  const e = {}
  if (!f.productId) e.productId = 'Product ID required'
  if (!f.title.trim()) e.title = 'Title required'
  if (!f.content.trim() || f.content.length < 10) e.content = 'At least 10 characters'
  if (!f.rating) e.rating = 'Please select a rating'
  return e
}

export default function ReviewForm({
  onSubmit,
  onCancel,
  initialData=null,
  loading=false,
  products=[],
  productLocked=false,
  defaultProductId='',
}) {
  const [form, setForm] = useState({ ...EMPTY, productId: defaultProductId })
  const [errs, setErrs] = useState({})
  const [busy, setBusy] = useState(false)

  const selectedProduct = products.find(product => Number(product.id) === Number(form.productId))

  useEffect(() => {
    setForm(initialData ? {
      productId: initialData.productId ?? '',
      title: initialData.title ?? '',
      content: initialData.content ?? '',
      rating: initialData.rating ?? 0,
    } : { ...EMPTY, productId: defaultProductId })
    setErrs({})
  }, [defaultProductId, initialData])

  const set = e => {
    const { name, value } = e.target
    setForm(p => ({ ...p, [name]: value }))
    if (errs[name]) setErrs(p => ({ ...p, [name]: '' }))
  }

  const submit = async e => {
    e.preventDefault()
    const v = validate(form)
    if (Object.keys(v).length) {
      setErrs(v)
      return
    }
    setBusy(true)
    try {
      await onSubmit({ ...form, productId:Number(form.productId), rating:Number(form.rating) })
      setForm(EMPTY)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="review-form-wrap">
      <div className="form-title">{initialData ? 'Edit Review' : 'Write a Review'}</div>
      <div className="form-subtitle">
        {initialData ? 'Your edit will go back to Pending for re-approval.' : 'Your review will be visible after admin approval.'}
      </div>
      <form onSubmit={submit} noValidate>
        <div className="form-group">
          <label className="form-label">Product</label>
          {productLocked ? (
            <div className="form-input" style={{ display:'flex', alignItems:'center', minHeight:48 }}>
              {selectedProduct ? `${selectedProduct.name} (${selectedProduct.category})` : `Product #${form.productId}`}
            </div>
          ) : products.length > 0 ? (
            <select name="productId" className="form-select" value={form.productId} onChange={set}>
              <option value="">Select a product</option>
              {products.map(product => (
                <option key={product.id} value={product.id}>
                  {product.name} ({product.category})
                </option>
              ))}
            </select>
          ) : (
            <input
              name="productId"
              type="number"
              className="form-input"
              placeholder="e.g. 1"
              value={form.productId}
              onChange={set}
            />
          )}
          {errs.productId && <div className="form-error">{errs.productId}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Review Title</label>
          <input name="title" type="text" className="form-input" placeholder="Sum up your experience" value={form.title} onChange={set} />
          {errs.title && <div className="form-error">{errs.title}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Your Review</label>
          <textarea
            name="content"
            className="form-textarea"
            rows={5}
            placeholder="What did you like or dislike?"
            value={form.content}
            onChange={set}
          />
          {errs.content && <div className="form-error">{errs.content}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Rating</label>
          <RatingStars
            rating={form.rating}
            interactive
            size="lg"
            onChange={v => {
              setForm(p => ({ ...p, rating:v }))
              setErrs(p => ({ ...p, rating:'' }))
            }}
          />
          {errs.rating && <div className="form-error">{errs.rating}</div>}
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={busy || loading}>
            {busy ? 'Saving...' : initialData ? 'Update Review' : 'Submit Review'}
          </button>
          {onCancel && <button type="button" className="btn btn-outline-dark" onClick={onCancel}>Cancel</button>}
        </div>
      </form>
    </div>
  )
}
