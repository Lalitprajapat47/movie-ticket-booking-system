import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { byId, glow } from '../data'
import { matchScores } from '../ai'
import { useApp } from '../store.jsx'
import Poster from '../components/Poster.jsx'
import ShowPicker from '../components/ShowPicker.jsx'
const REVIEWS = [['Ananya', 5, 'Loved every minute. Go for the biggest screen.'], ['Rahul', 4, 'Great story and music, slightly long.'], ['Sameer', 4, 'Solid performances all around.']]
const initials = n => n.replace('Voices: ', '').split(' ').map(x => x[0]).slice(0, 2).join('')
export default function Details() {
  const { id } = useParams(); const m = byId(id); const { track, events } = useApp(); const [trailer, setTrailer] = useState(false), [liked, setLiked] = useState(false), [saved, setSaved] = useState(false)
  useEffect(() => { if (m) track('view', { movieId: m.id }) }, [id])
  if (!m) return <div className="wrap"><h1>Movie not found</h1><Link to="/movies" className="btn">Browse movies</Link></div>
  const mt = matchScores(events)?.[m.id], avg = (REVIEWS.reduce((a, r) => a + r[1], 0) / REVIEWS.length).toFixed(1)
  return (<div style={{ '--glow': glow(m) }}>
    <section className="mhero">
      <div className="bgart" style={{ background: m.bg }}><Poster m={m} /></div>
      <div className="mh">
        <div className="mposter" style={{ background: m.bg }}><Poster m={m} /><span className="pt">{m.title}</span></div>
        <div>
          <span className="eyebrow">{m.status === 'now' ? 'Now showing' : 'Coming soon'}</span>
          <h1 className="sweep">{m.title}</h1>
          <div className="meta">
            {mt && <span className="match">{mt}% Match</span>}
            {m.rating > 0 ? <span>★ {m.rating}/10</span> : <span>Releases {m.release}</span>}
            <span className="pill">{m.lang}</span><span>{m.dur}</span><span className="pill">{m.formats.at(-1)}</span>
          </div>
          <p className="syn">{m.syn}</p>
          <div className="acts">
            <button className="btn" onClick={() => { setTrailer(true); track('trailer', { movieId: m.id }) }}>▶ Watch trailer</button>
            {m.status === 'now' && <a className="btn alt" href="#shows">Book tickets</a>}
            <button className={saved ? 'rbtn on' : 'rbtn'} aria-pressed={saved} aria-label="Add to watchlist" title="Watchlist" onClick={() => setSaved(!saved)}>{saved ? '✓' : '+'}</button>
            <button className={liked ? 'rbtn on' : 'rbtn'} aria-pressed={liked} aria-label="Like" title="Like" onClick={() => setLiked(!liked)}>♥</button>
          </div>
        </div>
        <div className="facts">
          <div><span>Cast: </span><b>{m.cast.join(', ')}</b></div>
          <div><span>Genres: </span><b>{m.genres.join(', ')}</b></div>
          <div><span>Formats: </span><b>{m.formats.join(', ')}</b></div>
        </div>
      </div>
    </section>
    <div className="wrap">
      {trailer && <div className="modal" onClick={() => setTrailer(false)}><div className="player" style={{ background: m.bg }} onClick={e => e.stopPropagation()}><h3>{m.title} – Official Trailer</h3><p>Trailer preview (demo)</p><button className="btn" onClick={() => setTrailer(false)}>Close</button></div></div>}
      {m.status === 'now' ? <section id="shows" style={{ marginTop: 0 }}><ShowPicker movie={m} /></section> : <p className="empty">Bookings open closer to the release date, {m.release}.</p>}
      <h2>Gallery</h2>
      <div className="gal">{['center', 'top', 'bottom'].map((o, i) => <div key={i} style={{ background: m.bg }}><div className="gz" style={{ transformOrigin: `50% ${o === 'center' ? '50%' : o === 'top' ? '10%' : '90%'}`, transform: `scale(${i ? 1.9 : 1.1})` }}><Poster m={m} /></div></div>)}</div>
      <h2>Cast</h2>
      <div className="cast">{m.cast.map(c => <div key={c}><i>{initials(c)}</i>{c.replace('Voices: ', '')}</div>)}</div>
      <h2>Reviews <span className="dim" style={{ fontSize: '1rem', fontWeight: 400 }}>· ★ {avg} from {REVIEWS.length} viewers</span></h2>
      <div className="feat">{REVIEWS.map(([n, s, t]) => <div key={n} className="offer"><b>{n}</b> <span className="stars">{'★'.repeat(s)}{'☆'.repeat(5 - s)}</span><p>{t}</p></div>)}</div>
    </div>
  </div>)
}
