const KEY = 'cb_cid'
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export const clientId = () => {
  let id = localStorage.getItem(KEY)
  if (!id) { id = (crypto.randomUUID && crypto.randomUUID()) || String(Math.random()).slice(2); localStorage.setItem(KEY, id) }
  return id
}

export async function api(path, opts = {}) {
  const r = await fetch(API_BASE + '/api' + path, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      'x-client-id': clientId(),
      ...(localStorage.getItem('cb_token') ? { Authorization: 'Bearer ' + localStorage.getItem('cb_token') } : {}),
      ...opts.headers,
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  })
  const data = await r.json().catch(() => ({}))
  if (r.status === 401 && localStorage.getItem('cb_token')) window.dispatchEvent(new Event('cb-unauth'))
  if (!r.ok) throw Object.assign(new Error(data.error || 'Request failed'), { status: r.status, data })
  return data
}
