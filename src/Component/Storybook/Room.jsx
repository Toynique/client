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
const STARS = [[112, 128, 8], [160, 82, 5], [236, 206, 6], [86, 220, 4]]
const FLAKES = Array.from({ length: 10 }, (_, i) => ({ x: 70 + (i * 67) % 180, y: 90 + (i * 53) % 190, size: 9 + i % 4, delay: -((i * 0.9) % 7) }))
const star = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`
const ARCH = 'M50 362V160a110 110 0 0 1 220 0V362Z'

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

// Both sides share one height, so the sill and the shelf line up.
export function RoomWindow({ width }) {
  const snow = isFestive(new Date())
  return (
    <svg className="sb-side sb-window" style={{ width }} viewBox="0 0 320 400" aria-hidden="true">
      <defs>
        <clipPath id="sb-pane"><path d={ARCH} /></clipPath>
        <linearGradient id="sb-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3B5384" /><stop offset="1" stopColor="#8A9DC8" /></linearGradient>
        <radialGradient id="sb-halo"><stop offset="0" stopColor="#FFF1C4" stopOpacity=".6" /><stop offset="1" stopColor="#FFF1C4" stopOpacity="0" /></radialGradient>
      </defs>
      <g clipPath="url(#sb-pane)">
        <rect width="320" height="400" fill="url(#sb-night)" />
        <circle className="sb-halo" cx="208" cy="140" r="64" fill="url(#sb-halo)" />
        <path d="M208 110a31 31 0 1 0 26 48 26 26 0 0 1-26-48z" fill="#FFF1C4" />
        {STARS.map(([x, y, r], i) => <path key={x} className="sb-star" style={{ animationDelay: `${-i * 0.6}s` }} d={star(x, y, r)} fill="#FFF1C4" />)}
        <path d="M40 318Q110 278 178 318T290 304V370H40Z" fill={snow ? '#F4F7FB' : '#A9C47F'} />
        {snow && <g>{FLAKES.map((f, i) => <text key={i} className="sb-flake" x={f.x} y={f.y} fontSize={f.size} fill="#FFFFFF" style={{ animationDelay: `${f.delay}s` }}>{'❄\uFE0E'}</text>)}</g>}
      </g>
      <path d={ARCH} fill="none" stroke="#FFF8E8" strokeWidth="14" />
      <path d={ARCH} fill="none" stroke="#C99555" strokeWidth="1.5" strokeDasharray="6 5" />
      <rect x="32" y="362" width="256" height="10" rx="5" fill="#C99555" />
    </svg>
  )
}

export function RoomShelf({ word, width }) {
  return (
    <svg className="sb-side sb-shelf" style={{ width }} viewBox="0 0 320 400" aria-hidden="true">
      <g className="sb-hang">
        <path d="M112 -108V150" stroke="#C99555" strokeWidth="1.5" />
        <path d={star(112, 172, 24)} fill="#F2B632" />
      </g>
      <g className="sb-hang sb-hang-late">
        <path d="M214 -108V96" stroke="#C99555" strokeWidth="1.5" />
        <path d="M190 120a16 16 0 0 1 8-30 22 22 0 0 1 40 6 13 13 0 0 1 1 24z" fill="#FFF8E8" stroke="#C99555" strokeWidth="1.5" strokeDasharray="5 4" />
      </g>
      <Blocks word={word} width={290} floor={362} middle={160} />
      <rect x="6" y="362" width="308" height="10" rx="5" fill="#C99555" />
    </svg>
  )
}
