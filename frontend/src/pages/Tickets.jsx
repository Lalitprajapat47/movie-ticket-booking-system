import { Link } from 'react-router-dom'
import { useApp } from '../store.jsx'
import { api } from '../api.js'
import Stub from '../components/Stub.jsx'
export default function Tickets() {
  const { tickets, setTickets } = useApp()
  const cancel = id => { if (confirm('Cancel this ticket? The seats will be released.')) api('/bookings/' + id, { method: 'DELETE' }).catch(() => {}).finally(() => setTickets(x => x.filter(y => y.id !== id))) }
  return (
    <div className="wrap"><h1 className="metal">My tickets</h1>
      {tickets.length === 0 ? <p className="empty">No bookings yet. <Link to="/movies" style={{ color: 'var(--ac)' }}>Find a movie</Link> to book your first ticket.</p> :
        <div className="tix">{tickets.map(t => <Stub key={t.id} t={t} onCancel={() => cancel(t.id)} />)}</div>}
    </div>
  )
}
