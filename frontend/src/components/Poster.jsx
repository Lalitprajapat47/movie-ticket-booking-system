import { useState, useEffect, useId } from 'react'

// Minimalist editorial poster used when a photo poster file is not present yet
function Fallback({ m }) {
  const uid = useId().replace(/:/g, '')
  const [a, b] = m.bg.match(/#[0-9a-f]{6}/gi) || ['#1f1f27', '#09090b']
  const id = `f${m.id}-${uid}`
  const title = m.originalTitle || m.title
  const lines = []
  title.split(/\s+/).forEach(w => {
    const last = lines[lines.length - 1]
    if (last && (last + ' ' + w).length <= 13) lines[lines.length - 1] = last + ' ' + w
    else lines.push(w)
  })
  const L = lines.slice(0, 4)
  const size = Math.max(13, Math.min(22, 172 / (Math.max(...L.map(x => x.length)) * 0.62)))

  return (
    <svg className="art fbk" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label={m.title}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={a} stopOpacity=".58" />
          <stop offset="55%" stopColor="#101014" />
          <stop offset="100%" stopColor={b} stopOpacity=".8" />
        </linearGradient>
        <linearGradient id={id + 'f'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#09090b" stopOpacity="0" />
          <stop offset="100%" stopColor="#09090b" stopOpacity=".92" />
        </linearGradient>
      </defs>
      <rect width="200" height="300" fill="#0b0b0e" />
      <rect width="200" height="300" fill={`url(#${id})`} />
      <rect x="10" y="10" width="180" height="280" rx="6" fill="none" stroke="#ffffff" strokeOpacity=".12" strokeWidth="1" />
      <text x="100" y="176" textAnchor="middle" fontSize="168" fontWeight="700" fill="#ffffff" opacity=".05" fontFamily="'Bebas Neue','Plus Jakarta Sans',sans-serif">{title[0]}</text>
      <rect y="120" width="200" height="180" fill={`url(#${id}f)`} />
      {L.map((t, k) => (
        <text key={k} x="16" y={252 - (L.length - 1 - k) * (size + 4)} fontSize={size} fontWeight="700" fill="#ffffff" fontFamily="'Plus Jakarta Sans',sans-serif" letterSpacing="-.4">
          {t}
        </text>
      ))}
      <text x="16" y="278" fontSize="8" fill="#a1a1aa" letterSpacing="1.6" fontFamily="'DM Sans',sans-serif">
        {(m.langs?.[0] || m.lang).toUpperCase()} / {m.genres[0].toUpperCase()}
      </text>
    </svg>
  )
}

export default function Poster({ m }) {
  const src = m.poster || m.img
  const [bad, setBad] = useState(false)
  useEffect(() => setBad(false), [src])
  if (src && !bad) return <img className="art rimg" src={src} alt={`${m.title} poster`} loading="lazy" onError={() => setBad(true)} />
  return <Fallback m={m} />
}

// wide cinematic image for heroes & details (falls back cleanly to poster)
export function Backdrop({ m }) {
  const [bad, setBad] = useState(false)
  useEffect(() => setBad(false), [m.backdrop])
  return m.backdrop && !bad ? <img className="art" src={m.backdrop} alt="" onError={() => setBad(true)} /> : <Poster m={m} />
}
