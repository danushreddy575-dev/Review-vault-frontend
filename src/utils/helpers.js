export const fmt = r => r ? parseFloat(r).toFixed(1) : 'N/A'
export const ratingLabel = r => {
  if (!r) return 'No Rating'
  if (r >= 4.5) return 'Exceptional'; if (r >= 4) return 'Excellent'
  if (r >= 3.5) return 'Very Good';   if (r >= 3) return 'Good'
  if (r >= 2)   return 'Fair';        return 'Poor'
}
export const avatarColor = (name='') => {
  const c=['#c8873a','#5b7fa6','#7a6d9e','#5a9e7a','#9e5a5a','#9e8e5a','#5a7a9e','#7a9e5a']
  return c[(name.charCodeAt(0)||0) % c.length]
}
export const initials = (name='') => name.split(' ').map(p=>p[0]).slice(0,2).join('').toUpperCase()
export const fmtDate = d => d ? new Date(d).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}) : ''
export const distribution = (reviews=[]) => {
  const d={5:0,4:0,3:0,2:0,1:0}
  reviews.forEach(r=>{if(r.rating>=1&&r.rating<=5)d[r.rating]++})
  return d
}
