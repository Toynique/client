import React, { useEffect, useState } from 'react'
import allReviews from '../../data/reviews'
import './storybook.css'

const MINIMUM = 3
const stillPreferred = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export default function Reviews({ reviews = allReviews }) {
  const shown = reviews.filter(review => review.consent === true && review.name && review.text)
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(() => !stillPreferred())
  const [held, setHeld] = useState(false)
  const count = shown.length

  useEffect(() => {
    if (!playing || held || count < MINIMUM) return undefined
    const timer = setInterval(() => setAt(current => (current + 1) % count), 6000)
    return () => clearInterval(timer)
  }, [playing, held, count])

  if (count < MINIMUM) return null

  return (
    <section className="sb-reviews" aria-labelledby="sb-reviews-title"
      onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <h2 id="sb-reviews-title">From our toy families</h2>
      <div className="sb-reviews__stack">
        {shown.map((review, index) => (
          <figure key={review.id} className={index === at % count ? 'is-on' : ''} aria-hidden={index !== at % count}>
            <blockquote>{review.text}</blockquote>
            <figcaption>
              <strong>{review.name}</strong>{review.city ? `, ${review.city}` : ''}
              {review.toy && <span>About {review.toy}</span>}
              {review.gifted && <span>Received this toy free</span>}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="sb-reviews__controls">
        {shown.map((review, index) => (
          <button type="button" key={review.id} className="sb-reviews__dot" aria-label={`Show review ${index + 1}`}
            aria-current={index === at % count} onClick={() => setAt(index)} />
        ))}
        <button type="button" className="sb-reviews__play" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
      </div>
    </section>
  )
}
