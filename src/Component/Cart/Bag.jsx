import React from 'react'
import { Link } from 'react-router-dom'
import Photo from '../Storybook/Photo'
import { themeFor } from '../Storybook/themes'
import { priceOf, rupees } from '../Storybook/useAddToCart'
import './checkout.css'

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
      <div><dt>Delivery</dt><dd className="co-save">{totals.delivery ? rupees(totals.delivery) : 'Free'}</dd></div>
      <div className="co-total"><dt>Total<small>Including all taxes</small></dt><dd>{rupees(totals.total)}</dd></div>
    </dl>
    {children}
  </aside>
)

export default function Bag({ lines, totals, onQuantity, onRemove, children }) {
  const count = lines.reduce((sum, line) => sum + line.quantity, 0)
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
          <ul className="co-lines">
            {lines.map(line => (
              <li key={line.id}>
                <Link to={`/productview/${line.product.slug}/${line.product._id}`}><Art product={line.product} /></Link>
                <div className="co-line">
                  <Link className="co-name" to={`/productview/${line.product.slug}/${line.product._id}`}>{line.product.productName}</Link>
                  <p className="co-each">{rupees(priceOf(line.product))} each{line.product.mrp > priceOf(line.product) && <s>{rupees(line.product.mrp)}</s>}</p>
                  <div className="co-actions">
                    <div className="co-qty" role="group" aria-label={`Quantity of ${line.product.productName}`}>
                      <button type="button" aria-label="One fewer" disabled={line.quantity <= 1} onClick={() => onQuantity(line.id, line.quantity - 1)}>−</button>
                      <span aria-live="polite">{line.quantity}</span>
                      <button type="button" aria-label="One more" disabled={line.quantity >= 50} onClick={() => onQuantity(line.id, line.quantity + 1)}>+</button>
                    </div>
                    <button type="button" className="co-link" onClick={() => onRemove(line.id)}>Remove</button>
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
