import React, { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { offerToShow, rememberOffer } from '../../utils/offers'
import './welcomeOffer.css'

export default function WelcomeOffer() {
  const { pathname } = useLocation()
  const [offer, setOffer] = useState(null)
  const [copied, setCopied] = useState(false)
  const dialog = useRef(null)

  useEffect(() => {
    const next = offerToShow(pathname, window.localStorage)
    if (!next) { setOffer(null); return }
    const timer = setTimeout(() => setOffer(next), 1200)
    return () => clearTimeout(timer)
  }, [pathname])

  useEffect(() => {
    const box = dialog.current
    if (!offer || !box?.showModal) return
    if (!box.open) { box.showModal(); box.focus() }
    rememberOffer(window.localStorage)
  }, [offer])

  if (!offer) return null
  const close = () => setOffer(null)
  const copy = async () => {
    try { await navigator.clipboard.writeText(offer.code); setCopied(true) } catch { /* the code is on screen to type */ }
  }

  return (
    <dialog ref={dialog} tabIndex={-1} className="tn-offer" aria-labelledby="tn-offer-title" onClose={close}
      onClick={event => { if (event.target === dialog.current) close() }}>
      <div className="tn-offer-card">
        <button type="button" className="tn-offer-x" aria-label="Close" onClick={close}>×</button>
        <div className="tn-offer-sky" aria-hidden="true">
          <svg viewBox="-20 0 400 150" preserveAspectRatio="xMidYMax slice">
            <path d="M-20 114 Q90 78 190 112 T380 98 V150 H-20Z" fill="#E6EFD3" />
            <path d="M-20 134 Q110 108 230 132 T380 124 V150 H-20Z" fill="#DCE8C2" />
            <g fill="#FFFFFF"><ellipse cx="68" cy="52" rx="34" ry="13" /><ellipse cx="82" cy="42" rx="18" ry="14" /><ellipse cx="294" cy="74" rx="30" ry="11" /><ellipse cx="282" cy="66" rx="15" ry="12" /></g>
            <g className="tn-offer-balloon">
              <path d="M180 10c-27 0-44 19-44 41 0 26 27 40 35 55h18c8-15 35-29 35-55 0-22-17-41-44-41z" fill="#A3281C" />
              <path d="M180 10c-12 0-19 19-19 41 0 26 11 40 14 55h10c3-15 14-29 14-55 0-22-7-41-19-41z" fill="#D9A73E" />
              <path d="M172 106l3 13M188 106l-3 13" stroke="#4A2312" strokeWidth="1.5" />
              <rect x="170" y="119" width="20" height="15" rx="4" fill="#B5813F" />
            </g>
          </svg>
        </div>
        <h2 id="tn-offer-title">Welcome! Have {offer.percent}% off</h2>
        <p>A little gift for you from Toynique<sup className="tn-tm">™</sup>.</p>
        <div className="tn-offer-ticket">
          <b>{offer.code}</b>
          <button type="button" onClick={copy}>{copied ? 'Copied' : 'Copy code'}</button>
        </div>
        <p className="tn-offer-small">Enter it at cart checkout, just above Payment. On your first order only, until {offer.untilText}. Free delivery within India.</p>
        <Link className="tn-offer-go" to="/products" onClick={close}>Meet the toys</Link>
      </div>
    </dialog>
  )
}
