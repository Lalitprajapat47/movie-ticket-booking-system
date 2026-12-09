import { useEffect, useState } from 'react'
import { useParams, Link, useLocation } from 'react-router-dom'
import { byId, glow } from '../data'
import { matchScores } from '../ai'
import { api } from '../api.js'
import { useApp } from '../store.jsx'
import Poster, { Backdrop } from '../components/Poster.jsx'
import ShowPicker from '../components/ShowPicker.jsx'

const BASE_REVIEWS = [
  { id: 'd1', name: 'Ananya', rating: 5, comment: 'Loved every minute. Go for the biggest screen.' },
  { id: 'd2', name: 'Rahul', rating: 4, comment: 'Great story and music, slightly long.' },
  { id: 'd3', name: 'Sameer', rating: 4, comment: 'Solid performances all around.' },
]
const initials = n => n.replace('Voices: ', '').split(' ').map(x => x[0]).slice(0, 2).join('')

export default function Details() {
  const { id } = useParams()
  const loc = useLocation()
  const m = byId(id)
  const { track, events, user, watchlist, toggleWatchlist, likes, toggleLike } = useApp()
  const [trailer, setTrailer] = useState(false)
  const [reviews, setReviews] = useState([])
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [rMsg, setRMsg] = useState('')
  const [rBusy, setRBusy] = useState(false)

  useEffect(() => {
    if (!m) return
    track('view', { movieId: m.id })
    api(`/movies/${m.id}/reviews`).then(setReviews).catch(() => setReviews([]))
  }, [id])

  useEffect(() => {
    if (!trailer) return
    const h = e => { if (e.key === 'Escape') setTrailer(false) }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [trailer])

  if (!m) return <div className="wrap"><h1>Movie not found</h1><Link to="/movies" className="btn">Browse movies</Link></div>

  const saved = watchlist.includes(m.id)
  const liked = likes.includes(m.id)
  const mt = matchScores(events)?.[m.id]
  const allReviews = [...reviews, ...BASE_REVIEWS]
  const avg = (allReviews.reduce((a, r) => a + r.rating, 0) / allReviews.length).toFixed(1)

  const submitReview = async e => {
    e.preventDefault()
    setRMsg('')
    if (comment.trim().length < 3) return setRMsg('Please write at least 3 characters.')
    setRBusy(true)
    try {
      const savedRev = await api(`/movies/${m.id}/reviews`, {
        method: 'POST',
        body: { rating, comment: comment.trim() },
      })
      setReviews(prev => [savedRev, ...prev.filter(x => x.id !== savedRev.id)])
      setComment('')
      setRMsg('Review saved!')
    } catch (err) {
      setRMsg(err.message || 'Could not save review right now.')
    }
    setRBusy(false)
  }

  return (
    <div style={{ '--glow': glow(m) }}>
      <section className="mhero">
        <div className="bgart" style={{ background: m.bg }}><Backdrop m={m} /></div>
        <div className="mhero-scrim" aria-hidden="true" />
        <div className="mh">
          <div className="mposter" style={{ background: m.bg }}><Poster m={m} /><span className="pt">{m.title}</span></div>
          <div className="minfo">
            <div className="kicker">{m.status === 'now' ? 'Now showing' : 'Coming soon'}</div>
            <h1>{m.title}</h1>
            <div className="hmeta">
              {mt && <span className="match">{mt}% Match</span>}
              {m.release && <span>{m.release}</span>}
              {m.cert && <span className="pill">{m.cert}</span>}
              {m.dur && <span>{m.dur}</span>}
              <span className="pill">{m.formats.join(' / ')}</span>
            </div>
            <div className="hacts" style={{ margin: '18px 0 22px' }}>
              {m.status === 'now' && <a className="btn white" href="#shows">Book Tickets</a>}
              <button className="btn alt" onClick={() => { setTrailer(true); track('trailer', { movieId: m.id }) }}>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                Watch Trailer
              </button>
              <button className={saved ? 'rbtn on' : 'rbtn'} aria-pressed={saved} aria-label={saved ? 'Remove from watchlist' : 'Add to watchlist'} title={saved ? 'In My List' : 'Add to My List'} onClick={() => toggleWatchlist(m.id)}>{saved ? '✓' : '+'}</button>
              <button className={liked ? 'rbtn on' : 'rbtn'} aria-pressed={liked} aria-label={liked ? 'Unlike' : 'Like'} title={liked ? 'Liked' : 'Like'} onClick={() => toggleLike(m.id)}>♥</button>
            </div>
            <div className="msplit">
              <p className="syn">{m.syn}</p>
              <dl className="facts">
                {m.director && <div><dt>Director:</dt><dd>{m.director}</dd></div>}
                <div><dt>Cast:</dt><dd>{m.cast.join(', ')}</dd></div>
                <div><dt>Genres:</dt><dd>{m.genres.join(', ')}</dd></div>
                <div><dt>Languages:</dt><dd>{m.langs.join(', ')}</dd></div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap">
        {trailer && (
          <div className="modal" onClick={() => setTrailer(false)} role="dialog" aria-modal="true" aria-label={`${m.title} trailer preview`}>
            <div className="player" style={{ background: m.bg }} onClick={e => e.stopPropagation()}>
              <div className="pbg" aria-hidden="true"><Backdrop m={m} /></div>
              <div className="pin">
                <div className="kicker" style={{ marginBottom: 8 }}>Official Preview</div>
                <h3>{m.title}</h3>
                <p className="dim">{m.genres.join(' / ')} — {m.dur}{m.cert ? ` (${m.cert})` : ''}</p>
                <p style={{ margin: '14px 0 22px', color: '#e5e5ef' }}>{m.syn}</p>
                <div className="hacts" style={{ justifyContent: 'center' }}>
                  {m.status === 'now' && <Link className="btn white" to={`/showtimes/${m.id}`} onClick={() => setTrailer(false)}>Book Tickets</Link>}
                  <button className="btn alt" onClick={() => setTrailer(false)}>Close</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {m.status === 'now'
          ? <section id="shows" style={{ marginTop: 0 }}><ShowPicker movie={m} /></section>
          : <p className="empty">Bookings open closer to the release date, {m.release}.</p>}

        <h2>Gallery</h2>
        <div className="gal">
          {['center', 'top', 'bottom'].map((o, i) => (
            <div key={i} style={{ background: m.bg }}>
              <div className="gz" style={{ transformOrigin: `50% ${o === 'center' ? '50%' : o === 'top' ? '10%' : '90%'}`, transform: `scale(${i ? 1.7 : 1.08})` }}>
                {i === 0 ? <Backdrop m={m} /> : <Poster m={m} />}
              </div>
            </div>
          ))}
        </div>

        <h2>Cast</h2>
        <div className="cast">{m.cast.map(c => <div key={c}><i>{initials(c)}</i>{c.replace('Voices: ', '')}</div>)}</div>

        <h2>Reviews <span className="dim" style={{ fontSize: '1rem', fontWeight: 400 }}>— ★ {avg} ({allReviews.length} reviews)</span></h2>
        <div className="panel" style={{ marginBottom: 16 }}>
          {user ? (
            <form className="rform" onSubmit={submitReview}>
              <div className="rstars" role="radiogroup" aria-label="Your rating">
                <span className="dim" style={{ marginRight: 6 }}>Your rating:</span>
                {[1, 2, 3, 4, 5].map(s => (
                  <button key={s} type="button" className={s <= rating ? 'on' : ''} aria-label={`${s} stars`} onClick={() => setRating(s)}>★</button>
                ))}
              </div>
              <div className="rrow">
                <input value={comment} onChange={e => setComment(e.target.value)} placeholder={`Share your thoughts on ${m.title}…`} maxLength={500} aria-label="Write a review" />
                <button className="btn white sm" disabled={rBusy}>{rBusy ? 'Saving…' : 'Post Review'}</button>
              </div>
              {rMsg && <p className="note" style={{ margin: '6px 0 0' }}>{rMsg}</p>}
            </form>
          ) : (
            <p className="dim" style={{ margin: 0 }}>
              <Link to="/login" state={{ from: loc.pathname }} style={{ color: '#fff', fontWeight: 600 }}>Sign in</Link> to post your review.
            </p>
          )}
        </div>
        <div className="feat">
          {allReviews.map(r => (
            <div key={r.id} className="offer">
              <b>{r.name}</b> <span className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
              <p>{r.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
