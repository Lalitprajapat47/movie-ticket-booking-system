import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../store.jsx'
import { CINEMAS, SHOWS, dates, dayParts } from '../data'
export default function ShowPicker({ movie }) {
  const { city, track } = useApp(); const nav = useNavigate()
  const D = dates(); const [d, setD] = useState(D[0].key)
  const cin = CINEMAS.filter(c => c.city === city)
  const shows = SHOWS.filter(s => movie.formats.includes(s.f))
  return (
    <section>
      <h2>Cinemas &amp; showtimes in {city}</h2>
      <p className="dnote">Demo data: cinemas, dates and showtimes below are sample data for this project, not live cinema listings.</p>
      <div className="dstrip" role="tablist" aria-label="Show date">{D.map((x, k) => { const p = dayParts(x.key); return (
        <button key={x.key} role="tab" aria-selected={d === x.key} className={d === x.key ? 'dcard on' : 'dcard'} onClick={() => setD(x.key)}><small>{k === 0 ? 'Today' : p.wd}</small><b>{p.dd}</b><small>{p.mon}</small></button>) })}</div>
      {cin.map(c => (
        <div className="cin" key={c.id}>
          <div><h4>{c.name}</h4><p className="sub">{c.city} · Dolby Atmos · Recliners</p></div>
          <div className="chips">{shows.map(s => (
            <button key={s.t} className="show" onClick={() => {
              track('cinema', { movieId: movie.id, cinema: c.name }); track('showtime', { movieId: movie.id, time: s.t, fmt: s.f })
              nav(`/book/${movie.id}?c=${c.id}&d=${d}&t=${encodeURIComponent(s.t)}&f=${s.f}`)
            }}>{s.t}<small>{s.f}</small></button>))}</div>
        </div>))}
    </section>
  )
}
