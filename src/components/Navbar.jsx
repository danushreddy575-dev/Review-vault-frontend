import { NavLink, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { initials, avatarColor } from '../utils/helpers'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const nav = useNavigate()

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <div className="brand-logo">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </div>
          <span className="brand-name">Review<span>Vault</span></span>
        </Link>
        <ul className="navbar-links">
          <li><NavLink to="/" end>Home</NavLink></li>
          <li><NavLink to="/reviews">All Reviews</NavLink></li>
          {user && <li><NavLink to="/my-reviews">My Reviews</NavLink></li>}
          {isAdmin && <li><NavLink to="/admin" className="admin-link">Admin</NavLink></li>}
        </ul>
        <div className="navbar-auth">
          {user ? (
            <div className="navbar-user">
              <div className="nav-avatar" style={{ background: avatarColor(user.username) }}>
                {initials(user.fullName || user.username)}
              </div>
              <div className="nav-user-info">
                <span className="nav-username">{user.fullName || user.username}</span>
                <span className={`nav-badge ${isAdmin ? 'badge-admin' : 'badge-user'}`}>
                  {isAdmin ? 'Admin' : 'User'}
                </span>
              </div>
              <button className="btn btn-outline-dark btn-sm" onClick={() => { logout(); nav('/login') }}>
                Logout
              </button>
            </div>
          ) : (
            <div style={{ display:'flex', gap:10 }}>
              <Link to="/login" className="btn btn-outline-dark btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
