import { useId } from 'react'

export function BrandMark({ size = 44, className = '', decorative = false }) {
  const uid = useId().replace(/:/g, '')
  const bg = `cb-bg-${uid}`
  const gold = `cb-gold-${uid}`
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden={decorative || undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'CineBook emblem'}
    >
      <defs>
        <linearGradient id={bg} x1="8" y1="6" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d8ccff" />
          <stop offset="48%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#4c1d95" />
        </linearGradient>
        <linearGradient id={gold} x1="26" y1="22" x2="48" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff1d6" />
          <stop offset="100%" stopColor="#ffd089" />
        </linearGradient>
      </defs>
      <path d="M18 6h28a12 12 0 0 1 12 12v8.5a5.5 5.5 0 0 0 0 11V46a12 12 0 0 1-12 12H18A12 12 0 0 1 6 46v-8.5a5.5 5.5 0 0 0 0-11V18A12 12 0 0 1 18 6Z" fill={`url(#${bg})`} />
      <path d="M18 7.5h28A10.5 10.5 0 0 1 56.5 18v7.3a7 7 0 0 0 0 13.4V46A10.5 10.5 0 0 1 46 56.5H18A10.5 10.5 0 0 1 7.5 46v-7.3a7 7 0 0 0 0-13.4V18A10.5 10.5 0 0 1 18 7.5Z" stroke="#ffffff" strokeOpacity=".28" strokeWidth="1.5" />
      <path d="M41.5 21.8A14.5 14.5 0 1 0 41.5 42.2" stroke="#130c26" strokeWidth="6.8" strokeLinecap="round" />
      <path d="M31 24.5 44 32 31 39.5V24.5Z" fill={`url(#${gold})`} />
      <circle cx="46.5" cy="18.5" r="2.2" fill="#fff1d6" />
    </svg>
  )
}

export function BrandLogo({ size = 32, large = false }) {
  return (
    <span className={large ? 'brandlg' : 'brand'}>
      <BrandMark size={size} decorative />
      <span className="bword">Cine<b>Book</b></span>
    </span>
  )
}
