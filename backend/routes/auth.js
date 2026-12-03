import { Router } from 'express'
import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import { signToken, requireAuth } from '../middleware/auth.js'

const r = Router()
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const pub = u => ({ id: String(u._id), name: u.name, email: u.email })

r.post('/register', async (req, res) => {
  const name = String(req.body?.name || '').trim(), email = String(req.body?.email || '').trim().toLowerCase(), password = String(req.body?.password || '')
  if (name.length < 2) return res.status(400).json({ error: 'Please enter your full name' })
  if (!EMAIL.test(email)) return res.status(400).json({ error: 'Please enter a valid email address' })
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' })
  if (await User.exists({ email })) return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' })
  try {
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) })
    res.status(201).json({ token: signToken(user.id), user: pub(user) })
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' })
    throw e
  }
})

r.post('/login', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase(), password = String(req.body?.password || '')
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' })
  const user = await User.findOne({ email }).select('+password')
  if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ error: 'Incorrect email or password' })
  res.json({ token: signToken(user.id), user: pub(user) })
})

r.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId)
  if (!user) return res.status(401).json({ error: 'Account no longer exists' })
  res.json({ user: pub(user) })
})

// JWT is stateless: the client deletes the token. Endpoint exists so the UI has one place to call.
r.post('/logout', (req, res) => res.json({ ok: true }))

export default r
