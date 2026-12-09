import { useState } from 'react'
import { Routes, Route, Link, NavLink, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { useApp } from './store.jsx'
import { CITIES } from './data'
import Auth from './pages/Auth.jsx'
import SearchBox from './components/SearchBox.jsx'
import { BrandLogo } from './components/Logo.jsx'
import Home from './pages/Home.jsx'
import Listing from './pages/Listing.jsx'
import Details from './pages/Details.jsx'
import Showtimes from './pages/Showtimes.jsx'
import Booking from './pages/Booking.jsx'
import Insights from './pages/Insights.jsx'
import Tickets from './pages/Tickets.jsx'
import About from './pages/About.jsx'
import { NewsList, NewsDetail } from './pages/News.jsx'

const ICONS = {
  home: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  film: 'M4 4h16v16H4zM8 4v16M16 4v16M4 9h4M4 15h4M16 9h4M16 15h4',
  clock: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  spark: 'M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z',
  ticket: 'M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-3a2 2 0 0 0 0-4zM14 6v12',
  pin: 'M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10zM12 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
}

const LINKS = [
  ['/', 'Explore', 'home'],
  ['/movies', 'Movies', 'film'],
  ['/showtimes', 'Showtimes', 'clock'],
  ['/insights', 'For You', 'spark'],
  ['/tickets', 'Tickets', 'ticket'],
  ['/news', 'News', null],
]

function Header() {
  const { city, setCity, user, logout } = useApp()
  const nav = useNavigate()
  const loc = useLocation()
  const [open, setOpen] = useState(() => !localStorage.getItem('cb_cityset'))
  const pick = c => { setCity(c); localStorage.setItem('cb_cityset', '1'); setOpen(false) }
  const from = { from: loc.pathname + loc.search }
  const isHeroPage = loc.pathname === '/' || loc.pathname.startsWith('/movie/')

  return (
    <header className={'hdr' + (isHeroPage ? ' hdr-over' : '')}>
      <div className="hdr-in">
        <div className="hdr-l">
          <Link to="/" className="hlogo" aria-label="CineBook home"><BrandLogo /></Link>
          <nav className="hnav" aria-label="Main navigation">
            {LINKS.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => 'hn-link' + (isActive ? ' on' : '')}>
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hdr-r">
          <SearchBox className="hsearch" placeholder="Search movies, cast…" />
          <button className="citybtn" onClick={() => setOpen(true)} title="Change city">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS.pin} /></svg>
            <span>{city}</span>
          </button>
          {user ? (
            <div className="usr">
              <span className="uavatar" aria-hidden="true">{user.name[0].toUpperCase()}</span>
              <span className="uname">{user.name.split(' ')[0]}</span>
              <button className="btn sm alt" onClick={() => { logout(); nav('/') }}>Sign out</button>
            </div>
          ) : (
            <div className="usr">
              <button className="lnk-auth" onClick={() => nav('/login', { state: from })}>Sign In</button>
              <button className="btn sm" onClick={() => nav('/signup', { state: from })}>Sign Up</button>
            </div>
          )}
        </div>
      </div>

      {open && (
        <div className="modal" onClick={() => setOpen(false)}>
          <div className="cities" onClick={e => e.stopPropagation()}>
            <h3>Select your city</h3>
            <p className="dim" style={{ margin: '0 0 12px' }}>We'll show cinemas and showtimes available near you.</p>
            <div className="chips">
              {CITIES.map(c => <button key={c} className={c === city ? 'chip on' : 'chip'} onClick={() => pick(c)}>{c}</button>)}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

function MobileNav() {
  return (
    <nav className="mnav" aria-label="Mobile navigation">
      {LINKS.filter(([, , ic]) => ic).map(([to, label, ic]) => (
        <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => 'mni' + (isActive ? ' on' : '')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[ic]} /></svg>
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

const Footer = () => {
  const { setCity, user } = useApp()
  const nav = useNavigate()
  const pickCity = c => { setCity(c); localStorage.setItem('cb_cityset', '1'); nav('/showtimes') }

  return (
    <footer className="ftr">
      <div className="fin">
        <div className="fbrand">
          <Link to="/" className="flogo"><BrandLogo large /></Link>
          <p>Book movie tickets in seconds. Pick your city, reserve your favorite seats, and enjoy a seamless theater experience.</p>
          <div className="fsocial" aria-label="Social links">
            <a href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub">
              <svg viewBox="0 0 24 24"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" /></svg>
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
              <svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg>
            </a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
              <svg viewBox="0 0 24 24"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" /><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" /></svg>
            </a>
          </div>
        </div>

        <div className="fcol">
          <h4>Explore</h4>
          <Link to="/movies">All Movies</Link>
          <Link to="/showtimes">Showtimes</Link>
          <Link to="/insights">For You</Link>
          <Link to="/tickets">My Tickets</Link>
        </div>

        <div className="fcol">
          <h4>Cities</h4>
          {CITIES.map(c => (
            <button key={c} type="button" className="flnk" onClick={() => pickCity(c)}>{c}</button>
          ))}
        </div>

        <div className="fcol">
          <h4>Company</h4>
          <Link to="/about">About Us</Link>
          <Link to="/news">News &amp; Editorial</Link>
          {!user && <Link to="/login">Sign In</Link>}
          {!user && <Link to="/signup">Create Account</Link>}
        </div>

        <div className="fcol">
          <h4>Support</h4>
          <a href="mailto:support@cinebook.example">support@cinebook.example</a>
          <span>Ajmer, Rajasthan, India</span>
          <span>24/7 Digital Ticket Desk</span>
        </div>
      </div>

      <div className="fbot">
        <p>© 2026 CineBook Entertainment. All rights reserved.</p>
        <div className="flegal">
          <Link to="/about#privacy">Privacy Policy</Link>
          <Link to="/about#terms">Terms of Use</Link>
          <Link to="/about#refunds">Refund Policy</Link>
        </div>
      </div>
    </footer>
  )
}

function Protected({ children }) {
  const { user } = useApp()
  const loc = useLocation()
  return user ? children : <Navigate to="/login" replace state={{ from: loc.pathname + loc.search, msg: 'Please sign in to continue.' }} />
}

export default function App() {
  const { pathname } = useLocation()
  return (
    <div className="app">
      <Header />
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
          <Route path="*" element={<div className="wrap"><h1>Page not found</h1><Link className="btn" to="/">Back to explore</Link></div>} />
        </Routes>
      </main>
      <Footer />
      <MobileNav />
    </div>
  )
}
