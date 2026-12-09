import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api } from './api.js'

const Ctx = createContext()
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }

export function Provider({ children }) {
  const [events, setEvents] = useState(() => load('cb_ev', []))
  const [tickets, setTickets] = useState([])
  const [city, setCity] = useState(() => load('cb_city', 'Ajmer'))
  const [user, setUser] = useState(() => load('cb_user', null))
  const [watchlist, setWatchlist] = useState(() => load('cb_watch', []))
  const [likes, setLikes] = useState(() => load('cb_likes', []))

  useEffect(() => localStorage.setItem('cb_ev', JSON.stringify(events)), [events])
  useEffect(() => localStorage.setItem('cb_city', JSON.stringify(city)), [city])
  useEffect(() => localStorage.setItem('cb_watch', JSON.stringify(watchlist)), [watchlist])
  useEffect(() => localStorage.setItem('cb_likes', JSON.stringify(likes)), [likes])

  // server is the source of truth when running; reload whenever user signs in or out
  useEffect(() => {
    if (user) {
      api('/bookings').then(setTickets).catch(() => {})
      api('/events').then(srv => {
        if (srv.length) setEvents(srv)
        else {
          const localEv = load('cb_ev', [])
          if (localEv.length) api('/events', { method: 'PUT', body: { events: localEv } }).catch(() => {})
        }
      }).catch(() => {})
      api('/user/prefs').then(p => {
        const mergedWatch = [...new Set([...(p.watchlist || []), ...load('cb_watch', [])])]
        const mergedLikes = [...new Set([...(p.likes || []), ...load('cb_likes', [])])]
        setWatchlist(mergedWatch)
        setLikes(mergedLikes)
        if (mergedWatch.length !== (p.watchlist || []).length || mergedLikes.length !== (p.likes || []).length) {
          api('/user/prefs', { method: 'PUT', body: { watchlist: mergedWatch, likes: mergedLikes } }).catch(() => {})
        }
      }).catch(() => {})
    } else {
      setTickets([])
      api('/events').then(setEvents).catch(() => {})
    }
  }, [user?.id])

  // make sure a saved login is still valid (token expired / account removed) and sign out if not
  useEffect(() => {
    if (localStorage.getItem('cb_token')) api('/auth/me').then(d => setUser(d.user)).catch(() => {})
  }, [])

  useEffect(() => {
    const h = () => { localStorage.removeItem('cb_token'); localStorage.removeItem('cb_user'); setUser(null) }
    window.addEventListener('cb-unauth', h)
    return () => window.removeEventListener('cb-unauth', h)
  }, [])

  const login = d => {
    localStorage.setItem('cb_token', d.token)
    localStorage.setItem('cb_user', JSON.stringify(d.user))
    setUser(d.user)
  }

  const logout = () => {
    api('/auth/logout', { method: 'POST' }).catch(() => {})
    localStorage.removeItem('cb_token')
    localStorage.removeItem('cb_user')
    setUser(null)
  }

  const track = useCallback((type, data = {}) => {
    const e = { type, ...data, ts: Date.now() }
    setEvents(x => [...x, e])
    api('/events', { method: 'POST', body: e }).catch(() => {})
  }, [])

  const toggleWatchlist = useCallback(id => {
    setWatchlist(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
      if (localStorage.getItem('cb_token')) api('/user/prefs', { method: 'PUT', body: { watchlist: next } }).catch(() => {})
      return next
    })
  }, [])

  const toggleLike = useCallback(id => {
    setLikes(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
      if (localStorage.getItem('cb_token')) api('/user/prefs', { method: 'PUT', body: { likes: next } }).catch(() => {})
      return next
    })
  }, [])

  return (
    <Ctx.Provider value={{
      events, setEvents, tickets, setTickets, city, setCity, user, login, logout, track,
      watchlist, toggleWatchlist, likes, toggleLike,
    }}>
      {children}
    </Ctx.Provider>
  )
}

export const useApp = () => useContext(Ctx)
