import React, { useEffect, useState } from 'react'
import { Modal } from 'react-bootstrap'
import axios from 'axios'
import { useDispatch, useSelector } from 'react-redux'
import { Url } from '../../url/url'
import { ratingdata } from '../../redux/slice/rating'
import Photo from '../Storybook/Photo'
import { shortName } from '../Storybook/themes'
import './reviewModal.css'

const WORDS = ['', 'Not for us', 'It was okay', 'Nice', 'Really nice', 'We love it']

const readUser = () => { try { return JSON.parse(localStorage.getItem('userdata')) } catch { return null } }

export default function ReviewModal({ items, onClose }) {
  const dispatch = useDispatch()
  const products = useSelector(store => store.product.data)
  const toys = (items || []).map(item => products.find(p => p._id === item.productId)).filter(Boolean)
  const [toyId, setToyId] = useState(items?.[0]?.productId)
  const [stars, setStars] = useState(0)
  const [comment, setComment] = useState('')
  const [earlier, setEarlier] = useState(false)
  const [consent, setConsent] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)
  const toy = toys.find(p => p._id === toyId) || toys[0]
  const id = toy?._id

  // Saving replaces this customer's review of the toy, so show what they wrote before.
  useEffect(() => {
    let current = true
    setStars(0); setComment(''); setConsent(false); setEarlier(false); setError(''); setDone(false)
    if (!id) return
    axios.get(`${Url}/api/rating/mine?productId=${id}`).then(({ data: mine }) => {
      if (!current || !mine?.rating) return
      setStars(value => value || Number(mine.rating))
      setComment(value => value || mine.comment || '')
      setConsent(mine.homeConsent === true)
      setEarlier(true)
    }).catch(() => {})
    return () => { current = false }
  }, [id])

  const send = async event => {
    event.preventDefault()
    if (!stars) return setError('Tap a star to rate this toy.')
    const user = readUser()
    if (!user) return setError('Please log in again to send your review.')
    setError(''); setSending(true)
    try {
      const { data } = await axios.post(`${Url}/api/rating/create`, { productId: id, rating: stars, comment: comment.trim(), homeConsent: consent && Boolean(comment.trim()), userId: user._id, userName: user.name })
      setWaiting(data?.status === 'pending')
      setDone(true)
      dispatch(ratingdata())
    } catch {
      setError('Your review was not saved. Please try again.')
    } finally {
      setSending(false)
    }
  }

  if (!toy) return null
  const others = toys.filter(p => p._id !== id)
  return (
    <Modal show onHide={onClose} centered className="tn-review">
      <Modal.Body>
        <button type="button" className="tn-review-close" onClick={onClose} aria-label="Close">×</button>
        <span className="tn-review-face"><Photo src={toy.thumbnailImage} width={256} /></span>
        {done ? (
          <div className="tn-review-done" role="status">
            <h2>Thank you!</h2>
            <p className="tn-review-stars" aria-label={`${stars} out of 5 stars`}>{'★'.repeat(stars)}</p>
            <p>Your review of {shortName(toy)} is saved.{waiting ? ' We\u2019ll check it before it appears on the website.' : ' It helps other parents choose.'}</p>
            <button type="button" className="btn btn-primary" onClick={onClose}>Done</button>
            {others.length > 0 && <button type="button" className="tn-link" onClick={() => setToyId(others[0]._id)}>Rate {shortName(others[0])} too</button>}
          </div>
        ) : (
          <form onSubmit={send}>
            <h2>How is {shortName(toy)}?</h2>
            {toys.length > 1 && <div className="tn-review-toys" role="group" aria-label="Choose a toy">
              {toys.map(p => <button type="button" key={p._id} aria-pressed={p._id === id} onClick={() => setToyId(p._id)}>{shortName(p)}</button>)}
            </div>}
            <div className="tn-review-pick" role="radiogroup" aria-label="Your rating">
              {[1, 2, 3, 4, 5].map(n => <button type="button" role="radio" aria-checked={stars === n} aria-label={`${n} out of 5: ${WORDS[n]}`} className={n <= stars ? 'on' : undefined} key={n} onClick={() => { setStars(n); setError('') }}>★</button>)}
            </div>
            <p className="tn-review-word">{WORDS[stars] || 'Tap a star'}</p>
            <label htmlFor="tn-review-comment">Tell other parents about it <small>(optional)</small></label>
            <textarea id="tn-review-comment" rows="3" maxLength="2000" placeholder="What does your little one love about it?" value={comment} onChange={e => setComment(e.target.value)} />
            <label className="tn-review-consent"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /> You may show my first name and review on your home page</label>
            {error && <p className="tn-review-error" role="alert">{error}</p>}
            <button type="submit" className="btn btn-primary" disabled={sending}>{sending ? 'Sending…' : earlier ? 'Update my review' : 'Send my review'}</button>
            <p className="tn-review-note">We may check reviews before they appear, with your name, on this toy's page.</p>
          </form>
        )}
      </Modal.Body>
    </Modal>
  )
}
