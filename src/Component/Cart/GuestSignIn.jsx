import React from 'react'
import { Link } from 'react-router-dom'
import { Art, Steps, Summary } from './Bag'
import './checkout.css'
import GoogleButton from '../User/GoogleButton'
import { DIAL } from '../../utils/countryDial'

// The first checkout step for someone who is not signed in: prove the email address, then carry on.
export default function GuestSignIn({ buyNow, onGoogle, lines, totals, values, codeSent, code, busy, error, onChange, onCountry, onCode, onSend, onVerify, onChangeEmail }) {
  const toy = buyNow ? lines[0]?.product : null
  const back = toy ? { to: `/productview/${toy.slug}/${toy._id}`, label: '← Back to toy' } : { to: '/my-cart', label: '← Back to cart' }
  const login = '/login?returnTo=' + encodeURIComponent(toy ? `/quick-buy/${toy._id}` : '/cart')
  return (
    <main className="co">
      <Steps at={1} />
      <div className="co-grid">
        <div>
          <Link className="co-link" to={back.to}>{back.label}</Link>
          <section className="co-panel" aria-labelledby="co-who-title">
            <h1 id="co-who-title">{codeSent ? 'Check your email' : 'Where should we send your code?'}</h1>
            {error && <p className="co-error" role="alert">{error}</p>}
            {codeSent ? (
              <form className="co-form" onSubmit={onVerify}>
                <p role="status">Enter the six-digit code sent to <b>{values.email}</b>.</p>
                <label>Code
                  <input name="otp" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={e => onCode(e.target.value)} required />
                </label>
                <button type="submit" className="co-btn" disabled={busy}>{busy ? 'Please wait…' : 'Verify and continue'}</button>
                <div className="co-actions">
                  <button type="button" className="co-link" disabled={busy} onClick={onSend}>Send a new code</button>
                  <button type="button" className="co-link" disabled={busy} onClick={onChangeEmail}>Change email</button>
                </div>
              </form>
            ) : (
              <>
              <GoogleButton text="continue_with" onSuccess={onGoogle} />
              <p className="co-paynote co-or">or get a code by email</p>
              <form className="co-form" onSubmit={onSend}>
                <label>Full name
                  <input name="name" type="text" autoComplete="name" value={values.name || ''} onChange={onChange} required />
                </label>
                <label>Email
                  <input name="email" type="email" autoComplete="email" value={values.email || ''} onChange={onChange} required />
                </label>
                <label htmlFor="co-phone">Phone number</label>
                <div className="co-phone">
                  <select aria-label="Country code" value={values.country.value} onChange={e => onCountry(e.target.value)}>
                    {DIAL.map(([code, flag, number, name]) => <option key={code} value={code}>{flag} +{number} {name}</option>)}
                  </select>
                  <input id="co-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" minLength={values.country.value === 'IN' ? 10 : 4} maxLength={values.country.value === 'IN' ? 10 : 12} value={values.phone || ''} onChange={onChange} required />
                </div>
                <button type="submit" className="co-btn" disabled={busy}>{busy ? 'Please wait…' : 'Email me a code'}</button>
                <p className="co-paynote">Already have an account? <Link to={login}>Log in</Link></p>
              </form>
              </>
            )}
          </section>
          <section className="co-panel" aria-labelledby="co-items-title">
            <h2 id="co-items-title">In this order</h2>
            <ul className="co-mini">
              {lines.map(line => (
                <li key={line.id}>
                  <Art product={line.product} />
                  <span><b>{line.product.productName}</b>Quantity {line.quantity}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <Summary totals={totals} count={lines.reduce((sum, line) => sum + line.quantity, 0)} />
      </div>
    </main>
  )
}
