import jwt from 'jsonwebtoken'

export const signToken = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || '7d' })

// Reads "Authorization: Bearer <token>" if present. Never blocks the request.
export function optionalAuth(req, res, next) {
  const h = req.get('authorization') || ''
  if (h.startsWith('Bearer ') && process.env.JWT_SECRET) {
    try { req.userId = jwt.verify(h.slice(7), process.env.JWT_SECRET).id } catch { /* invalid/expired -> treated as guest */ }
  }
  next()
}

export function requireAuth(req, res, next) {
  if (!req.userId) return res.status(401).json({ error: 'Please sign in to continue' })
  next()
}
