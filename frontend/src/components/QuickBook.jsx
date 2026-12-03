import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MOVIES, CINEMAS, SHOWS, dates, dayParts, sortMovies } from '../data'
import { useApp } from '../store.jsx'
// PVR / Cinépolis style "Quick Book": movie → date → cinema → time → straight to seat selection
export default function QuickBook() {
  const { city, track } = useApp(); const nav = useNavigate(); const D = dates()
  const now = MOVIES.filter(m => m.status === 'now').sort(sortMovies), cin = CINEMAS.filter(c => c.city === city)
  const [mid, setMid] = useState(''), [date, setDate] = useState(D[0].key), [cid, setCid] = useState(''), [si, setSi] = useState('')
  const m = now.find(x => x.id === +mid), shows = m ? SHOWS.filter(s => m.formats.includes(s.f)) : []
  const ok = m && cid && si !== ''
  const go = () => {
    const c = cin.find(x => x.id === +cid), s = shows[+si]
    track('cinema', { movieId: m.id, cinema: c.name }); track('showtime', { movieId: m.id, time: s.t, fmt: s.f })
    nav(`/book/${m.id}?c=${c.id}&d=${date}&t=${encodeURIComponent(s.t)}&f=${s.f}`)
  }
  return (
    <div className="qb"><div className="qbi">
      <b className="qbt">Quick Book</b>
      <label>Movie<select value={mid} onChange={e => { setMid(e.target.value); setSi('') }}><option value="">Select movie</option>{now.map(x => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
      <label>Date<select value={date} onChange={e => setDate(e.target.value)}>{D.map((x, k) => { const p = dayParts(x.key); return <option key={x.key} value={x.key}>{k === 0 ? 'Today' : p.wd}, {p.dd} {p.mon}</option> })}</select></label>
      <label>Cinema<select value={cid} onChange={e => setCid(e.target.value)}><option value="">Select cinema</option>{cin.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label>Time<select value={si} onChange={e => setSi(e.target.value)} disabled={!m}><option value="">{m ? 'Select time' : 'Pick movie first'}</option>{shows.map((s, k) => <option key={s.t} value={k}>{s.t} · {s.f}</option>)}</select></label>
      <button className="btn" disabled={!ok} onClick={go}>Book</button>
    </div></div>
  )
}
