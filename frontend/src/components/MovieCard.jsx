import { Link } from 'react-router-dom'
import Poster from './Poster.jsx'
import { glow, langLabel } from '../data'
export default function MovieCard({ m, match }) {
  const now = m.status === 'now'
  return (
    <div className="mc" style={{ '--glow': glow(m) }}>
      <Link to={`/movie/${m.id}`} className="card" aria-label={`${m.title} details`}>
        <div className="poster" style={{ background: m.bg }}>
          <Poster m={m} />
          <span className="pt">{m.title}</span>
          {m.cert ? <span className="badge">{m.cert}</span> : m.rating > 0 ? <span className="badge">★ {m.rating}</span> : null}
          {match && <span className="badge m">{match}% match</span>}
        </div>
      </Link>
      <div className="ci">
        <h3>{m.title}</h3>
        <p>{m.genres.slice(0, 3).join(' · ')}</p>
        <p>{langLabel(m)}</p>
        <p className="mm">{m.release && <span>{m.release}</span>}{m.dur && <span>{m.dur}</span>}{m.rating > 0 && <span>★ {m.rating}</span>}</p>
        <div className="cacts">
          <Link className="btn sm alt" to={`/movie/${m.id}`}>View Details</Link>
          {now ? <Link className="btn sm" to={`/showtimes/${m.id}`}>Book Tickets</Link> : <span className="btn sm alt off" aria-disabled="true">Coming soon</span>}
        </div>
      </div>
    </div>
  )
}
