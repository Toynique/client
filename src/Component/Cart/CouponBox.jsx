import React, { useState } from 'react'
import axios from 'axios'
import { Url } from '../../url/url'
import { rupees } from '../Storybook/useAddToCart'

export default function CouponBox({ applied, saving, notice, onApply, onRemove }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const apply = async event => {
    event.preventDefault()
    if (!code.trim()) return setError('Enter a coupon code.')
    setBusy(true)
    setError('')
    try {
      const { data } = await axios.post(`${Url}/api/order/coupon`, { couponCode: code.trim() }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('usertoken')}` }
      })
      if (!data?.code || !data.percent) throw new Error('Unexpected reply')
      setCode('')
      onApply(data)
    } catch (problem) {
      setError(problem?.response?.data?.message || 'Unable to check the coupon. Please try again.')
    } finally { setBusy(false) }
  }

  if (applied) return (
    <section className="co-coupon is-applied" aria-label="Coupon" role="status">
      <span><b>{applied.code} applied</b>You save {rupees(saving)}</span>
      <button type="button" className="co-link" onClick={onRemove}>Remove</button>
    </section>
  )
  const message = error || notice
  return (
    <section className="co-coupon" aria-labelledby="co-coupon-title">
      <h2 id="co-coupon-title">Have a coupon?</h2>
      <form onSubmit={apply} noValidate>
        <input value={code} onChange={event => { setCode(event.target.value.toUpperCase()); setError('') }}
          aria-label="Coupon code" placeholder="Enter code" maxLength={30} autoCapitalize="characters" autoCorrect="off" spellCheck="false" />
        <button type="submit" disabled={busy}>{busy ? 'Checking…' : 'Apply'}</button>
      </form>
      {message && <p className="co-error" role="alert">{message}</p>}
    </section>
  )
}
