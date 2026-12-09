import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../store.jsx'
import { api } from '../api.js'
import Stub from '../components/Stub.jsx'

export default function Tickets() {
  const { tickets, setTickets } = useApp()
  const [busyId, setBusyId] = useState('')
  const [err, setErr] = useState('')

  const cancel = async id => {
    if (!confirm('Cancel this ticket? The seats will be released.')) return
    setBusyId(id)
    setErr('')
    try {
      await api('/bookings/' + id, { method: 'DELETE' })
      setTickets(x => x.filter(y => y.id !== id))
    } catch (e) {
      setErr(e.message || 'Could not cancel ticket right now. Please try again.')
    }
    setBusyId('')
  }

  return (
    <div className="wrap">
      <h1 className="metal">My tickets</h1>
      {err && <p className="err" role="alert">{err}</p>}
      {tickets.length === 0
        ? <p className="empty">No bookings yet. <Link to="/movies" style={{ color: 'var(--ac)' }}>Find a movie</Link> to book your first ticket.</p>
        : <div className="tix">{tickets.map(t => <Stub key={t.id} t={t} cancelling={busyId === t.id} onPrint={() => window.print()} onCancel={() => cancel(t.id)} />)}</div>}
    </div>
  )
}
