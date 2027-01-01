import React from 'react'
import { Link } from 'react-router-dom'
import Photo from '../Storybook/Photo'
import { themeFor } from '../Storybook/themes'
import { priceOf, rupees } from '../Storybook/useAddToCart'
import './checkout.css'
import TrustBadges from '../Parts/TrustBadges'
import { earlierLines } from '../../utils/guestCart'

export const Steps = ({ at }) => (
  <ol className="co-steps" aria-label="Checkout progress">
    {['Cart', 'Address and payment', 'Confirmation'].map((label, index) => (
      <li key={label} className={index < at ? 'is-done' : ''} aria-current={index === at ? 'step' : undefined}>{label}</li>
    ))}
  </ol>
)

export const Art = ({ product }) => (
  <span className="co-art" style={{ background: themeFor(product).tint }}><Photo src={product.images?.[0]} width={256} alt={product.altTag || product.productName} /></span>
)

export const Summary = ({ totals, count, children }) => (
  <aside className="co-summary" aria-labelledby="co-summary-title">
    <h2 id="co-summary-title">Price details</h2>
    <dl>
      <div><dt>Price ({count} {count === 1 ? 'toy' : 'toys'})</dt><dd>{rupees(Math.max(totals.mrp, totals.sale))}</dd></div>
      {totals.mrp > totals.sale && <div className="co-save"><dt>Discount</dt><dd>−{rupees(Math.round((totals.mrp - totals.sale) * 100) / 100)}</dd></div>}
      {totals.offer > 0 && <div className="co-save"><dt>Extra offer</dt><dd>−{rupees(totals.offer)}</dd></div>}
      {totals.coupon > 0 && <div className="co-save"><dt>Coupon</dt><dd>−{rupees(totals.coupon)}</dd></div>}
      <div><dt>Delivery</dt><dd className="co-save">{totals.delivery ? rupees(totals.delivery) : 'Free'}</dd></div>
      <div className="co-total"><dt>Total<small>Including all taxes</small></dt><dd>{rupees(totals.total)}</dd></div>
    </dl>
    {children}
    <TrustBadges compact />
  </aside>
)

// Says why the cart holds more than was just picked, when signing in brought back saved toys.
export const EarlierNote = ({ lines, children }) => {
  const earlier = earlierLines(window.sessionStorage)
  const count = lines.filter(line => earlier.has(line.id)).reduce((sum, line) => sum + line.quantity, 0)
  if (!count) return null
  return (
    <p className="co-earlier" role="status">
      <b>We kept your earlier picks too.</b> {count === 1 ? '1 toy you saved before is' : `${count} toys you saved before are`} in your cart. {children}
    </p>
  )
}

export default function Bag({ lines, totals, onQuantity, onRemove, children }) {
  const count = lines.reduce((sum, line) => sum + line.quantity, 0)
  const earlier = earlierLines(window.sessionStorage)
  if (!lines.length) return (
    <main className="co co-empty">
      <h1>Your cart is waiting for a friend</h1>
      <p>Add a toy and it will stay here for you.</p>
      <Link className="co-btn" to="/products">Meet the toys</Link>
    </main>
  )
  return (
    <main className="co">
      <Steps at={0} />
      <div className="co-grid">
        <section aria-labelledby="co-bag-title">
          <h1 id="co-bag-title">Your cart</h1>
          <EarlierNote lines={lines} />
          <ul className="co-lines">
            {lines.map(line => (
              <li key={line.id}>
                <Link to={`/productview/${line.product.slug}/${line.product._id}`}><Art product={line.product} /></Link>
                <div className="co-line">
                  <Link className="co-name" to={`/productview/${line.product.slug}/${line.product._id}`}>{line.product.productName}</Link>
                  {earlier.has(line.id) && <span className="co-tag">Saved earlier</span>}
                  <p className="co-each">{rupees(priceOf(line.product))} each{line.product.mrp > priceOf(line.product) && <s>{rupees(line.product.mrp)}</s>}</p>
                  <div className="co-actions">
                    <div className="co-qty" role="group" aria-label={`Quantity of ${line.product.productName}`}>
                      <button type="button" aria-label="One fewer" disabled={line.quantity <= 1} onClick={() => onQuantity(line.id, line.quantity - 1)}>−</button>
                      <span aria-live="polite">{line.quantity}</span>
                      <button type="button" aria-label="One more" disabled={line.quantity >= 50} onClick={() => onQuantity(line.id, line.quantity + 1)}>+</button>
                    </div>
                    <button type="button" className="co-bin" aria-label={`Remove ${line.product.productName}`} onClick={() => onRemove(line.id)}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" /></svg>
                    </button>
                  </div>
                </div>
                <strong className="co-sum">{rupees(Math.round(priceOf(line.product) * line.quantity * 100) / 100)}</strong>
              </li>
            ))}
          </ul>
          <Link className="co-link" to="/products">Continue shopping</Link>
        </section>
        <Summary totals={totals} count={count}>{children}</Summary>
      </div>
    </main>
  )
}
