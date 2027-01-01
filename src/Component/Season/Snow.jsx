import React, { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { isBrowsingPage, isFestive, isSnowPage } from '../../utils/season'
import './snow.css'

// Fixed positions, so the snow does not jump about when the page re-renders.
const FLAKES = Array.from({ length: 60 }, (_, i) => ({
  left: (i * 27.7 + (i % 5) * 3) % 100,
  size: 13 + (i * 7) % 13,
  duration: 11 + (i * 5) % 12,
  delay: -((i * 3.3) % 20),
  drift: ((i % 2 ? 1 : -1) * (20 + (i * 11) % 50))
}))

const saved = () => { try { return localStorage.getItem('toynique:snow') !== 'off' } catch { return true } }

export default function Snow() {
  const { pathname } = useLocation()
  const [on, setOn] = useState(saved)
  const festive = isFestive(new Date()) && isBrowsingPage(pathname)

  useEffect(() => {
    document.body.classList.toggle('tn-festive', festive)
    return () => document.body.classList.remove('tn-festive')
  }, [festive])

  if (!festive || !isSnowPage(pathname)) return null

  const toggle = () => {
    setOn(!on)
    try { localStorage.setItem('toynique:snow', on ? 'off' : 'on') } catch { /* private browsing */ }
  }

  return (
    <>
      {on && (
        <div className="tn-snow" aria-hidden="true">
          {FLAKES.map((flake, i) => (
            <span key={i} style={{ left: flake.left + '%', fontSize: flake.size, animationDuration: flake.duration + 's', animationDelay: flake.delay + 's', '--drift': flake.drift + 'px' }}>{'❄\uFE0E'}</span>
          ))}
        </div>
      )}
      <button type="button" className={`tn-snow-switch ${on ? '' : 'is-off'}`} onClick={toggle} aria-label={on ? 'Stop snow' : 'Let it snow'}><i aria-hidden="true">{'❄\uFE0E'}</i><span>{on ? 'Stop snow' : 'Let it snow'}</span></button>
    </>
  )
}
