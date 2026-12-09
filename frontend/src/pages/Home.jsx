import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import MovieCard from '../components/MovieCard.jsx'
import Poster, { Backdrop } from '../components/Poster.jsx'
import QuickBook from '../components/QuickBook.jsx'
import { MOVIES, CINEMAS, SHOWS, GENRES, OFFERS, LANGS, dates, sortMovies, langLabel } from '../data'
import { matchScores } from '../ai'
import { useApp } from '../store.jsx'

const Row = ({ title, list, to, match, ranked }) => list.length ? (
  <section className="sec">
    <div className="rh"><h2>{title}</h2>{to && <Link to={to} className="more">View all →</Link>}</div>
    <div className="hrow">
      {list.map((m, i) => ranked
        ? <div key={m.id} className="rank"><b aria-hidden="true">{String(i + 1).padStart(2, '0')}</b><MovieCard m={m} match={match?.[m.id]} /></div>
        : <div key={m.id} className="hi"><MovieCard m={m} match={match?.[m.id]} /></div>)}
    </div>
  </section>
) : null

export default function Home() {
  const { city, events, track, watchlist, toggleWatchlist } = useApp()
  const nav = useNavigate()
  const [i, setI] = useState(0)
  const match = matchScores(events)

  const now = MOVIES.filter(m => m.status === 'now')
  const up = MOVIES.filter(m => m.status === 'upcoming')
  const top = [...now].sort(sortMovies)
  // Prioritize movies with photographic backdrops/posters in the hero spotlight strip
  const slides = [...top]
    .sort((a, b) => (b.backdrop ? 2 : b.poster ? 1 : 0) - (a.backdrop ? 2 : a.poster ? 1 : 0))
    .slice(0, 5)
  const s = slides[i] || slides[0]

  useEffect(() => {
    if (slides.length < 2) return
    const t = setTimeout(() => setI(x => (x + 1) % slides.length), 6500)
    return () => clearTimeout(t)
  }, [i, slides.length])

  const cityCinemas = CINEMAS.filter(c => c.city === city)
  const defaultCinema = cityCinemas[0] || CINEMAS[0]
  const todayKey = dates()[0].key
  const heroShows = s ? SHOWS.filter(sh => s.formats.includes(sh.f)).slice(0, 5) : []
  const saved = s ? watchlist.includes(s.id) : false

  const pickSession = sh => {
    track('cinema', { movieId: s.id, cinema: defaultCinema.name })
    track('showtime', { movieId: s.id, time: sh.t, fmt: sh.f })
    nav(`/book/${s.id}?c=${defaultCinema.id}&d=${todayKey}&t=${encodeURIComponent(sh.t)}&f=${sh.f}`)
  }

  return (
    <>
      {s && (
        <section className="hero">
          <div className="hero-bg" key={'bg-' + s.id}>
            <Backdrop m={s} />
          </div>
          <div className="hero-scrim" aria-hidden="true" />

          <div className="hero-inner">
            <div className="hleft" key={s.id}>
              <div className="kicker">Now showing in {city}</div>

              <div className="htitle-row">
                <span className="hnum" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h1 className="htitle">{s.title}</h1>
              </div>

              <div className="hmeta">
                {match?.[s.id] && <span className="match">{match[s.id]}% Match</span>}
                {s.rating > 0 && <span className="hstars">★ {s.rating}</span>}
                <span className="hgenres">{s.genres.slice(0, 3).join(' / ')}</span>
                {s.cert && <span className="pill">{s.cert}</span>}
                {s.dur && <span className="pill">{s.dur}</span>}
                <span className="pill">{s.formats.at(-1)}</span>
                <span className="dim">{langLabel(s)}</span>
              </div>

              <p className="hsyn">{s.syn}</p>

              <div className="hsched">
                <span className="hsched-lbl">Today at {defaultCinema.name}</span>
                <div className="hsched-row">
                  {heroShows.map(sh => (
                    <button key={sh.t} className="timechip" onClick={() => pickSession(sh)} title={`Book ${sh.t} (${sh.f})`}>
                      <span>{sh.t}</span>
                      <small>{sh.f}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div className="hacts">
                <Link className="btn white" to={`/showtimes/${s.id}`}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                  Book Tickets
                </Link>
                <Link className="btn alt" to={`/movie/${s.id}`}>More Info</Link>
                <button
                  className={saved ? 'rbtn on' : 'rbtn'}
                  onClick={() => toggleWatchlist(s.id)}
                  aria-label={saved ? 'Remove from watchlist' : 'Add to watchlist'}
                  title={saved ? 'In My List' : 'Add to My List'}
                >
                  {saved ? '✓' : '+'}
                </button>
              </div>
            </div>

            <div className="hright">
              <div className="hstrip-top">
                <span className="kicker sm">Featured lineup</span>
                <div className="harrows">
                  <button className="arr" onClick={() => setI(x => (x - 1 + slides.length) % slides.length)} aria-label="Previous movie">‹</button>
                  <button className="arr next" onClick={() => setI(x => (x + 1) % slides.length)} aria-label="Next movie">›</button>
                </div>
              </div>

              <div className="hcards" role="tablist" aria-label="Featured movies">
                {slides.map((m, k) => (
                  <button
                    key={m.id}
                    role="tab"
                    aria-selected={k === i}
                    className={'hcard' + (k === i ? ' on' : '')}
                    onClick={() => setI(k)}
                  >
                    <span className="hc-num">{String(k + 1).padStart(2, '0')}</span>
                    <div className="hc-box">
                      <Poster m={m} />
                      <div className="hc-cap">
                        <b>{m.title}</b>
                        <small>{m.genres[0]}</small>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <QuickBook />

      <div className="wrap">
        <Row title={match ? 'Picked for you' : `Top picks in ${city}`} list={top.slice(0, 6)} to="/movies" match={match} ranked />
        <Row title="Now in theaters" list={top.slice(4)} to="/movies" match={match} />

        <section className="sec">
          <div className="rh"><h2>Languages</h2><Link to="/movies" className="more">Explore all →</Link></div>
          <div className="chips">{LANGS.map(l => <Link key={l} className="chip" to={`/movies?lang=${l}`}>{l}</Link>)}</div>
        </section>

        <Row title="Coming soon" list={up} to="/movies" match={match} />

        <section className="sec">
          <div className="rh"><h2>Browse by genre</h2></div>
          <div className="gen">
            {GENRES.map(g => (
              <Link key={g} className="gt" to={`/movies?genre=${g}`} onClick={() => track('genre', { genre: g })}>
                <span>{g}</span>
                <small aria-hidden="true">→</small>
              </Link>
            ))}
          </div>
        </section>

        <section className="sec">
          <div className="rh"><h2>Cinema offers</h2></div>
          <div className="feat">
            {OFFERS.map(o => (
              <div key={o.code} className="offer cpn">
                <b>{o.t}</b>
                <p>{o.d}</p>
                <code>{o.code}</code>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
