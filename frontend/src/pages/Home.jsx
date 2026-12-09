import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import MovieCard from '../components/MovieCard.jsx'
import Poster, { Backdrop } from '../components/Poster.jsx'
import SearchBox from '../components/SearchBox.jsx'
import QuickBook from '../components/QuickBook.jsx'
import { MOVIES, GENRES, OFFERS, LANGS, glow, sortMovies, langLabel } from '../data'
import { matchScores } from '../ai'
import { useApp } from '../store.jsx'
const GC = { Mythological: '#f59e0b', Crime: '#94a3b8', Adventure: '#22c55e', Spy: '#0ea5e9', War: '#65a30d', Sports: '#10b981', Action: '#ef4444', Drama: '#a78bfa', Comedy: '#f59e0b', Thriller: '#64748b', 'Sci-Fi': '#38bdf8', Romance: '#f472b6', Animation: '#34d399', Horror: '#b91c1c' }
const Row = ({ title, list, to, match, ranked }) => list.length ? (
  <section>
    <div className="rh"><h2>{title}</h2>{to && <Link to={to} className="more">See all →</Link>}</div>
    <div className="hrow">{list.map((m, i) => ranked
      ? <div key={m.id} className="rank"><b aria-hidden="true">{i + 1}</b><MovieCard m={m} match={match?.[m.id]} /></div>
      : <div key={m.id} className="hi"><MovieCard m={m} match={match?.[m.id]} /></div>)}</div>
  </section>) : null
export default function Home() {
  const { city, events, track } = useApp(); const [i, setI] = useState(0)
  const match = matchScores(events)
  const now = MOVIES.filter(m => m.status === 'now'), up = MOVIES.filter(m => m.status === 'upcoming')
  const top = [...now].sort(sortMovies), slides = top.slice(0, 4), s = slides[i]
  useEffect(() => { if (slides.length < 2) return; const t = setTimeout(() => setI(x => (x + 1) % slides.length), 4500); return () => clearTimeout(t) }, [i, slides.length])
  return (<>
    <section className="hero" style={{ '--glow': glow(s) }}>
      <span className="ghost" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
      <div className="hw">
        <div className="ht" key={s.id}>
          <span className="eyebrow rise">Now showing in {city}</span>
          <h1 className="sweep rise">{s.title}</h1>
          <div className="meta rise">
            {match?.[s.id] && <span className="match">{match[s.id]}% Match</span>}{s.rating > 0 && <span>★ {s.rating}</span>}{s.cert && <span className="pill">{s.cert}</span>}{s.dur && <span>{s.dur}</span>}<i className="dotsep" />
            <span>{s.genres.join(' · ')}</span><i className="dotsep" /><span>{langLabel(s)}</span>
          </div>
          <p className="hs rise">{s.syn}</p>
          <div className="acts rise"><Link className="btn" to={`/showtimes/${s.id}`}>Book Tickets</Link><Link className="btn alt" to={`/movie/${s.id}`}>View Details</Link></div>
        </div>
        <div className="hp"><Link to={`/movie/${s.id}`} className="bp" aria-label={s.title}><Poster m={s} /></Link></div>
      </div>
      <div className="hsw"><SearchBox className="bsearch" placeholder="Search a movie or genre" button={<button className="btn">Search</button>} /></div>
      <div className="hn">{slides.map((m, k) => <button key={m.id} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`Show ${m.title}`}><i key={k === i ? 'a' + i : 'b'} />{String(k + 1).padStart(2, '0')}</button>)}</div>
    </section>
    <QuickBook />
    <div className="wrap">
      <Row title={match ? 'Picked for you' : 'Featured this week'} list={top.slice(0, 5)} to="/movies" match={match} ranked />
      <Row title="More now showing" list={top.slice(5)} to="/movies" match={match} />
      <section><div className="rh"><h2>Browse by language</h2></div><div className="chips">{LANGS.map(l => <Link key={l} className="chip" to={`/movies?lang=${l}`}>{l}</Link>)}</div></section>
      <Row title="Coming soon" list={up} to="/movies" match={match} />
      <section><div className="rh"><h2>Explore by genre</h2></div>
        <div className="gen">{GENRES.map(g => <Link key={g} className="gt" style={{ '--g': GC[g] || '#8b5cf6' }} to={`/movies?genre=${g}`} onClick={() => track('genre', { genre: g })}>{g}</Link>)}</div></section>
      <section><div className="rh"><h2>Featured</h2></div>
        <div className="feat">{top.slice(0, 3).map(m => <Link key={m.id} to={`/movie/${m.id}`} className="fcard" style={{ background: m.bg }}><div className="fcbg" aria-hidden="true"><Backdrop m={m} /></div><h3>{m.title}</h3><p>{m.syn}</p>{m.rating > 0 && <b>★ {m.rating}</b>}</Link>)}</div></section>
      <section><div className="rh"><h2>Offers for you</h2></div>
        <div className="feat">{OFFERS.map(o => <div key={o.code} className="offer cpn"><b>{o.t}</b><p>{o.d}</p><code>{o.code}</code></div>)}</div></section>
    </div>
  </>)
}
