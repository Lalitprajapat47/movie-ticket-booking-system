import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MOVIES } from '../data'
import { useApp } from '../store.jsx'
import Poster from './Poster.jsx'
// One search box used everywhere: live suggestions (title / genre / language), keyboard friendly.
export default function SearchBox({ className = 'hsearch', placeholder = 'Search movies, genres…', button }) {
  const { track } = useApp(); const nav = useNavigate(); const box = useRef(null)
  const [q, setQ] = useState(''), [open, setOpen] = useState(false), [cur, setCur] = useState(-1)
  const t = q.trim().toLowerCase()
  const hits = t ? MOVIES.filter(m => [m.title, m.genres.join(' '), m.langs.join(' '), m.director, (m.cast || []).join(' ')].join(' ').toLowerCase().includes(t)).slice(0, 5) : []
  useEffect(() => { const h = e => { if (!box.current?.contains(e.target)) setOpen(false) }; document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h) }, [])
  const goMovie = m => { track('search', { q: q.trim() }); setOpen(false); setQ(''); nav(`/movie/${m.id}`) }
  const submit = e => {
    e.preventDefault()
    if (cur >= 0 && hits[cur]) return goMovie(hits[cur])
    if (!q.trim()) return
    track('search', { q: q.trim() }); setOpen(false); nav(`/movies?q=${encodeURIComponent(q.trim())}`)
  }
  const key = e => {
    if (e.key === 'Escape') setOpen(false)
    else if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setCur(c => Math.min(c + 1, hits.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setCur(c => Math.max(c - 1, -1)) }
  }
  return (
    <form ref={box} className={className} onSubmit={submit} role="search">
      <input value={q} onChange={e => { setQ(e.target.value); setOpen(true); setCur(-1) }} onFocus={() => setOpen(true)} onKeyDown={key}
        placeholder={placeholder} aria-label="Search movies" role="combobox" aria-expanded={open && !!t} aria-controls="sb-list" autoComplete="off" />
      {button || <button aria-label="Search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg></button>}
      {open && t && (
        <ul id="sb-list" className="sbl" role="listbox">
          {hits.map((m, i) => (
            <li key={m.id} role="option" aria-selected={i === cur} className={i === cur ? 'on' : ''} onMouseEnter={() => setCur(i)} onMouseDown={e => { e.preventDefault(); goMovie(m) }}>
              <span className="sbp" style={{ background: m.bg }}><Poster m={m} /></span>
              <span><b>{m.title}</b><small>{m.genres.slice(0, 3).join(' · ')} · {m.langs[0]}</small></span>
            </li>))}
          {!hits.length && <li className="none">No movie found for “{q.trim()}”</li>}
          {hits.length > 0 && <li className="all" onMouseDown={e => { e.preventDefault(); submit(e) }}>See all results for “{q.trim()}” →</li>}
        </ul>)}
    </form>
  )
}
