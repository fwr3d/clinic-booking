import './logo.css'

// The Halfway mark: a circle cut top to bottom, left half raised, right half lowered.
// See docs/DESIGN.md for when each motion plays. One-shot motions replay when
// the caller changes the component's key.
export type LogoMotion =
  | 'none'
  | 'arrive' // page load
  | 'breathe' // loading
  | 'trade' // loading, alternative
  | 'pass' // day changed
  | 'nope' // slot was just taken
  | 'snap' // booking confirmed
  | 'ping' // reminder due
  | 'open' // next open time

type Props = {
  size?: number
  label?: string
  motion?: LogoMotion
  className?: string
}

export default function Logo({ size = 28, label, motion = 'none', className = '' }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`logo-mark logo-${motion} ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {motion === 'snap' && <circle className="logo-ring" cx="32" cy="32" r="29" />}
      <g className="logo-body">
        <path className="logo-left" d="M30 3 A22 22 0 0 0 30 47 Z" />
        <path className="logo-right" d="M34 17 A22 22 0 0 1 34 61 Z" />
      </g>
    </svg>
  )
}
