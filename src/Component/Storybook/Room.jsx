import React, { useEffect, useState } from 'react'
import { blockLetters } from '../../utils/room'
import { isFestive } from '../../utils/season'
import './room.css'

// Room needed beside the book on each side. Narrower screens show the book on its own.
const MIN_SIDE = 170

export function useSides(room, stage) {
  const [side, setSide] = useState(0)
  useEffect(() => {
    if (!window.ResizeObserver || !room.current || !stage.current) return undefined
    const measure = () => setSide(Math.floor((room.current.clientWidth - stage.current.offsetWidth) / 2))
    const watcher = new ResizeObserver(measure)
    watcher.observe(room.current)
    watcher.observe(stage.current)
    measure()
    return () => watcher.disconnect()
  }, [room, stage])
  return side >= MIN_SIDE ? Math.min(320, side - 36) : 0
}

const COLOURS = ['#3D6890', '#E8907C', '#F2B632', '#8FB06A', '#9A86C8']
const STARS = [[70, 120, 9], [140, 70, 6], [135, 165, 5], [255, 185, 8], [62, 235, 6], [195, 55, 5], [100, 175, 4], [262, 120, 5], [205, 240, 6]]
const FLAKES = Array.from({ length: 20 }, (_, i) => ({ x: 40 + (i * 67) % 240, y: 60 + (i * 53) % 230, size: 11 + i % 7, delay: -((i * 0.7) % 5) }))

const Blocks = ({ word, width, floor, middle }) => {
  const letters = blockLetters(word)
  const size = Math.min(52, Math.floor(width / letters.length) - 4)
  const start = middle - (letters.length * (size + 4) - 4) / 2
  return letters.map((letter, i) => {
    const x = start + i * (size + 4)
    const y = floor - size
    return (
      // The key includes the name, so the blocks tumble in again for each new toy.
      <g key={`${word}-${i}`} className="sb-block" style={{ animationDelay: `${i * 0.12}s` }}>
        <rect x={x} y={y} width={size} height={size} rx="8" fill={COLOURS[i % COLOURS.length]} />
        <rect x={x + 4} y={y + 4} width={size - 8} height={size - 8} rx="5" fill="none" stroke="#FFF7E2" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x={x + size / 2} y={y + size * 0.7} textAnchor="middle" fontSize={size * 0.55} fill="#FFFFFF">{letter}</text>
      </g>
    )
  })
}

const Rings = () => (
  <g>
    {[['#3D6890', 76], ['#A9C47F', 62], ['#F2B632', 50], ['#E8907C', 38]].map(([colour, w], i) => (
      <rect key={colour} className="sb-ring" style={{ animationDelay: `${i * 0.18}s` }} x={-w / 2} y={-17 * (i + 1)} width={w} height="17" rx="8.5" fill={colour} />
    ))}
    <circle className="sb-ring" style={{ animationDelay: '.72s' }} cy="-77" r="9" fill="#B39DDB" />
  </g>
)

const Plank = ({ y }) => <rect x="5" y={y} width="320" height="14" rx="5" fill="#C99555" />

export function RoomWindow({ width }) {
  const snow = isFestive(new Date())
  return (
    <svg className="sb-side sb-window" style={{ width }} viewBox="0 0 320 400" aria-hidden="true">
      <defs>
        <clipPath id="sb-pane"><rect x="32" y="32" width="256" height="326" rx="128" /></clipPath>
        <linearGradient id="sb-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1F3160" /><stop offset="1" stopColor="#5A6FA8" /></linearGradient>
        <radialGradient id="sb-halo"><stop offset="0" stopColor="#FFF1B8" stopOpacity=".75" /><stop offset="1" stopColor="#FFF1B8" stopOpacity="0" /></radialGradient>
        <linearGradient id="sb-trail"><stop offset="0" stopColor="#FFFFFF" stopOpacity="0" /><stop offset="1" stopColor="#FFFFFF" /></linearGradient>
      </defs>
      <rect x="20" y="20" width="280" height="350" rx="140" fill="#B5813F" />
      <g clipPath="url(#sb-pane)">
        <rect width="320" height="400" fill="url(#sb-night)" />
        <circle className="sb-halo" cx="222" cy="108" r="70" fill="url(#sb-halo)" />
        <path d="M222 74a36 36 0 1 0 30 56 30 30 0 0 1-30-56z" fill="#FFF1B8" />
        {STARS.map(([x, y, r], i) => <path key={x + '-' + y} className="sb-star" style={{ animationDelay: `${-i * 0.47}s` }} d={`M${x} ${y - r}L${x + r / 4} ${y - r / 4} ${x + r} ${y} ${x + r / 4} ${y + r / 4} ${x} ${y + r} ${x - r / 4} ${y + r / 4} ${x - r} ${y} ${x - r / 4} ${y - r / 4}Z`} fill="#FFE28A" />)}
        <rect className="sb-shoot" x="20" y="70" width="70" height="2.5" rx="1.25" fill="url(#sb-trail)" />
        <path d="M32 300Q110 245 190 300T288 285V370H32Z" fill={snow ? '#E6EFF7' : '#7E9E6A'} />
        <path d="M95 300l24-52 24 52zM135 305l17-36 17 36z" fill="#2F6B57" />
        <rect x="196" y="282" width="40" height="30" fill="#8A5A2B" /><path d="M190 284l26-22 26 22z" fill="#C4574A" />
        <rect className="sb-lit" x="209" y="291" width="13" height="12" rx="2" fill="#FFD66B" />
        {snow && <g>{FLAKES.map((f, i) => <text key={i} className="sb-flake" x={f.x} y={f.y} fontSize={f.size} fill="#FFFFFF" style={{ animationDelay: `${f.delay}s` }}>{'❄\uFE0E'}</text>)}</g>}
      </g>
      <path d="M160 32V358M32 210H288" stroke="#B5813F" strokeWidth="9" />
      <path className="sb-curtain" d="M10 25Q75 140 22 365H2V25Z" fill="#E8907C" />
      <path className="sb-curtain sb-curtain-right" d="M310 25Q245 140 298 365H318V25Z" fill="#E8907C" />
      <rect y="10" width="320" height="14" rx="7" fill="#8A5A2B" />
      <rect x="6" y="368" width="308" height="20" rx="8" fill="#C99555" />
    </svg>
  )
}

const BULBS = ['#FFD66B', '#E8907C', '#7FA9C4', '#A9C47F', '#B39DDB']

export function RoomShelf({ word, width }) {
  return (
    <svg className="sb-side sb-shelf" style={{ width }} viewBox="0 0 330 390" aria-hidden="true">
      {/* A string of fairy lights */}
      <path d="M8 12Q87 44 165 14T322 12" stroke="#8A5A2B" strokeWidth="1.5" fill="none" />
      {[[30, 22], [70, 30], [112, 27], [152, 17], [196, 24], [238, 29], [282, 22]].map(([x, y], i) => (
        <circle key={x} className="sb-bulb" style={{ animationDelay: `${-i * 0.35}s`, color: BULBS[i % BULBS.length] }} cx={x} cy={y + 5} r="6" fill="currentColor" />
      ))}
      <g transform="translate(72 66)">
        <g className="sb-rocket">
          <path d="M0 0c22 18 26 52 16 78h-32c-10-26-6-60 16-78z" fill="#FFF7E2" stroke="#8A5A2B" strokeWidth="2.5" />
          <circle cy="34" r="9" fill="#7FA9C4" />
          <path d="M-16 55l-16 28h18zM16 55l16 28H14z" fill="#E8907C" />
          <path className="sb-flame" d="M-9 80q9 34 18 0z" fill="#F2B632" />
        </g>
      </g>
      <path className="sb-spin" d="M165 80l8 17 18 2-13 13 3 18-16-9-16 9 3-18-13-13 18-2z" fill="#F2B632" />
      <g transform="translate(258 166)"><Rings /></g>
      <Plank y={166} />
      <Blocks word={word} width={310} floor={272} middle={165} />
      <Plank y={272} />
      {/* A toy train chugging along the bottom shelf */}
      <g transform="translate(0 370)">
        <g className="sb-train">
          <rect x="8" y="-30" width="30" height="22" rx="4" fill="#E8907C" /><rect x="44" y="-30" width="30" height="22" rx="4" fill="#A9C47F" />
          <rect x="80" y="-36" width="44" height="28" rx="6" fill="#3D6890" /><rect x="80" y="-52" width="20" height="20" rx="4" fill="#3D6890" />
          <rect x="85" y="-47" width="10" height="9" rx="2" fill="#FFF1B8" /><rect x="108" y="-48" width="9" height="13" fill="#8A5A2B" />
          {[16, 30, 52, 66, 91, 113].map(x => <circle key={x} cx={x} cy="-7" r="7" fill="#4A2312" />)}
          {[0, 1, 2].map(i => <circle key={i} className="sb-puff" style={{ animationDelay: `${i * 0.5}s` }} cx="113" cy="-56" r="6" fill="#FFFFFF" />)}
        </g>
      </g>
      <Plank y={370} />
    </svg>
  )
}
