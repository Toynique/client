import React from 'react'
import { Link } from 'react-router-dom'
import PolicyPage, { CARE } from '../Legal/PolicyPage'

const ShipingPolicy = () => (
  <PolicyPage path="/shipping-policy" title="Shipping Policy"
    intro="Your new friend travels free. Here is what happens after you order.">
    <h2>Where we deliver</h2>
    <p>We currently deliver within India only.</p>
    <h2>Cost</h2>
    <p>Delivery is free on all orders.</p>
    <h2>Timing</h2>
    <ul>
      <li>Orders are dispatched within 24–48 hours of ordering, excluding Sundays and public holidays.</li>
      <li>You can cancel during the first 24 hours, so we dispatch only after that time has passed.</li>
      <li>Standard delivery takes 5–7 business days after dispatch.</li>
    </ul>
    <p>These are estimates. Your location, the courier or events beyond our control can affect them. If we expect a delay, we will contact you.</p>
    <h2>Tracking your order</h2>
    <p>We email you when your order is dispatched, and you can follow its progress under My orders.</p>
    <h2>Your address</h2>
    <p>Please check your address and phone number at checkout. We cannot be responsible for a delivery that goes astray because they were wrong or incomplete.</p>
    <h2>If you refuse a parcel</h2>
    <p>If you paid online and refuse a parcel that has no fault and is not late, the actual shipping cost both ways is deducted and the rest is refunded after the parcel reaches us, to your original payment method, or as Toynique Credits if you ask us for that.</p>
    <h2>Missing or damaged items</h2>
    <p>Please email {CARE} within 48 hours of delivery with your order number and, if you can, photos. Our <Link to="/refund-cancellation">Cancellation & Refund Policy</Link> explains what happens next.</p>
  </PolicyPage>
)

export default ShipingPolicy
