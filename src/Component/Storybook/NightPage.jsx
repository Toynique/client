import React from 'react'
import { isFestive } from '../../utils/season'
import { GREETINGS, partOfDay } from '../../utils/daytime'
import './night.css'

// The last page of the book: a window onto the visitor's time of day, then a greeting.
const ARCH = 'M30 362V160a130 130 0 0 1 260 0V362Z'
const STARS = [[112, 128, 8], [160, 82, 5], [236, 206, 6], [86, 220, 4], [250, 120, 4]]
const FLAKES = Array.from({ length: 10 }, (_, i) => ({ x: 70 + (i * 67) % 180, y: 90 + (i * 53) % 190, size: 9 + i % 4, delay: -((i * 0.9) % 7) }))
const SKY = { morning: ['#8EC5EA', '#FFE2B3'], day: ['#5FAEE3', '#CDEBFA'], evening: ['#5E5597', '#F7A66B'], night: ['#34497A', '#8FA2CC'] }
const RAYS = Array.from({ length: 8 }, (_, i) => i * 45)
const Sun = ({ x, y, r, fill }) => (
  <g>
    <circle className="sb-halo" cx={x} cy={y} r={r * 2.3} fill="url(#sb-halo)" />
    <g stroke={fill} strokeWidth="5" strokeLinecap="round">{RAYS.map(a => <path key={a} transform={`rotate(${a} ${x} ${y})`} d={`M${x} ${y - r - 9}v-11`} />)}</g>
    <circle cx={x} cy={y} r={r} fill={fill} stroke="#FFF1C4" strokeWidth="1.5" strokeDasharray="4 3" />
  </g>
)
const Cloud = ({ x, y }) => <path className="sb-cloudlet" transform={`translate(${x} ${y})`} d="M0 20a12 12 0 0 1 14-12 18 18 0 0 1 33 0 12 12 0 0 1 13 12z" fill="#FFFFFF" />
const star = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`

export default function NightPage({ name }) {
  const now = new Date()
  const snow = isFestive(now)
  const part = partOfDay(now.getHours())
  const { hello, ask } = GREETINGS[part]
  return (
    <div className={`sb-paper sb-night sb-time-${part}`}>
      <svg viewBox="0 0 320 384" aria-hidden="true">
        <defs>
          <linearGradient id="sb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SKY[part][0]} /><stop offset="1" stopColor={SKY[part][1]} /></linearGradient>
          <radialGradient id="sb-halo"><stop offset="0" stopColor="#FFF1C4" stopOpacity=".6" /><stop offset="1" stopColor="#FFF1C4" stopOpacity="0" /></radialGradient>
          <clipPath id="sb-pane"><path d={ARCH} /></clipPath>
        </defs>
        <g clipPath="url(#sb-pane)">
          <rect width="320" height="384" fill="url(#sb-sky)" />
          {part === 'night' && <>
            <circle className="sb-halo" cx="206" cy="138" r="72" fill="url(#sb-halo)" />
            <path d="M206 104a35 35 0 1 0 30 54 30 30 0 0 1-30-54z" fill="#FFF1C4" stroke="#E5C97E" strokeWidth="1.5" strokeDasharray="4 3" />
            {STARS.map(([x, y, r], i) => <path key={x} className="sb-star" style={{ animationDelay: `${-i * 0.6}s` }} d={star(x, y, r)} fill="#FFF1C4" />)}
          </>}
          {part === 'morning' && <><Sun x={112} y={236} r={32} fill="#FFD666" /><Cloud x={180} y={116} /></>}
          {part === 'day' && <><Sun x={206} y={136} r={32} fill="#FFCF3F" /><Cloud x={74} y={150} /><Cloud x={176} y={214} /></>}
          {part === 'evening' && <><Sun x={170} y={262} r={40} fill="#FF9655" /><Cloud x={78} y={140} />{STARS.slice(0, 2).map(([x, y, r]) => <path key={x} className="sb-star" d={star(x, y, r - 2)} fill="#FFF1C4" />)}</>}
          <path d="M20 300Q96 250 180 292T310 270V380H20Z" fill={snow ? '#C9D6EC' : '#8FB06A'} />
          <path d="M20 330Q120 288 200 328T310 316V380H20Z" fill={snow ? '#F6F9FD' : '#A9C47F'} />
          {snow && FLAKES.map((f, i) => <text key={i} className="sb-flake" x={f.x} y={f.y} fontSize={f.size} fill="#FFFFFF" style={{ animationDelay: `${f.delay}s` }}>{'❄\uFE0E'}</text>)}
        </g>
        <path d={ARCH} fill="none" stroke="#FFF8E8" strokeWidth="14" />
        <path d={ARCH} fill="none" stroke="#C99555" strokeWidth="1.5" strokeDasharray="6 5" />
        <rect x="12" y="362" width="296" height="14" rx="7" fill="#C99555" />
      </svg>
      <h2 className="sb-night__title">{hello}, {name || 'little one'}</h2>
      <p>{ask}</p>
    </div>
  )
}
