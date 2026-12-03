import 'dotenv/config'
import 'express-async-errors'
import express from 'express'
import cors from 'cors'
import crypto from 'crypto'
import { MOVIES, CINEMAS, SHOWS, SEAT_CATS, COUPONS, NEWS, OFFERS } from './data.js'
import { analyze } from './ai.js'
import { connectDB } from './db.js'
import { optionalAuth, requireAuth } from './middleware/auth.js'
import authRoutes from './routes/auth.js'
import Booking from './models/Booking.js'
import Event from './models/Event.js'

const PORT = process.env.PORT || 4000
if (!process.env.JWT_SECRET) { console.error('JWT_SECRET is missing. Create backend/.env (copy .env.example).'); process.exit(1) }

const rowCat = r => Object.values(SEAT_CATS).find(c => c.rows.includes(r))
const showKey = (movieId, cinemaId, date, time) => `${+movieId}|${+cinemaId}|${date}|${time}`
// behaviour events belong to the signed-in user, or to the browser's guest id when signed out
const owner = req => req.userId || req.get('x-client-id') || 'guest'
const ticketOut = b => ({ id: b.ticketId, movieId: b.movieId, title: b.title, cinemaId: b.cinemaId, cinema: b.cinema, city: b.city, date: b.date, time: b.time, fmt: b.fmt, seats: b.seats, subtotal: b.subtotal, coupon: b.coupon, total: b.total, pay: b.pay, createdAt: b.createdAt })

const app = express()
app.use(cors())
app.use(express.json())
app.use(optionalAuth)

app.get('/api/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }))
app.use('/api/auth', authRoutes)

// ---- movies, cinemas, shows
app.get('/api/movies', (req, res) => {
  const { q, genre, lang, format, status } = req.query
  res.json(MOVIES.filter(m => (!genre || m.genres.includes(genre)) && (!lang || m.langs.includes(lang)) && (!format || m.formats.includes(format)) &&
    (!status || m.status === status) && (!q || (m.title + m.genres.join() + (m.langs || []).join()).toLowerCase().includes(String(q).toLowerCase()))))
})
app.get('/api/movies/:id', (req, res) => {
  const m = MOVIES.find(x => x.id === +req.params.id)
  m ? res.json(m) : res.status(404).json({ error: 'Movie not found' })
})
app.get('/api/cinemas', (req, res) => res.json(CINEMAS.filter(c => !req.query.city || c.city === req.query.city)))
app.get('/api/shows', (req, res) => {
  const m = MOVIES.find(x => x.id === +req.query.movieId)
  if (!m) return res.status(404).json({ error: 'Movie not found' })
  const shows = SHOWS.filter(s => m.formats.includes(s.f))
  res.json(CINEMAS.filter(c => !req.query.city || c.city === req.query.city).map(c => ({ ...c, shows })))
})

// ---- seats, coupons, bookings
app.get('/api/seats', async (req, res) => {
  const { movieId, cinemaId, date, time } = req.query
  const rows = await Booking.find({ movieId: +movieId, cinemaId: +cinemaId, date, time }).select('seats').lean()
  res.json({ booked: rows.flatMap(b => b.seats) })
})
app.post('/api/coupons/validate', (req, res) => {
  const d = COUPONS[String(req.body?.code || '').trim().toUpperCase()]
  res.json(d ? { valid: true, discount: d } : { valid: false, discount: 0 })
})
app.post('/api/bookings', requireAuth, async (req, res) => {
  const { movieId, cinemaId, date, time, fmt, seats, pay, coupon } = req.body || {}
  const m = MOVIES.find(x => x.id === +movieId), c = CINEMAS.find(x => x.id === +cinemaId)
  if (!m || !c) return res.status(400).json({ error: 'Invalid movie or cinema' })
  if (m.status !== 'now') return res.status(400).json({ error: 'Bookings are not open for this movie yet' })
  if (!date || !time) return res.status(400).json({ error: 'Date and time are required' })
  if (!Array.isArray(seats) || !seats.length || seats.length > 6) return res.status(400).json({ error: 'Select 1 to 6 seats' })
  if (!seats.every(s => /^[A-H](10|[1-9])$/.test(s)) || new Set(seats).size !== seats.length) return res.status(400).json({ error: 'Invalid seats' })

  const base = showKey(m.id, c.id, date, time)
  const taken = await Booking.find({ movieId: m.id, cinemaId: c.id, date, time }).select('seats').lean()
  const takenSet = new Set(taken.flatMap(b => b.seats))
  const clash = seats.filter(s => takenSet.has(s))
  if (clash.length) return res.status(409).json({ error: `Seats already booked: ${clash.join(', ')}`, seats: clash })

  const sub = seats.reduce((a, s) => a + rowCat(s[0]).price, 0)
  const code = String(coupon || '').trim().toUpperCase(), off = COUPONS[code] || 0
  try {
    const b = await Booking.create({
      ticketId: 'CB' + crypto.randomBytes(4).toString('hex').toUpperCase(), user: req.userId,
      movieId: m.id, title: m.title, cinemaId: c.id, cinema: c.name, city: c.city, date, time, fmt, seats,
      seatKeys: seats.map(s => `${base}|${s}`),
      subtotal: sub, coupon: off ? code : null, total: Math.round(sub * (1 - off)), pay: pay || 'UPI',
    })
    res.status(201).json(ticketOut(b))
  } catch (e) {
    // two people paid for the same seat at the same moment -> unique index rejects the second one
    if (e.code === 11000 && /seatKeys/.test(e.message)) return res.status(409).json({ error: 'Some of these seats were just booked by someone else. Please pick again.' })
    throw e
  }
})
app.get('/api/bookings', requireAuth, async (req, res) => {
  res.json((await Booking.find({ user: req.userId }).sort({ createdAt: -1 })).map(ticketOut))
})
app.delete('/api/bookings/:id', requireAuth, async (req, res) => {
  const r = await Booking.findOneAndDelete({ ticketId: req.params.id, user: req.userId })
  r ? res.json({ ok: true }) : res.status(404).json({ error: 'Ticket not found' })
})

// ---- behaviour events + AI insights
const FIELDS = ['type', 'q', 'genre', 'movieId', 'cinema', 'time', 'fmt', 'ts']
const clean = (e, o) => ({ ...Object.fromEntries(FIELDS.filter(k => e?.[k] !== undefined).map(k => [k, e[k]])), owner: o })
const evOut = ({ _id, owner: _o, __v, ...e }) => e
const mine = async o => (await Event.find({ owner: o }).sort({ ts: 1 }).lean()).map(evOut)

app.get('/api/events', async (req, res) => res.json(await mine(owner(req))))
app.post('/api/events', async (req, res) => {
  if (typeof req.body?.type !== 'string') return res.status(400).json({ error: 'type is required' })
  const o = owner(req)
  await Event.create(clean(req.body, o))
  const extra = (await Event.countDocuments({ owner: o })) - 1000 // keep the latest 1000 per person
  if (extra > 0) { const old = await Event.find({ owner: o }).sort({ ts: 1 }).limit(extra).select('_id').lean(); await Event.deleteMany({ _id: { $in: old.map(x => x._id) } }) }
  res.status(201).json({ ok: true })
})
app.put('/api/events', async (req, res) => {
  const o = owner(req), list = (Array.isArray(req.body?.events) ? req.body.events : []).filter(e => typeof e?.type === 'string').slice(-1000)
  await Event.deleteMany({ owner: o })
  if (list.length) await Event.insertMany(list.map(e => clean(e, o)))
  res.json({ ok: true, count: list.length })
})
app.get('/api/insights', async (req, res) => res.json(analyze(await mine(owner(req)))))

// ---- content
app.get('/api/offers', (req, res) => res.json(OFFERS))
app.get('/api/news', (req, res) => res.json(NEWS))
app.get('/api/news/:id', (req, res) => { const n = NEWS.find(x => x.id === +req.params.id); n ? res.json(n) : res.status(404).json({ error: 'Article not found' }) })

app.use('/api', (req, res) => res.status(404).json({ error: 'Route not found' }))
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'Something went wrong on the server' }) })

connectDB()
  .then(() => app.listen(PORT, () => console.log(`CineBook API running on http://localhost:${PORT}`)))
  .catch(e => { console.error('\nCould not connect to MongoDB:', e.message, '\nStart MongoDB (or set an Atlas MONGO_URI in backend/.env) and run again.'); process.exit(1) })
