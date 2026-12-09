import { useState, useEffect } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { byId, CINEMAS, SEAT_CATS, COUPONS, glow, dayParts } from '../data'
import Poster from '../components/Poster.jsx'
import Stub from '../components/Stub.jsx'
import { useApp } from '../store.jsx'
import { api } from '../api.js'

const ROWS = 'ABCDEFGH'.split('')
const COLS = Array.from({ length: 10 }, (_, i) => i + 1)
const catOf = r => Object.entries(SEAT_CATS).find(([, v]) => v.rows.includes(r))[0]
const taken = (r, n) => (ROWS.indexOf(r) * 7 + n * 3) % 5 === 0

export default function Booking() {
  const { id } = useParams()
  const [sp] = useSearchParams()
  const nav = useNavigate()
  const { track, setTickets } = useApp()

  const m = byId(id)
  const cinId = sp.get('c')
  const cin = CINEMAS.find(c => c.id === +cinId)
  const date = sp.get('d')
  const time = sp.get('t')
  const fmt = sp.get('f') || m?.formats?.[0] || '2D'

  const [qty, setQty] = useState(2)
  const [sel, setSel] = useState([])
  const [cat, setCat] = useState('All')
  const [code, setCode] = useState('')
  const [applied, setApplied] = useState({ code: '', off: 0 })
  const [msg, setMsg] = useState('')
  const [pay, setPay] = useState('UPI')
  const [done, setDone] = useState(null)
  const [booked, setBooked] = useState([])
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (sel.length && sel.length === qty) track('intent', { movieId: +id })
  }, [sel.length === qty && sel.length > 0])

  const loadBooked = () => {
    if (!m || !cin || !date || !time) return
    api(`/seats?movieId=${m.id}&cinemaId=${cin.id}&date=${encodeURIComponent(date)}&time=${encodeURIComponent(time)}`)
      .then(d => setBooked(d.booked || []))
      .catch(() => {})
  }

  useEffect(() => {
    setSel([])
    setDone(null)
    setMsg('')
    loadBooked()
  }, [id, cinId, date, time])

  if (!m || !cin || !date || !time) {
    return (
      <div className="wrap">
        <h1>Choose a showtime first</h1>
        <button className="btn" onClick={() => nav(m ? `/showtimes/${m.id}` : '/showtimes')}>Pick showtime</button>
      </div>
    )
  }

  if (m.status !== 'now') {
    return (
      <div className="wrap">
        <h1>Bookings not open yet</h1>
        <p className="dim">{m.title} releases on {m.release}.</p>
        <button className="btn" onClick={() => nav(`/movie/${m.id}`)}>Back to movie</button>
      </div>
    )
  }

  const toggle = s => {
    if (sel.includes(s)) {
      setMsg('')
      return setSel(sel.filter(x => x !== s))
    }
    if (sel.length >= qty) return setMsg(`You can select ${qty} seat${qty > 1 ? 's' : ''}. Increase ticket quantity to add more.`)
    setMsg('')
    setSel([...sel, s])
    track('seat', { movieId: m.id })
  }

  const sub = sel.reduce((a, s) => a + SEAT_CATS[catOf(s[0])].price, 0)
  const total = Math.round(sub * (1 - applied.off))

  const apply = async () => {
    const clean = code.trim().toUpperCase()
    if (!clean) {
      setApplied({ code: '', off: 0 })
      return setMsg('Enter a coupon code like FIRST50 or MOVIE20.')
    }
    try {
      const res = await api('/coupons/validate', { method: 'POST', body: { code: clean } })
      if (res.valid) {
        setApplied({ code: clean, off: res.discount })
        setMsg(`Coupon ${clean} applied: ${Math.round(res.discount * 100)}% off`)
      } else {
        setApplied({ code: '', off: 0 })
        setMsg('Invalid coupon. Try FIRST50 or MOVIE20.')
      }
    } catch {
      const v = COUPONS[clean]
      if (v) {
        setApplied({ code: clean, off: v })
        setMsg(`Coupon ${clean} applied: ${Math.round(v * 100)}% off`)
      } else {
        setApplied({ code: '', off: 0 })
        setMsg('Invalid coupon. Try FIRST50 or MOVIE20.')
      }
    }
  }

  const confirm = async () => {
    setBusy(true)
    setMsg('')
    try {
      const t = await api('/bookings', {
        method: 'POST',
        body: { movieId: m.id, cinemaId: cin.id, date, time, fmt, seats: sel, pay, coupon: applied.code },
      })
      setTickets(x => [t, ...x])
      track('booking', { movieId: m.id })
      setDone(t)
    } catch (e) {
      setMsg(e.status ? e.message : 'Cannot reach the server right now. Please try again in a moment.')
      if (e.status === 409) { setSel([]); loadBooked() }
    }
    setBusy(false)
  }

  if (done) {
    return (
      <div className="wrap done" style={{ '--glow': glow(m) }}>
        <div className="steps" aria-label="Progress" style={{ justifyContent: 'center' }}>
          <span>1 · Choose seats</span><span>2 · Pay</span><span className="on">3 · Ticket</span>
        </div>
        <div className="tick" aria-hidden="true"><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /></svg></div>
        <h1 className="metal">You're going to the movies!</h1>
        <p className="dim">Your booking is confirmed. Show this ticket at the cinema.</p>
        <div className="tix"><Stub t={done} onPrint={() => window.print()} /></div>
        <button className="btn" onClick={() => nav('/tickets')}>View all tickets</button>
      </div>
    )
  }

  const need = qty - sel.length
  const dp = dayParts(date)

  return (
    <div className="wrap" style={{ '--glow': glow(m) }}>
      <div className="steps" aria-label="Progress">
        <span className={need > 0 ? 'on' : ''}>1 · Choose seats</span>
        <span className={need === 0 ? 'on' : ''}>2 · Pay</span>
        <span>3 · Ticket</span>
      </div>
      <h1 className="metal">{m.title}</h1>
      <p className="dim">{cin.name} · {dp.wd}, {dp.dd} {dp.mon} · {time} · {fmt}</p>
      <div className="bk">
        <div className="hall">
          <div className="toolbar">
            <label className="inl dim">Tickets
              <select value={qty} onChange={e => { setQty(+e.target.value); setSel([]); setMsg('') }}>
                {[1, 2, 3, 4, 5, 6].map(n => <option key={n}>{n}</option>)}
              </select>
            </label>
            {['All', ...Object.keys(SEAT_CATS)].map(c => (
              <button key={c} className={cat === c ? 'chip on' : 'chip'} onClick={() => setCat(c)}>
                {c}{c !== 'All' && ` ₹${SEAT_CATS[c].price}`}
              </button>
            ))}
          </div>
          <div className="screen">Screen</div><div className="beam" />
          <div className="seats">
            {ROWS.map(r => (
              <div key={r} className="row">
                <span className="rl">{r}</span>
                {COLS.map(n => {
                  const s = r + n
                  const tk = taken(r, n) || booked.includes(s)
                  const dim = cat !== 'All' && catOf(r) !== cat
                  return (
                    <span key={s} style={{ display: 'contents' }}>
                      {n === 6 && <i className="aisle" />}
                      <button
                        aria-label={`Seat ${s} ${catOf(r)}${tk ? ' booked' : ''}`}
                        aria-pressed={sel.includes(s)}
                        disabled={tk || dim}
                        onClick={() => toggle(s)}
                        className={`seat c${catOf(r)} ${tk ? 'tk' : ''} ${sel.includes(s) ? 'sel' : ''}`}
                      >
                        {n}
                      </button>
                    </span>
                  )
                })}
              </div>
            ))}
          </div>
          <div className="legend">
            <span><i /> Available</span>
            <span><i className="s" /> Selected</span>
            <span><i className="t" /> Booked</span>
            <span>Silver ₹150 · Gold ₹250 · Premium ₹400</span>
          </div>
        </div>

        <aside className="sum">
          <div className="mini">
            <div className="p" style={{ background: m.bg }}><Poster m={m} /></div>
            <div><h3>{m.title}</h3><p>{cin.name}</p><p>{time} · {fmt}</p></div>
          </div>
          <h4 className="dim">Selected seats ({sel.length}/{qty})</h4>
          <div className="sel-list">
            {sel.length
              ? sel.map(x => <button key={x} className="chip on" onClick={() => toggle(x)} aria-label={`Remove seat ${x}`}>{x} ✕</button>)
              : <span className="dim">Tap seats on the map</span>}
          </div>
          <div className="line"><span>Subtotal</span><span>₹{sub}</span></div>
          {applied.off > 0 && <div className="line"><span>Discount ({applied.code})</span><span>−₹{sub - total}</span></div>}
          <div className="cp">
            <input value={code} onChange={e => setCode(e.target.value)} placeholder="Coupon code" aria-label="Coupon" />
            <button className="btn alt sm" type="button" onClick={apply}>Apply</button>
          </div>
          <div className="total"><span className="dim">Total</span><b>₹{total}</b></div>
          <h4 className="dim" style={{ marginTop: 16 }}>Payment method</h4>
          <div className="pays" role="radiogroup" aria-label="Payment method">
            {['UPI', 'Card', 'Net banking', 'Wallet'].map(p => (
              <button key={p} role="radio" aria-checked={pay === p} className={pay === p ? 'on' : ''} onClick={() => setPay(p)}>{p}</button>
            ))}
          </div>
          {msg && <p className="note" role="status">{msg}</p>}
          <button className="btn full" disabled={need > 0 || busy} onClick={confirm}>
            {busy ? 'Booking…' : need > 0 ? `Select ${need} more seat${need > 1 ? 's' : ''}` : `Pay ₹${total}`}
          </button>
        </aside>
      </div>
    </div>
  )
}
