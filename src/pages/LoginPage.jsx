import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const ADMIN_CREDS = { username:'danush', password:'danush' }
const USER_CREDS = { username:'johndoe', password:'user123' }

function EyeIcon({ open }) {
  if (open) {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    )
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.4 5.5A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a16.8 16.8 0 0 1-4 4.8" />
      <path d="M6.6 6.7C4 8.6 2 12 2 12s3.5 7 10 7a10.6 10.6 0 0 0 5.2-1.3" />
    </svg>
  )
}

export default function LoginPage() {
  const [form, setForm] = useState({ username:'', password:'' })
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const { login } = useAuth()
  const { toast } = useToast()
  const nav = useNavigate()
  const loc = useLocation()
  const from = loc.state?.from || '/'

  const fillCreds = creds => setForm(creds)

  const submit = async e => {
    e.preventDefault()
    setBusy(true)
    try {
      const user = await login(form)
      toast(`Welcome back, ${user.fullName || user.username}!`, 'success')
      nav(user.role === 'ROLE_ADMIN' ? '/admin' : from, { replace:true })
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-logo" style={{ margin:'0 auto 16px', width:48, height:48 }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </div>
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Sign in to ReviewVault</p>
        </div>

        <div className="auth-demo">
          <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => fillCreds(ADMIN_CREDS)}>
              Admin
            </button>
            <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => fillCreds(USER_CREDS)}>
              User
            </button>
          </div>
        </div>

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              className="form-input"
              placeholder="Enter username"
              value={form.username}
              onChange={e => setForm(p => ({ ...p, username:e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="password-field">
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-input password-input"
                placeholder="Enter password"
                value={form.password}
                onChange={e => setForm(p => ({ ...p, password:e.target.value }))}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(prev => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-full" style={{ marginTop:8 }} disabled={busy}>
            {busy ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  )
}
