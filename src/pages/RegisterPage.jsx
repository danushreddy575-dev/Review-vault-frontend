import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function RegisterPage() {
  const [form, setForm] = useState({ username:'', email:'', password:'', fullName:'' })
  const [errs, setErrs] = useState({})
  const [busy, setBusy] = useState(false)
  const { register } = useAuth()
  const { toast }    = useToast()
  const nav = useNavigate()

  const validate = () => {
    const e = {}
    if (!form.username || form.username.length < 3) e.username = 'At least 3 characters'
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required'
    if (!form.password || form.password.length < 6) e.password = 'At least 6 characters'
    if (!form.fullName) e.fullName = 'Full name required'
    return e
  }

  const submit = async e => {
    e.preventDefault()
    const v = validate()
    if (Object.keys(v).length) { setErrs(v); return }
    setBusy(true)
    try {
      const user = await register(form)
      toast(`Welcome, ${user.fullName}! Your account is ready.`, 'success')
      nav('/')
    } catch(err) { toast(err.message, 'error') }
    finally { setBusy(false) }
  }

  const set = e => {
    const {name,value} = e.target
    setForm(p=>({...p,[name]:value}))
    if(errs[name]) setErrs(p=>({...p,[name]:''}))
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-logo" style={{ margin:'0 auto 16px', width:48, height:48 }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </div>
          <h1 className="auth-title">Create account</h1>
          <p className="auth-subtitle">Join the ReviewVault community</p>
        </div>

        <form onSubmit={submit} noValidate>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input name="fullName" className="form-input" placeholder="Jane Smith"
                value={form.fullName} onChange={set}/>
              {errs.fullName && <div className="form-error">{errs.fullName}</div>}
            </div>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input name="username" className="form-input" placeholder="janesmith"
                value={form.username} onChange={set}/>
              {errs.username && <div className="form-error">{errs.username}</div>}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input name="email" type="email" className="form-input" placeholder="jane@example.com"
              value={form.email} onChange={set}/>
            {errs.email && <div className="form-error">{errs.email}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input name="password" type="password" className="form-input" placeholder="Min. 6 characters"
              value={form.password} onChange={set}/>
            {errs.password && <div className="form-error">{errs.password}</div>}
          </div>
          <button type="submit" className="btn btn-primary btn-full" style={{ marginTop:8 }} disabled={busy}>
            {busy ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
