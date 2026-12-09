import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import { useApp } from '../store.jsx'
import { BrandLogo } from '../components/Logo.jsx'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function Auth({ mode }) {
  const { user, login } = useApp()
  const nav = useNavigate()
  const loc = useLocation()
  const reg = mode === 'register'
  const from = loc.state?.from || '/'
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' })
  const [show, setShow] = useState(false)
  const [err, setErr] = useState(loc.state?.msg || '')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={from} replace />

  const set = k => e => setF({ ...f, [k]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    setErr('')
    if (reg && f.name.trim().length < 2) return setErr('Please enter your full name')
    if (!EMAIL.test(f.email.trim())) return setErr('Please enter a valid email address')
    if (f.password.length < 6) return setErr('Password must be at least 6 characters')
    if (reg && f.password !== f.confirm) return setErr('Passwords do not match')
    setBusy(true)
    try {
      const body = reg
        ? { name: f.name.trim(), email: f.email.trim(), password: f.password }
        : { email: f.email.trim(), password: f.password }
      login(await api(`/auth/${reg ? 'register' : 'login'}`, { method: 'POST', body }))
      nav(from, { replace: true })
    } catch (x) {
      setErr(x.status ? x.message : 'Cannot reach the server right now. Please try again in a moment.')
    }
    setBusy(false)
  }

  return (
    <div className="authpage">
      <div className="aleft">
        <img className="abg" src="/posters/ramayana-wide.jpg" alt="" aria-hidden="true" />
        <div className="ascrim" aria-hidden="true" />
        <div className="acontent">
          <div style={{ marginBottom: 20 }}><BrandLogo large /></div>
          <h2>{reg ? 'Your front-row seat awaits.' : 'Welcome back to the theater.'}</h2>
          <p>Reserve seats in real time, access digital passes, and get recommendations tailored to what you watch.</p>
        </div>
      </div>

      <div className="aright">
        <form className="authbox" onSubmit={submit} noValidate>
          <h1>{reg ? 'Create your account' : 'Sign In'}</h1>
          <p className="dim" style={{ margin: '0 0 6px' }}>
            {reg ? 'Sign up to book tickets and save your preferences.' : 'Sign in to access your bookings and watchlist.'}
          </p>
          {reg && <input value={f.name} onChange={set('name')} placeholder="Full name" aria-label="Full name" autoComplete="name" autoFocus />}
          <input type="email" value={f.email} onChange={set('email')} placeholder="Email address" aria-label="Email" autoComplete="email" autoFocus={!reg} />
          <div className="pw">
            <input type={show ? 'text' : 'password'} value={f.password} onChange={set('password')} placeholder="Password (min 6 characters)" aria-label="Password" autoComplete={reg ? 'new-password' : 'current-password'} />
            <button type="button" className="lnk" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
          </div>
          {reg && <input type={show ? 'text' : 'password'} value={f.confirm} onChange={set('confirm')} placeholder="Confirm password" aria-label="Confirm password" autoComplete="new-password" />}
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn full" disabled={busy}>{busy ? 'Please wait…' : reg ? 'Create account' : 'Sign In'}</button>
          <p className="dim sw">
            {reg ? 'Already have an account?' : 'New to CineBook?'} <Link to={reg ? '/login' : '/signup'} state={loc.state}>{reg ? 'Sign in now' : 'Sign up now'}</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
