import { useState, useEffect } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { byId, CINEMAS, SEAT_CATS, COUPONS, glow, dayParts } from '../data'
import Poster from '../components/Poster.jsx'
import Stub from '../components/Stub.jsx'
import { useApp } from '../store.jsx'
import { api } from '../api.js'
const ROWS = 'ABCDEFGH'.split(''), COLS = Array.from({ length: 10 }, (_, i) => i + 1)
const catOf = r => Object.entries(SEAT_CATS).find(([, v]) => v.rows.includes(r))[0]
const taken = (r, n) => (ROWS.indexOf(r) * 7 + n * 3) % 5 === 0
export default function Booking() {
  const { id } = useParams(); const [sp] = useSearchParams(); const nav = useNavigate(); const { track, setTickets } = useApp()
  const m = byId(id); const cin = CINEMAS.find(c => c.id === +sp.get('c')); const date = sp.get('d'), time = sp.get('t'), fmt = sp.get('f')
  const [qty, setQty] = useState(2), [sel, setSel] = useState([]), [cat, setCat] = useState('All'), [code, setCode] = useState(''), [off, setOff] = useState(0), [msg, setMsg] = useState(''), [pay, setPay] = useState('UPI'), [done, setDone] = useState(null), [booked, setBooked] = useState([]), [busy, setBusy] = useState(false)
  useEffect(() => { if (sel.length && sel.length === qty) track('intent', { movieId: +id }) }, [sel.length === qty && sel.length > 0])
  const loadBooked = () => api(`/seats?movieId=${id}&cinemaId=${sp.get('c')}&date=${date}&time=${encodeURIComponent(time || '')}`).then(d => setBooked(d.booked)).catch(() => {})
  useEffect(() => { loadBooked() }, [id])
  if (!m || !cin) return <div className="wrap"><h1>Choose a showtime first</h1><button className="btn" onClick={() => nav('/showtimes')}>Pick showtime</button></div>
  const toggle = s => {
    if (sel.includes(s)) return setSel(sel.filter(x => x !== s))
    if (sel.length >= qty) return setMsg(`You can select ${qty} seat${qty > 1 ? 's' : ''}. Increase ticket quantity to add more.`)
    setMsg(''); setSel([...sel, s]); track('seat', { movieId: m.id })
  }
  const sub = sel.reduce((a, s) => a + SEAT_CATS[catOf(s[0])].price, 0), total = Math.round(sub * (1 - off))
  const apply = () => { const v = COUPONS[code.trim().toUpperCase()]; if (v) { setOff(v); setMsg(`Coupon applied: ${v * 100}% off`) } else { setOff(0); setMsg('Invalid coupon. Try FIRST50 or MOVIE20.') } }
  const confirm = async () => {
    setBusy(true)
    try {
      const t = await api('/bookings', { method: 'POST', body: { movieId: m.id, cinemaId: cin.id, date, time, fmt, seats: sel, pay, coupon: off ? code : '' } })
      setTickets(x => [t, ...x]); track('booking', { movieId: m.id }); setDone(t)
    } catch (e) {
      setMsg(e.status ? e.message : 'Cannot reach the server. Start the backend: cd backend → npm start')
      if (e.status === 409) { setSel([]); loadBooked() }
    }
    setBusy(false)
  }
  if (done) return <div className="wrap done" style={{ '--glow': glow(m) }}><div className="tick" aria-hidden="true">✓</div><h1 className="metal">You're going to the movies!</h1><p className="dim">Your booking is confirmed. Show this ticket at the cinema.</p><div className="tix"><Stub t={done} /></div><button className="btn" onClick={() => nav('/tickets')}>View all tickets</button></div>
  const need = qty - sel.length, dp = dayParts(date)
  return (
    <div className="wrap" style={{ '--glow': glow(m) }}>
      <div className="steps" aria-label="Progress"><span className="on">1 · Choose seats</span><span>2 · Pay</span><span>3 · Ticket</span></div>
      <h1 className="metal">{m.title}</h1><p className="dim">{cin.name} · {dp.wd}, {dp.dd} {dp.mon} · {time} · {fmt}</p>
      <div className="bk">
        <div className="hall">
          <div className="toolbar"><label className="inl dim">Tickets <select value={qty} onChange={e => { setQty(+e.target.value); setSel([]) }}>{[1, 2, 3, 4, 5, 6].map(n => <option key={n}>{n}</option>)}</select></label>
            {['All', ...Object.keys(SEAT_CATS)].map(c => <button key={c} className={cat === c ? 'chip on' : 'chip'} onClick={() => setCat(c)}>{c}{c !== 'All' && ` ₹${SEAT_CATS[c].price}`}</button>)}</div>
          <div className="screen">Screen</div><div className="beam" />
          <div className="seats">{ROWS.map(r => <div key={r} className="row"><span className="rl">{r}</span>{COLS.map(n => {
            const s = r + n, tk = taken(r, n) || booked.includes(s), dim = cat !== 'All' && catOf(r) !== cat
            return <span key={s} style={{ display: 'contents' }}>{n === 6 && <i className="aisle" />}<button aria-label={`Seat ${s} ${catOf(r)}${tk ? ' booked' : ''}`} aria-pressed={sel.includes(s)} disabled={tk || dim} onClick={() => toggle(s)} className={`seat c${catOf(r)} ${tk ? 'tk' : ''} ${sel.includes(s) ? 'sel' : ''}`}>{n}</button></span>
          })}</div>)}</div>
          <div className="legend"><span><i /> Available</span><span><i className="s" /> Selected</span><span><i className="t" /> Booked</span><span>Silver ₹150 · Gold ₹250 · Premium ₹400</span></div>
        </div>
        <aside className="sum">
          <div className="mini"><div className="p" style={{ background: m.bg }}><Poster m={m} /></div><div><h3>{m.title}</h3><p>{cin.name}</p><p>{time} · {fmt}</p></div></div>
          <h4 className="dim">Selected seats ({sel.length}/{qty})</h4>
          <div className="sel-list">{sel.length ? sel.map(x => <button key={x} className="chip on" onClick={() => toggle(x)} aria-label={`Remove seat ${x}`}>{x} ✕</button>) : <span className="dim">Tap seats on the map</span>}</div>
          <div className="line"><span>Subtotal</span><span>₹{sub}</span></div>
          {off > 0 && <div className="line"><span>Discount</span><span>−₹{sub - total}</span></div>}
          <div className="cp"><input value={code} onChange={e => setCode(e.target.value)} placeholder="Coupon code" aria-label="Coupon" /><button className="btn alt sm" onClick={apply}>Apply</button></div>
          <div className="total"><span className="dim">Total</span><b>₹{total}</b></div>
          <h4 className="dim" style={{ marginTop: 16 }}>Payment method</h4>
          <div className="pays" role="radiogroup" aria-label="Payment method">{['UPI', 'Card', 'Net banking', 'Wallet'].map(p => <button key={p} role="radio" aria-checked={pay === p} className={pay === p ? 'on' : ''} onClick={() => setPay(p)}>{p}</button>)}</div>
          {msg && <p className="note" role="status">{msg}</p>}
          <button className="btn full" disabled={need > 0 || busy} onClick={confirm}>{busy ? 'Booking…' : need > 0 ? `Select ${need} more seat${need > 1 ? 's' : ''}` : `Pay ₹${total}`}</button>
        </aside>
      </div>
    </div>
  )
}
