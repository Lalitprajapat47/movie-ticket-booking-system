import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import MovieCard from '../components/MovieCard.jsx'
import { MOVIES, GENRES, LANGS, FORMATS, CITIES, sortMovies } from '../data'
import { matchScores } from '../ai'
import { useApp } from '../store.jsx'

const PER = 12
const Group = ({ title, opts, val, on }) => (
  <div className="fg">
    <h4>{title}</h4>
    <div className="chips">
      {opts.map(o => <button type="button" key={o} className={val === o ? 'chip on' : 'chip'} onClick={() => on(val === o ? '' : o)}>{o}</button>)}
    </div>
  </div>
)
const EMPTY = { genre: '', lang: '', fmt: '', rating: 0, status: '', savedOnly: false }

export default function Listing() {
  const [sp, setSp] = useSearchParams()
  const { track, city, setCity, events, watchlist } = useApp()
  const [f, setF] = useState({ ...EMPTY, genre: sp.get('genre') || '', lang: sp.get('lang') || '' })
  const [q, setQ] = useState(sp.get('q') || '')
  const [sort, setSort] = useState('featured')
  const [page, setPage] = useState(1)

  useEffect(() => {
    setQ(sp.get('q') || '')
    setF(x => ({ ...x, genre: sp.get('genre') || '', lang: sp.get('lang') || '' }))
    setPage(1)
  }, [sp])

  const set = (k, v) => {
    setF(prev => ({ ...prev, [k]: v }))
    setPage(1)
    if (k === 'genre' && v) track('genre', { genre: v })
  }

  const match = matchScores(events)
  let list = MOVIES.filter(m =>
    (!f.genre || m.genres.includes(f.genre)) &&
    (!f.lang || m.langs.includes(f.lang)) &&
    (!f.fmt || m.formats.includes(f.fmt)) &&
    ((m.rating || 0) >= f.rating) &&
    (!f.status || m.status === f.status) &&
    (!f.savedOnly || watchlist.includes(m.id)) &&
    (!q || [m.title, m.genres.join(' '), m.langs.join(' '), m.director, (m.cast || []).join(' ')].join(' ').toLowerCase().includes(q.toLowerCase()))
  )

  const mins = d => { const x = /(\d+)h\s*(\d+)?/.exec(d || ''); return x ? +x[1] * 60 + +(x[2] || 0) : 9999 }
  const when = m => (m.release ? Date.parse(m.release) || 0 : 0)
  list = [...list].sort((a, b) =>
    sort === 'title' ? a.title.localeCompare(b.title)
      : sort === 'za' ? b.title.localeCompare(a.title)
        : sort === 'short' ? mins(a.dur) - mins(b.dur)
          : sort === 'new' ? when(b) - when(a)
            : sort === 'rating' ? (b.rating || 0) - (a.rating || 0)
              : sortMovies(a, b)
  )

  const pages = Math.max(1, Math.ceil(list.length / PER))
  const curPage = Math.min(page, pages)
  const clear = () => { setF(EMPTY); setQ(''); setSp({}); setPage(1) }

  return (
    <div className="wrap">
      <p className="crumb">Home › Movies</p>
      <h1 className="metal">Movies in {city}</h1>
      <div className="lay">
        <aside className="side panel">
          <div className="fh"><h3>Filters</h3><button className="lnk" onClick={clear}>Clear all</button></div>
          <Group title="Location" opts={CITIES} val={city} on={v => v && setCity(v)} />
          {watchlist.length > 0 && (
            <div className="fg">
              <h4>Saved</h4>
              <div className="chips">
                <button type="button" className={f.savedOnly ? 'chip on' : 'chip'} onClick={() => set('savedOnly', !f.savedOnly)}>
                  Watchlist ({watchlist.length})
                </button>
              </div>
            </div>
          )}
          <Group title="Language" opts={LANGS} val={f.lang} on={v => set('lang', v)} />
          <Group title="Genres" opts={GENRES} val={f.genre} on={v => set('genre', v)} />
          <Group title="Format" opts={FORMATS} val={f.fmt} on={v => set('fmt', v)} />
          <Group title="Rating" opts={['7+', '8+']} val={f.rating ? `${f.rating}+` : ''} on={v => set('rating', v ? parseInt(v, 10) : 0)} />
          <Group title="Release status" opts={['Now showing', 'Upcoming']} val={f.status === 'now' ? 'Now showing' : f.status === 'upcoming' ? 'Upcoming' : ''} on={v => set('status', v === 'Now showing' ? 'now' : v === 'Upcoming' ? 'upcoming' : '')} />
        </aside>
        <div>
          <div className="lbar">
            <p className="dim" style={{ margin: 0, flex: 1 }}>{list.length} movie{list.length !== 1 && 's'} found</p>
            <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort">
              <option value="featured">Featured</option>
              <option value="new">Newest release</option>
              <option value="rating">Top rated</option>
              <option value="title">A–Z</option>
              <option value="za">Z–A</option>
              <option value="short">Shortest runtime</option>
            </select>
          </div>
          {q && <div className="chips"><span className="dim">Results for</span><button className="chip on" onClick={() => setSp({})} aria-label="Clear search">“{q}” ✕</button></div>}
          {list.length ? <div className="grid">{list.slice((curPage - 1) * PER, curPage * PER).map(m => <MovieCard key={m.id} m={m} match={match?.[m.id]} />)}</div>
            : <p className="empty">No movies match these filters. Click “Clear all” to see every movie.</p>}
          <div className="pager">
            <button disabled={curPage <= 1} onClick={() => setPage(curPage - 1)}>Previous</button>
            <span>Page {curPage} of {pages}</span>
            <button disabled={curPage >= pages} onClick={() => setPage(curPage + 1)}>Next</button>
          </div>
        </div>
      </div>
    </div>
  )
}
