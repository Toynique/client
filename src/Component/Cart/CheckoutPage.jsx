import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import { rupees } from '../Storybook/useAddToCart'
import { Art, Steps, Summary, EarlierNote } from './Bag'
import CouponBox from './CouponBox'
import { useCredits } from '../Credits/Credits'
import { withCoupon } from '../../utils/coupon'
import './checkout.css'

const PAYMENTS = [
  { value: 'prepaid', title: 'Pay online', note: 'UPI, cards, netbanking and wallets on Razorpay’s secure page' },
  { value: 'cod', title: 'Cash on Delivery', note: 'Pay when your toy reaches you' }
]

export default function CheckoutPage({ lines, totals, onBack, onAddAddress, onEditAddress, onPlace, onQuantity, addressForm, backLabel = 'Back to cart' }) {
  const user = useSelector(store => store.user[0])
  const addresses = useSelector(store => store.address.data)
  const list = Array.isArray(addresses) ? addresses : []
  const [chosen, setChosen] = useState()
  const [payment, setPayment] = useState('cod')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [coupon, setCoupon] = useState(null)
  const [couponNotice, setCouponNotice] = useState('')
  const [useMine, setUseMine] = useState(false)
  const balance = useCredits().balancePaise / 100
  const priced = withCoupon(totals, coupon)
  // The server works out the real figure the same way, leaving at least one rupee if anything is left to pay.
  const credit = !useMine ? 0 : balance >= priced.total ? priced.total : priced.total - balance < 1 ? Math.max(0, priced.total - 1) : balance
  const shown = credit ? { ...priced, credit, total: Math.round((priced.total - credit) * 100) / 100 } : priced
  const address = list.find(item => item._id === (chosen || user?.address))

  const place = async () => {
    if (addressForm) {
      setError('Save or cancel the address you are typing before placing the order.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (!address) {
      setError('Choose a delivery address to continue.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setError('')
    setBusy(true)
    try {
      const result = await onPlace(address, payment, coupon?.code, useMine && balance > 0)
      // The server turned the code down (used, or expired since it was applied).
      if (result?.couponError) { setCoupon(null); setCouponNotice(result.couponError) }
    } finally { setBusy(false) }
  }

  return (
    <main className="co">
      <Steps at={1} />
      <div className="co-grid">
        <div>
          <button type="button" className="co-link" onClick={onBack}>← {backLabel}</button>
          {!onQuantity && <EarlierNote lines={lines}><button type="button" className="co-link" onClick={onBack}>Review cart</button></EarlierNote>}
          <section className="co-panel" aria-labelledby="co-address-title">
            <h1 id="co-address-title">Delivery address</h1>
            {error && <p className="co-error" role="alert">{error}</p>}
            <div className="co-options" role="radiogroup" aria-labelledby="co-address-title">
              {list.map(item => (
                <div key={item._id} className="co-address">
                <label className="co-option">
                  <input type="radio" name="address" checked={address?._id === item._id} onChange={() => { setChosen(item._id); setError('') }} />
                  <span>
                    <b>{item.receiver}</b>
                    <span>{[item.address, item.city, item.state, item.pincode].filter(Boolean).join(', ')}</span>
                    <span>Phone {[item.primaryNumber, item.secondaryNumber].filter(Boolean).join(', ')}</span>
                  </span>
                </label>
                <button type="button" className="co-edit" aria-label={`Edit address of ${item.receiver}`} onClick={() => onEditAddress(item)}>Edit</button>
                </div>
              ))}
            </div>
            {addressForm || <button type="button" className="co-add" onClick={onAddAddress}>+ Add a new address</button>}
          </section>

          <CouponBox applied={coupon} saving={shown.coupon} notice={couponNotice}
            onApply={value => { setCouponNotice(''); setCoupon(value) }} onRemove={() => setCoupon(null)} />

          {balance > 0 && <section className="co-panel" aria-label="Toynique Credits">
            <label className="cr-use">
              <input type="checkbox" checked={useMine} onChange={e => setUseMine(e.target.checked)} />
              <span><b>Use my Toynique Credits</b><br />You have {rupees(balance)}.</span>
            </label>
          </section>}

          <section className="co-panel" aria-labelledby="co-pay-title">
            <h2 id="co-pay-title">Payment</h2>
            <div className="co-options" role="radiogroup" aria-labelledby="co-pay-title">
              {PAYMENTS.map(option => (
                <label key={option.value} className="co-option">
                  <input type="radio" name="payment" checked={payment === option.value} onChange={() => setPayment(option.value)} />
                  <span><b>{option.title}</b><span>{option.note}</span></span>
                </label>
              ))}
            </div>
            <p className="co-terms">6-month brand warranty against manufacturing defects. No returns for a change of mind.{payment === 'prepaid' && ' If you refuse a parcel that has no fault, shipping both ways is deducted from your refund.'} <a href="/refund-cancellation" target="_blank" rel="noreferrer">Returns policy</a></p>
          </section>

          <section className="co-panel" aria-labelledby="co-items-title">
            <h2 id="co-items-title">In this order</h2>
            <ul className="co-mini">
              {lines.map(line => (
                <li key={line.id}>
                  <Art product={line.product} />
                  <span><b>{line.product.productName}</b>{!onQuantity && `Quantity ${line.quantity}`}</span>
                  {onQuantity && <div className="co-qty" role="group" aria-label={`Quantity of ${line.product.productName}`}>
                    <button type="button" aria-label="One fewer" disabled={line.quantity <= 1} onClick={() => onQuantity(line.quantity - 1)}>−</button>
                    <span aria-live="polite">{line.quantity}</span>
                    <button type="button" aria-label="One more" disabled={line.quantity >= 50} onClick={() => onQuantity(line.quantity + 1)}>+</button>
                  </div>}
                </li>
              ))}
            </ul>
          </section>
        </div>
        <Summary totals={shown} count={lines.reduce((sum, line) => sum + line.quantity, 0)}>
          <button type="button" className="co-btn" onClick={place} disabled={busy || !lines.length}>
            {busy ? 'Please wait…' : payment === 'prepaid' && shown.total > 0 ? `Pay ${rupees(shown.total)}` : 'Place order'}
          </button>
        </Summary>
      </div>
    </main>
  )
}
