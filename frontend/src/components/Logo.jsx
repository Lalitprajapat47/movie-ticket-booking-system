export function BrandMark({ size = 24, className = '', decorative = false }) {
  return (
    <img
      src="/cinebook-icon.png"
      width={size}
      height={size}
      className={className}
      alt={decorative ? '' : 'CineBook'}
      aria-hidden={decorative || undefined}
      style={{ objectFit: 'contain', display: 'block', flexShrink: 0 }}
    />
  )
}

export function BrandLogo({ large = false }) {
  return (
    <img
      src="/cinebook-logo.png"
      alt="CineBook — Movie Ticket Booking"
      className={large ? 'brandimg lg' : 'brandimg'}
    />
  )
}
