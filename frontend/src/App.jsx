import { useState } from 'react'
import { Routes, Route, Link, NavLink, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { useApp } from './store.jsx'
import { CITIES } from './data'
import Auth from './pages/Auth.jsx'
import SearchBox from './components/SearchBox.jsx'
import { BrandMark, BrandLogo } from './components/Logo.jsx'
import Home from './pages/Home.jsx'
import Listing from './pages/Listing.jsx'
import Details from './pages/Details.jsx'
import Showtimes from './pages/Showtimes.jsx'
import Booking from './pages/Booking.jsx'
import Insights from './pages/Insights.jsx'
import Tickets from './pages/Tickets.jsx'
import About from './pages/About.jsx'
import { NewsList, NewsDetail } from './pages/News.jsx'

const P = {
  home: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  film: 'M4 4h16v16H4zM8 4v16M16 4v16M4 9h4M4 15h4M16 9h4M16 15h4',
  clock: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  spark: 'M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2zM19 17l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z',
  ticket: 'M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-3a2 2 0 0 0 0-4zM14 6v12',
  news: 'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM9 8h6M9 12h6M9 16h4',
  info: 'M12 11v6M12 7.5v.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  pin: 'M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10zM12 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
}
const NAV = [['/', 'Home', 'home'], ['/movies', 'Movies', 'film'], ['/showtimes', 'Shows', 'clock', 1], ['/insights', 'For You', 'spark'], ['/tickets', 'Tickets', 'ticket'], ['/news', 'News', 'news'], ['/about', 'About', 'info', 1]]

function Rail() {
  return (
    <aside className="rail" aria-label="Main navigation">
      <Link to="/" className="mark" aria-label="CineBook home"><BrandMark size={44} decorative /></Link>
      {NAV.map(([to, l, ic, hide]) => (
        <NavLink key={to} to={to} end={to === '/'} className={'ri' + (hide ? ' mo-hide' : '')} title={l}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={P[ic]} /></svg>{l}
        </NavLink>))}
    </aside>
  )
}
function Top() {
  const { city, setCity, user, logout } = useApp(); const nav = useNavigate(); const loc = useLocation()
  const [open, setOpen] = useState(() => !localStorage.getItem('cb_cityset'))
  const pick = c => { setCity(c); localStorage.setItem('cb_cityset', '1'); setOpen(false) }
  const from = { from: loc.pathname + loc.search }
  return (
    <header className="top">
      <Link to="/" className={'logo' + (loc.pathname === '/' ? ' logo-on' : '')}><BrandLogo size={30} /></Link>
      {loc.pathname !== '/' && <SearchBox />}
      <div className="topr">
        <button className="citybtn" onClick={() => setOpen(true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={P.pin} /></svg>{city}</button>
        {user ? <div className="usr"><span>Hi, {user.name.split(' ')[0]}</span><button className="btn sm alt" onClick={() => { logout(); nav('/') }}>Sign out</button></div>
          : <div className="usr"><button className="btn sm alt" onClick={() => nav('/login', { state: from })}>Sign in</button><button className="btn sm" onClick={() => nav('/signup', { state: from })}>Sign up</button></div>}
      </div>
      {open && <div className="modal" onClick={() => setOpen(false)}>
        <div className="cities" onClick={e => e.stopPropagation()}>
          <h3>Where are you watching?</h3><p className="dim" style={{ margin: '0 0 8px' }}>We'll show cinemas and showtimes near you.</p>
          <div className="chips">{CITIES.map(c => <button key={c} className={c === city ? 'chip on' : 'chip'} onClick={() => pick(c)}>{c}</button>)}</div>
        </div>
      </div>}
    </header>
  )
}
const Footer = () => (
  <footer className="ftr">
    <div className="fin">
      <div><Link to="/" className="flogo"><BrandLogo size={36} large /></Link><p>Book movie tickets in a few taps. Pick your city, your seat, your story.</p></div>
      <div><h4>Explore</h4><Link to="/movies">Movies</Link><Link to="/showtimes">Showtimes</Link><Link to="/tickets">My Tickets</Link></div>
      <div><h4>Company</h4><Link to="/about">About us</Link><Link to="/news">News &amp; Blog</Link><Link to="/insights">Recommendations</Link></div>
    </div>
    <div className="fcopy">© 2026 CineBook · Made with MERN</div>
  </footer>
)
function Protected({ children }) {
  const { user } = useApp(); const loc = useLocation()
  return user ? children : <Navigate to="/login" replace state={{ from: loc.pathname + loc.search, msg: 'Please sign in to continue.' }} />
}
export default function App() {
  const { pathname } = useLocation()
  return (
    <div className="shell">
      <Rail />
      <div className="main">
        <Top />
        <main key={pathname.split('/')[1]} className="rise">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/movies" element={<Listing />} />
            <Route path="/movie/:id" element={<Details />} />
            <Route path="/showtimes" element={<Showtimes />} />
            <Route path="/showtimes/:id" element={<Showtimes />} />
            <Route path="/login" element={<Auth mode="login" />} />
            <Route path="/signup" element={<Auth mode="register" />} />
            <Route path="/book/:id" element={<Protected><Booking /></Protected>} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/tickets" element={<Protected><Tickets /></Protected>} />
            <Route path="/about" element={<About />} />
            <Route path="/news" element={<NewsList />} />
            <Route path="/news/:id" element={<NewsDetail />} />
            <Route path="*" element={<div className="wrap"><h1>Page not found</h1><Link className="btn" to="/">Go to home</Link></div>} />
          </Routes>
        </main>
        <Footer />
      </div>
    </div>
  )
}