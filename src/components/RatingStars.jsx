import { useState } from 'react'
export default function RatingStars({ rating=0, max=5, interactive=false, size='md', showLabel=false, onChange }) {
  const [hov, setHov] = useState(0)
  const px = size==='lg'?'1.7rem':size==='sm'?'0.85rem':'1rem'
  const disp = interactive ? (hov||rating) : rating
  return (
    <div className="rating-stars">
      {Array.from({length:max},(_,i)=>{
        const v=i+1, filled=v<=disp
        return (
          <span key={i} className={`star ${filled?'star-filled':'star-empty'} ${interactive?'star-interactive':''}`}
            style={{ fontSize: px }}
            onMouseEnter={()=>interactive&&setHov(v)}
            onMouseLeave={()=>interactive&&setHov(0)}
            onClick={()=>interactive&&onChange?.(v)}>★</span>
        )
      })}
      {showLabel && <span className="rating-label">{rating?`${rating}/5`:'No rating'}</span>}
    </div>
  )
}
