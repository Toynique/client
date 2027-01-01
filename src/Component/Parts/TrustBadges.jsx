import React from 'react'
import './trustBadges.css'

// Only claims that are true of this shop, with our own icons rather than another company's seal.
const BADGES = [
  { title: 'SSL secured', note: 'Your connection is encrypted', icon: 'M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6l8-3zM8.5 12l2.5 2.5 4.5-5' },
  { title: 'Secure payments', note: 'Online payments handled by Razorpay', icon: 'M6 11h12v9H6v-9zM9 11V8a3 3 0 016 0v3M12 14.5v2' },
  { title: 'Cash on Delivery', note: 'Pay when your toy arrives', icon: 'M3 7h18v10H3V7zM12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM6 12h.01M18 12h.01' },
  { title: 'BIS certified', note: 'Licence CM/L 8800110713', icon: 'M12 3a6 6 0 100 12 6 6 0 000-12zM9.5 9l1.8 1.8L14.8 7.5M8.5 14L7 21l5-2.5L17 21l-1.5-7' }
]

export default function TrustBadges({ compact }) {
  return (
    <ul className={compact ? 'tn-trust is-compact' : 'tn-trust'} aria-label="Why you can shop with confidence">
      {(compact ? BADGES.slice(0, 2) : BADGES).map(badge => (
        <li key={badge.title}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={badge.icon} /></svg>
          <span><b>{badge.title}</b><small>{badge.note}</small></span>
        </li>
      ))}
    </ul>
  )
}
