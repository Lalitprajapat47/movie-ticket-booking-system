import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import { useApp } from '../store.jsx'
import { BrandMark, BrandLogo } from '../components/Logo.jsx'
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export default function Auth({ mode }) {
  const { user, login } = useApp(); const nav = useNavigate(); const loc = useLocation()
  const reg = mode === 'register', from = loc.state?.from || '/'
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' }), [show, setShow] = useState(false)
  const [err, setErr] = useState(loc.state?.msg || ''), [busy, setBusy] = useState(false)
  if (user) return <Navigate to={from} replace />
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const submit = async e => {
    e.preventDefault(); setErr('')
    if (reg && f.name.trim().length < 2) return setErr('Please enter your full name')
    if (!EMAIL.test(f.email.trim())) return setErr('Please enter a valid email address')
    if (f.password.length < 6) return setErr('Password must be at least 6 characters')
    if (reg && f.password !== f.confirm) return setErr('Passwords do not match')
    setBusy(true)
    try {
      const body = reg ? { name: f.name.trim(), email: f.email.trim(), password: f.password } : { email: f.email.trim(), password: f.password }
      login(await api(`/auth/${reg ? 'register' : 'login'}`, { method: 'POST', body }))
      nav(from, { replace: true })
    } catch (x) { setErr(x.status ? x.message : 'Cannot reach the server right now. Please try again in a moment.') }
    setBusy(false)
  }
  return (
    <div className="authpage">
      <div className="aleft"><BrandMark size={240} className="aghost" decorative /><div style={{ marginBottom: 24 }}><BrandLogo size={34} /></div><h2 className="sweep">{reg ? 'Your seat is waiting.' : 'Welcome back to the dark.'}</h2><p>Book tickets, pick your seats and get recommendations that learn what you love.</p></div>
      <div className="aright"><form className="authbox" onSubmit={submit} noValidate>
        <h1>{reg ? 'Create your account' : 'Welcome back'}</h1>
        <p className="dim" style={{ margin: 0 }}>{reg ? 'Sign up to book tickets and get personal recommendations.' : 'Sign in to book tickets and see your bookings.'}</p>
        {reg && <input value={f.name} onChange={set('name')} placeholder="Full name" aria-label="Full name" autoComplete="name" autoFocus />}
        <input type="email" value={f.email} onChange={set('email')} placeholder="Email" aria-label="Email" autoComplete="email" autoFocus={!reg} />
        <div className="pw"><input type={show ? 'text' : 'password'} value={f.password} onChange={set('password')} placeholder="Password (min 6 characters)" aria-label="Password" autoComplete={reg ? 'new-password' : 'current-password'} />
          <button type="button" className="lnk" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></div>
        {reg && <input type={show ? 'text' : 'password'} value={f.confirm} onChange={set('confirm')} placeholder="Confirm password" aria-label="Confirm password" autoComplete="new-password" />}
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn full" disabled={busy}>{busy ? 'Please wait…' : reg ? 'Create account' : 'Sign in'}</button>
        <p className="dim sw">{reg ? 'Already have an account?' : 'New to CineBook?'} <Link to={reg ? '/login' : '/signup'} state={loc.state}>{reg ? 'Sign in' : 'Sign up'}</Link></p>
      </form></div>
    </div>
  )
}
