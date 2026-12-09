import { byId, glow, dayParts } from '../data'
import { BrandMark } from './Logo.jsx'

// small QR-like pattern made from the ticket id (decorative)
const bits = id => { let h = 0; const out = []; for (let i = 0; i < 81; i++) { h = (h * 31 + id.charCodeAt(i % id.length) + i) >>> 0; out.push(h % 3 !== 0) } return out }

export default function Stub({ t, onCancel, onPrint, cancelling }) {
  const m = byId(t.movieId), p = dayParts(t.date)
  return (
    <div className="ticket" style={{ '--glow': glow(m) }}>
      <div className="tmain">
        <div className="tbrand"><BrandMark size={18} decorative /><span>CINEBOOK PASS</span></div>
        <h3>{t.title}</h3>
        <p>{t.cinema}, {t.city}</p>
        <p>{p.wd}, {p.dd} {p.mon} — {t.time} ({t.fmt})</p>
        <div className="seatsl">{t.seats.map(s => <b key={s}>{s}</b>)}</div>
        <p>₹{t.total} — {t.pay}{t.coupon ? ` (${t.coupon})` : ''}</p>
      </div>
      <div className="tstub">
        <div className="qr" aria-hidden="true">{bits(t.id).map((b, i) => <i key={i} className={b ? '' : 'o'} />)}</div>
        <code>{t.id}</code>
      </div>
      {(onPrint || onCancel) && (
        <div className="tacts">
          {onPrint && <button className="btn alt sm" onClick={onPrint}>Print / Save</button>}
          {onCancel && <button className="btn alt sm" disabled={cancelling} onClick={onCancel}>{cancelling ? 'Cancelling…' : 'Cancel ticket'}</button>}
        </div>
      )}
    </div>
  )
}
