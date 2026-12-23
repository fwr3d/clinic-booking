import type { ReactNode } from 'react'

// Drawn portraits for the sample doctors. Anyone else gets their initials.
type Look = { bg: string; skin: string; hair: string; shirt: string; back?: string; front: string; extra?: ReactNode }

const looks: Record<string, Look> = {
  'Dr. Maya Patel': {
    bg: '#dfe8f8',
    skin: '#b67c56',
    hair: '#2b1d1b',
    shirt: '#8fb0ea',
    back: 'M28 46c0-18 8-28 22-28s22 10 22 28c0 12 2 22 4 28H24c2-6 4-16 4-28z',
    front: 'M33 44c0-14 6-22 17-22s17 8 17 22c-3-7-8-11-13-14-5 5-13 8-21 14z',
  },
  'Dr. James Okafor': {
    bg: '#e6ebe4',
    skin: '#70482f',
    hair: '#1d1716',
    shirt: '#4a6fb5',
    front: 'M33 41c-1-12 6-20 17-20s18 8 17 20c-2-6-4-9-6-10-6-2-16-2-22 0-2 1-4 4-6 10z',
    extra: (
      <g fill="none" stroke="#1d1716" strokeWidth="1.3">
        <circle cx="43.5" cy="45" r="5" />
        <circle cx="56.5" cy="45" r="5" />
        <path d="M48.5 45h3" />
      </g>
    ),
  },
  'Dr. Elena Ruiz': {
    bg: '#f6e9dc',
    skin: '#e0ab86',
    hair: '#6a3d25',
    shirt: '#e59a86',
    back: 'M30 44c0-16 8-25 20-25s20 9 20 25c0 10 1 14-2 19H32c-3-5-2-9-2-19z',
    front: 'M33 45c0-15 6-23 17-23s17 8 17 23c-1-8-4-12-8-14-8 3-18 2-22 3-2 3-3 6-4 11z',
  },
  'Dr. Sam Lee': {
    bg: '#dceceb',
    skin: '#efc6a0',
    hair: '#1f1c22',
    shirt: '#5d9c96',
    front: 'M32.5 43c-2-14 6-23 18-23 11 0 18 8 17 23-2-5-3-8-5-10-9 1-16-1-21-4-3 3-6 7-9 14z',
  },
}

function initials(name: string) {
  return name
    .replace(/^Dr\.\s*/, '')
    .split(' ')
    .map((part) => part[0])
    .join('')
}

export default function Portrait({ name }: { name: string }) {
  const look = looks[name]
  if (!look) {
    return (
      <span className="portrait" aria-hidden="true">
        {initials(name)}
      </span>
    )
  }
  return (
    <svg className="portrait" viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" fill={look.bg} />
      {look.back && <path fill={look.hair} d={look.back} />}
      <path fill={look.skin} d="M41 56h18v16c0 6-18 6-18 0z" />
      <path opacity=".12" d="M41 63c5 5 13 5 18 0v4c-5 4-13 4-18 0z" />
      <path fill={look.shirt} d="M10 104c0-22 13-30 31-33l9 9 9-9c18 3 31 11 31 33z" />
      <path fill="#fff" d="M10 104c0-22 13-30 29-33l11 33zM90 104c0-22-13-30-29-33L50 104z" />
      <path fill="none" stroke="#c6d0e2" strokeWidth="1.4" d="M39 71l-4 9 6 3 9 21 9-21 6-3-4-9" />
      <ellipse cx="50" cy="44" rx="16.5" ry="20" fill={look.skin} />
      <path fill={look.hair} d={look.front} />
      <g fill="#2a2430">
        <circle cx="43.5" cy="45" r="1.6" />
        <circle cx="56.5" cy="45" r="1.6" />
      </g>
      <path fill="none" stroke="#2a2430" strokeWidth="1.6" strokeLinecap="round" d="M44 54c3.5 3.6 8.5 3.6 12 0" />
      <path
        fill="none"
        stroke={look.hair}
        strokeWidth="1.5"
        strokeLinecap="round"
        d="M40.5 40.5c1.5-1.4 4-1.4 5.5-.3M54 40.2c1.5-1.1 4-1.1 5.5.3"
      />
      {look.extra}
    </svg>
  )
}
