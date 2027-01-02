import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { Url } from '../../url/url'
import { rupees } from '../Storybook/useAddToCart'
import './credits.css'

const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('usertoken') || ''}` } })
export const FINAL_NOTE = 'Toynique Credits are added instantly and never expire. They can be used only on Toynique. They cannot be withdrawn as cash or moved back to your bank, card or UPI later.'

// Stays at zero (and hidden) for visitors who are not signed in.
export function useCredits(refreshKey) {
  const [data, setData] = useState({ balancePaise: 0, entries: [] })
  useEffect(() => {
    if (!localStorage.getItem('usertoken')) return
    axios.get(`${Url}/api/credits/mine`, auth()).then(res => setData(res.data)).catch(() => {})
  }, [refreshKey])
  return data
}

const LABELS = { refund: 'Refund', returned: 'Returned to your credits', spent: 'Used on an order', moved_to_original: 'Moved to your original payment method' }

export function CreditsPanel({ refreshKey }) {
  const { balancePaise, entries } = useCredits(refreshKey)
  return (
    <section className="tn-panel cr-panel" aria-labelledby="cr-title">
      <h2 id="cr-title">Toynique Credits</h2>
      <p className="cr-balance">{rupees(balancePaise / 100)}</p>
      <p className="cr-note">Use them at checkout. They never expire and cannot be withdrawn as cash.</p>
      {entries.length > 0 && <ul className="cr-list">
        {entries.map(entry => (
          <li key={entry._id}>
            <span>{LABELS[entry.kind] || 'Credits'}<small>Order {entry.orderId} · {new Date(entry.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</small></span>
            <b>{entry.paise < 0 ? '−' : '+'}{rupees(Math.abs(entry.paise) / 100)}</b>
          </li>
        ))}
      </ul>}
    </section>
  )
}

// Nothing is pre-selected. Choosing credits needs a tick that says the choice is final.
export function RefundChoice({ amount, online, value, onChange }) {
  const other = online
    ? { key: 'original', title: 'My original payment method', note: 'Usually arrives in 5–7 business days' }
    : { key: 'bank', title: 'Bank transfer to my UPI ID', note: 'We send it by hand within 5–7 business days' }
  const options = [other, { key: 'credits', title: 'Toynique Credits', note: 'Added instantly' }]
  return (
    <fieldset className="cr-choice">
      <legend>Where should your refund of {rupees(amount)} go?</legend>
      {options.map(option => (
        <label key={option.key} className="cr-option">
          <input type="radio" name="refundTo" checked={value.choice === option.key} onChange={() => onChange({ choice: option.key, agreed: false, upi: '' })} />
          <span><b>{option.title}</b><small>{option.note}</small></span>
        </label>
      ))}
      {value.choice === 'bank' && <label className="cr-upi">Your UPI ID
        <input type="text" value={value.upi} autoCapitalize="none" autoCorrect="off" placeholder="name@bank" onChange={e => onChange({ ...value, upi: e.target.value.trim() })} />
      </label>}
      {value.choice === 'credits' && <div className="cr-final">
        <p>{FINAL_NOTE}</p>
        <label><input type="checkbox" checked={value.agreed} onChange={e => onChange({ ...value, agreed: e.target.checked })} /> I understand this choice is final.</label>
      </div>}
    </fieldset>
  )
}

export const emptyChoice = { choice: '', agreed: false, upi: '' }
export const choiceReady = value => value.choice === 'original' || (value.choice === 'credits' && value.agreed) ||
  (value.choice === 'bank' && /^[a-z0-9._-]{2,64}@[a-z][a-z0-9.-]{1,32}$/i.test(value.upi))

// A refund the customer has not yet placed: after the shop rejects an order or accepts a return.
export function PendingRefund({ order, onDone }) {
  const [value, setValue] = useState(emptyChoice)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const online = order.paymentType === 'prepaid' && order.paymentStatus === 'success'
  const save = async () => {
    setBusy(true)
    setError('')
    try {
      await axios.post(`${Url}/api/credits/choose`, { orderId: order._id, choice: value.choice, upi: value.upi }, auth())
      onDone()
    } catch (failure) {
      setError(failure.response?.data?.message || 'Your choice could not be saved. Please try again.')
    }
    setBusy(false)
  }
  return (
    <div className="cr-pending">
      <RefundChoice amount={order.refund.amountPaise / 100} online={online} value={value} onChange={setValue} />
      {online && order.refund.chooseBy && <p className="cr-note">If you do not choose by {new Date(order.refund.chooseBy).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}, it goes to your original payment method.</p>}
      {error && <p className="cr-error" role="alert">{error}</p>}
      <button type="button" className="btn btn-primary" disabled={busy || !choiceReady(value)} onClick={save}>{busy ? 'Saving…' : 'Confirm'}</button>
    </div>
  )
}
