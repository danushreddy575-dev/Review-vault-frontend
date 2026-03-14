import RatingStars from './RatingStars'
import { fmt, ratingLabel, distribution } from '../utils/helpers'
export default function StatsBar({ stats, reviews=[] }) {
  const avg = stats?.averageRating, total = stats?.totalReviews ?? reviews.length
  const dist = distribution(reviews)
  return (
    <div className="stats-bar">
      <div className="stat-item">
        <div className="stat-num">{fmt(avg)}</div>
        <RatingStars rating={Math.round(avg||0)} size="sm"/>
        <div className="stat-label">{ratingLabel(avg)}</div>
      </div>
      <div className="stat-divider"/>
      <div className="stat-item">
        <div className="stat-num">{total}</div>
        <div className="stat-label">Reviews</div>
      </div>
      <div className="stat-divider"/>
      <div className="rating-distribution">
        {[5,4,3,2,1].map(s=>(
          <div key={s} className="rating-row">
            <span className="rating-row-label">{s}</span>
            <div className="rating-bar-track">
              <div className="rating-bar-fill" style={{ width: total?`${(dist[s]/total)*100}%`:'0%' }}/>
            </div>
            <span className="rating-row-count">{dist[s]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
