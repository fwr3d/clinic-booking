import { useId } from 'react'

type Props = {
  size?: number
  label?: string
}

// Placeholder logo: a two-tone pill tilted 45 degrees. See docs/DESIGN.md.
export default function Capsule({ size = 26, label }: Props) {
  const clip = useId()
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ overflow: 'visible' }}
    >
      <defs>
        <clipPath id={clip}>
          <rect x="19" y="6" width="18" height="44" rx="9" />
        </clipPath>
      </defs>
      <g transform="rotate(45 28 28)" clipPath={`url(#${clip})`}>
        <rect x="19" y="6" width="18" height="22.6" fill="var(--navy)" />
        <rect x="22.5" y="10" width="3" height="12" rx="1.5" fill="#fff" fillOpacity="0.35" />
        <rect x="19" y="27.4" width="18" height="22.6" fill="var(--blue)" />
      </g>
    </svg>
  )
}
