import { Link } from 'react-router-dom'
import Poster from './Poster.jsx'
import { langLabel } from '../data'

export default function MovieCard({ m, match }) {
  const now = m.status === 'now'
  return (
    <div className="mc">
      <Link to={`/movie/${m.id}`} className="card" aria-label={`${m.title} details`}>
        <div className="poster" style={{ background: m.bg }}>
          <Poster m={m} />
          <span className="pt">{m.title}</span>
          {m.cert ? <span className="badge">{m.cert}</span> : m.rating > 0 ? <span className="badge">★ {m.rating}</span> : null}
          {match && <span className="badge m">{match}% match</span>}
        </div>
      </Link>
      <div className="ci">
        <h3><Link to={`/movie/${m.id}`}>{m.title}</Link></h3>
        <p>{m.genres.slice(0, 2).join(' / ')} — {langLabel(m)}</p>
        <p className="mm">{m.dur && <span>{m.dur}</span>}{m.release && <span>{m.release}</span>}</p>
        <div className="cacts">
          {now
            ? <Link className="btn white sm" to={`/showtimes/${m.id}`}>Book Seats</Link>
            : <Link className="btn alt sm" to={`/movie/${m.id}`}>Coming Soon</Link>}
          <Link className="btn alt sm" to={`/movie/${m.id}`}>Details</Link>
        </div>
      </div>
    </div>
  )
}
