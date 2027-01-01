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
  if (side < MIN_SIDE) return null
  const width = Math.min(330, side - 36)
  return { width, inset: Math.round((side - width) / 2) }
}

const COLOURS = ['#3D6890', '#E8907C', '#F2B632', '#8FB06A', '#9A86C8']
const STARS = [[112, 128, 8], [160, 82, 5], [236, 206, 6], [86, 220, 4]]
const FLAKES = Array.from({ length: 10 }, (_, i) => ({ x: 70 + (i * 67) % 180, y: 90 + (i * 53) % 190, size: 9 + i % 4, delay: -((i * 0.9) % 7) }))
const star = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`
const ARCH = 'M30 362V160a130 130 0 0 1 260 0V362Z'
const STITCH = 'M44 348V160a116 116 0 0 1 232 0V348Z'

// The two arches are a pair: same size, centred in the space beside the book, level with it.
const place = ({ width, inset }, side) => ({ width, [side]: inset, top: `calc(44% - ${Math.round(width * 0.625)}px)` })

function Arch({ id, children }) {
  return (
    <>
      <defs>
        <clipPath id={`${id}-pane`}><path d={ARCH} /></clipPath>
        <filter id={`${id}-soft`} x="-30%" y="-20%" width="160%" height="150%"><feGaussianBlur stdDeviation="12" /></filter>
      </defs>
      <path d={ARCH} fill="#6B3F10" opacity=".26" transform="translate(0 14)" filter={`url(#${id}-soft)`} />
      <g clipPath={`url(#${id}-pane)`}>{children}</g>
      <path d={ARCH} fill="none" stroke="#FFF8E8" strokeWidth="16" />
      <path d={ARCH} fill="none" stroke="#C99555" strokeWidth="1.5" strokeDasharray="6 5" />
      <path d={STITCH} fill="none" stroke="#FFF8E8" strokeOpacity=".55" strokeWidth="1.5" strokeDasharray="5 6" />
      <rect x="12" y="362" width="296" height="14" rx="7" fill="#C99555" />
    </>
  )
}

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

export function RoomWindow({ space }) {
  const snow = isFestive(new Date())
  return (
    <svg className="sb-side" style={place(space, 'left')} viewBox="0 0 320 400" aria-hidden="true">
      <defs>
        <linearGradient id="sb-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#34497A" /><stop offset="1" stopColor="#8FA2CC" /></linearGradient>
        <radialGradient id="sb-halo"><stop offset="0" stopColor="#FFF1C4" stopOpacity=".6" /><stop offset="1" stopColor="#FFF1C4" stopOpacity="0" /></radialGradient>
      </defs>
      <Arch id="sb-night-arch">
        <rect width="320" height="400" fill="url(#sb-night)" />
        <circle className="sb-halo" cx="206" cy="138" r="72" fill="url(#sb-halo)" />
        <path d="M206 104a35 35 0 1 0 30 54 30 30 0 0 1-30-54z" fill="#FFF1C4" stroke="#E5C97E" strokeWidth="1.5" strokeDasharray="4 3" />
        {STARS.map(([x, y, r], i) => <path key={x} className="sb-star" style={{ animationDelay: `${-i * 0.6}s` }} d={star(x, y, r)} fill="#FFF1C4" />)}
        <path d="M20 300Q96 250 180 292T310 270V380H20Z" fill={snow ? '#C9D6EC' : '#8FB06A'} />
        <path d="M20 330Q120 288 200 328T310 316V380H20Z" fill={snow ? '#F6F9FD' : '#A9C47F'} />
        <path d="M30 340Q120 300 200 340T300 330" fill="none" stroke={snow ? '#B4C4E0' : '#FFF8E8'} strokeWidth="1.5" strokeDasharray="5 5" />
        {snow && <g>{FLAKES.map((f, i) => <text key={i} className="sb-flake" x={f.x} y={f.y} fontSize={f.size} fill="#FFFFFF" style={{ animationDelay: `${f.delay}s` }}>{'❄\uFE0E'}</text>)}</g>}
      </Arch>
    </svg>
  )
}

export function RoomShelf({ word, space }) {
  return (
    <svg className="sb-side" style={place(space, 'right')} viewBox="0 0 320 400" aria-hidden="true">
      <defs>
        <linearGradient id="sb-warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F6D7A8" /><stop offset="1" stopColor="#FCEBCB" /></linearGradient>
        <radialGradient id="sb-lampglow"><stop offset="0" stopColor="#FFF6C9" stopOpacity="1" /><stop offset="1" stopColor="#FFF6C9" stopOpacity="0" /></radialGradient>
      </defs>
      <Arch id="sb-warm-arch">
        <rect width="320" height="400" fill="url(#sb-warm)" />
        <g className="sb-hang">
          <circle className="sb-halo" cx="160" cy="150" r="96" fill="url(#sb-lampglow)" />
          <path d="M160 20V108" stroke="#8A5A2B" strokeWidth="1.5" />
          <path d="M124 146a36 38 0 0 1 72 0z" fill="#E8907C" stroke="#FFF8E8" strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="160" cy="151" r="9" fill="#FFE9A0" />
        </g>
        <Blocks word={word} width={232} floor={302} middle={160} />
        <rect x="30" y="302" width="260" height="10" fill="#C99555" />
      </Arch>
    </svg>
  )
}
