import React from 'react'
import { isFestive } from '../../utils/season'
import './night.css'

// The last page of the bedtime book: a moon window, then goodnight.
const ARCH = 'M30 362V160a130 130 0 0 1 260 0V362Z'
const STARS = [[112, 128, 8], [160, 82, 5], [236, 206, 6], [86, 220, 4], [250, 120, 4]]
const FLAKES = Array.from({ length: 10 }, (_, i) => ({ x: 70 + (i * 67) % 180, y: 90 + (i * 53) % 190, size: 9 + i % 4, delay: -((i * 0.9) % 7) }))
const star = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`

export default function NightPage({ name }) {
  const snow = isFestive(new Date())
  return (
    <div className="sb-paper sb-night">
      <svg viewBox="0 0 320 384" aria-hidden="true">
        <defs>
          <linearGradient id="sb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#34497A" /><stop offset="1" stopColor="#8FA2CC" /></linearGradient>
          <radialGradient id="sb-halo"><stop offset="0" stopColor="#FFF1C4" stopOpacity=".6" /><stop offset="1" stopColor="#FFF1C4" stopOpacity="0" /></radialGradient>
          <clipPath id="sb-pane"><path d={ARCH} /></clipPath>
        </defs>
        <g clipPath="url(#sb-pane)">
          <rect width="320" height="384" fill="url(#sb-sky)" />
          <circle className="sb-halo" cx="206" cy="138" r="72" fill="url(#sb-halo)" />
          <path d="M206 104a35 35 0 1 0 30 54 30 30 0 0 1-30-54z" fill="#FFF1C4" stroke="#E5C97E" strokeWidth="1.5" strokeDasharray="4 3" />
          {STARS.map(([x, y, r], i) => <path key={x} className="sb-star" style={{ animationDelay: `${-i * 0.6}s` }} d={star(x, y, r)} fill="#FFF1C4" />)}
          <path d="M20 300Q96 250 180 292T310 270V380H20Z" fill={snow ? '#C9D6EC' : '#8FB06A'} />
          <path d="M20 330Q120 288 200 328T310 316V380H20Z" fill={snow ? '#F6F9FD' : '#A9C47F'} />
          {snow && FLAKES.map((f, i) => <text key={i} className="sb-flake" x={f.x} y={f.y} fontSize={f.size} fill="#FFFFFF" style={{ animationDelay: `${f.delay}s` }}>{'❄\uFE0E'}</text>)}
        </g>
        <path d={ARCH} fill="none" stroke="#FFF8E8" strokeWidth="14" />
        <path d={ARCH} fill="none" stroke="#C99555" strokeWidth="1.5" strokeDasharray="6 5" />
        <rect x="12" y="362" width="296" height="14" rx="7" fill="#C99555" />
      </svg>
      <h2 className="sb-night__title">Goodnight, {name || 'little one'}</h2>
      <p>Which friend will you cuddle tonight?</p>
    </div>
  )
}
