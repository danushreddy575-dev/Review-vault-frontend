import RatingStars from './RatingStars'
import { avatarColor, initials, fmtDate } from '../utils/helpers'

const STATUS_STYLE = {
  APPROVED: { bg: '#e8f5e9', color: '#2e7d32', label: 'Approved' },
  PENDING: { bg: '#fff8e1', color: '#f57f17', label: 'Pending' },
  REJECTED: { bg: '#ffebee', color: '#c62828', label: 'Rejected' },
}

export default function ReviewCard({ review, onEdit, onDelete, showProduct=false, showStatus=false, productMap={} }) {
  const { id, username, userFullName, title, content, rating, productId, createdAt, status } = review
  const ss = STATUS_STYLE[status] || STATUS_STYLE.PENDING
  const productName = productMap[productId]?.name || `Product #${productId}`

  return (
    <article className="review-card">
      <div className="review-card-header">
        <div className="review-card-meta">
          <div className="review-avatar" style={{ background: avatarColor(username) }}>
            {initials(userFullName || username)}
          </div>
          <div>
            <div className="review-author">{userFullName || username}</div>
            <div className="review-date">{fmtDate(createdAt)}</div>
          </div>
        </div>
        <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:6 }}>
          <RatingStars rating={rating} size="sm" />
          {showStatus && (
            <span className="status-badge" style={{ background:ss.bg, color:ss.color }}>
              {ss.label}
            </span>
          )}
        </div>
      </div>
      <h3 className="review-title">{title}</h3>
      <p className="review-content">{content}</p>
      <div className="review-card-footer">
        {showProduct && <span className="review-product-badge">{productName}</span>}
        <div className="review-actions">
          {onEdit && <button className="btn btn-outline-dark btn-sm" onClick={() => onEdit(review)}>Edit</button>}
          {onDelete && <button className="btn btn-danger btn-sm" onClick={() => onDelete(id)}>Delete</button>}
        </div>
      </div>
    </article>
  )
}
