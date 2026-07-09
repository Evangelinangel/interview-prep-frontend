import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function FormField({ label, id, type = 'text', value, onChange, error, placeholder }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id} type={type}
        className={`input${error ? ' error' : ''}`}
        value={value} onChange={onChange} placeholder={placeholder}
        autoComplete={type === 'password' ? 'current-password' : id}
      />
      {error && <span className="field-error">{error}</span>}
    </div>
  )
}

function LoginForm({ onSwitch }) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors]     = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading]   = useState(false)

  function validate() {
    const e = {}
    if (!email) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email'
    if (!password) e.password = 'Password is required'
    return e
  }

  async function handleSubmit(ev) {
    ev.preventDefault()
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    setErrors({}); setApiError(''); setLoading(true)
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err) {
      setApiError(err.response?.data?.error || 'Login failed. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      {apiError && <div className="alert alert-error">⚠ {apiError}</div>}
      <FormField label="Email address" id="email" type="email"
        value={email} onChange={e => setEmail(e.target.value)}
        error={errors.email} placeholder="you@example.com" />
      <FormField label="Password" id="password" type="password"
        value={password} onChange={e => setPassword(e.target.value)}
        error={errors.password} placeholder="••••••••" />
      <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
        {loading ? <><span className="spinner" /> Signing in…</> : 'Sign in'}
      </button>
      <p className="auth-footer">
        Don&apos;t have an account?{' '}
        <button type="button" onClick={onSwitch}
          style={{background:'none',border:'none',color:'var(--primary)',cursor:'pointer',fontWeight:600,fontSize:'inherit'}}>
          Create one
        </button>
      </p>
    </form>
  )
}

function RegisterForm({ onSwitch }) {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm]   = useState('')
  const [errors, setErrors]     = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading]   = useState(false)

  function validate() {
    const e = {}
    if (!fullName.trim()) e.fullName = 'Full name is required'
    if (!email) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email'
    if (!password) e.password = 'Password is required'
    else if (password.length < 6) e.password = 'Password must be at least 6 characters'
    if (!confirm) e.confirm = 'Please confirm your password'
    else if (password !== confirm) e.confirm = 'Passwords do not match'
    return e
  }

  async function handleSubmit(ev) {
    ev.preventDefault()
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    setErrors({}); setApiError(''); setLoading(true)
    try {
      await register(fullName, email, password)
      navigate('/dashboard')
    } catch (err) {
      setApiError(err.response?.data?.error || 'Registration failed. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      {apiError && <div className="alert alert-error">⚠ {apiError}</div>}
      <FormField label="Full name" id="fullName"
        value={fullName} onChange={e => setFullName(e.target.value)}
        error={errors.fullName} placeholder="Arjun Sharma" />
      <FormField label="Email address" id="reg-email" type="email"
        value={email} onChange={e => setEmail(e.target.value)}
        error={errors.email} placeholder="you@example.com" />
      <FormField label="Password" id="reg-password" type="password"
        value={password} onChange={e => setPassword(e.target.value)}
        error={errors.password} placeholder="At least 6 characters" />
      <FormField label="Confirm password" id="confirm" type="password"
        value={confirm} onChange={e => setConfirm(e.target.value)}
        error={errors.confirm} placeholder="••••••••" />
      <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
        {loading ? <><span className="spinner" /> Creating account…</> : 'Create account'}
      </button>
      <p className="auth-footer">
        Already have an account?{' '}
        <button type="button" onClick={onSwitch}
          style={{background:'none',border:'none',color:'var(--primary)',cursor:'pointer',fontWeight:600,fontSize:'inherit'}}>
          Sign in
        </button>
      </p>
    </form>
  )
}

export default function AuthPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState('login')
  if (user) return <Navigate to="/dashboard" replace />

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-top">
          <div className="brand">
            <span className="brand-dot" />
            <span className="brand-name">PrepAI</span>
          </div>
          <h1>{tab === 'login' ? 'Welcome back' : 'Start preparing'}</h1>
          <p>{tab === 'login' ? 'Sign in to continue your interview preparation' : 'Create an account and ace your next interview'}</p>
        </div>
        <div className="halo-card">
          <div className="halo-card-inner">
            <div className="tab-bar">
              <button className={`tab-btn${tab === 'login' ? ' active' : ''}`} onClick={() => setTab('login')}>Sign in</button>
              <button className={`tab-btn${tab === 'register' ? ' active' : ''}`} onClick={() => setTab('register')}>Register</button>
            </div>
            {tab === 'login'
              ? <LoginForm onSwitch={() => setTab('register')} />
              : <RegisterForm onSwitch={() => setTab('login')} />}
          </div>
        </div>
      </div>
    </div>
  )
}
