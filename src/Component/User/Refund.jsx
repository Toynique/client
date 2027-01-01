import React from 'react'
import PolicyPage, { CARE } from '../Legal/PolicyPage'

const Refund = () => (
  <PolicyPage path="/refund-cancellation" title="Cancellation & Refund Policy"
    intro="We want every Toynique friend to arrive safely and be loved. If something is not right, here is how we put it right.">
    <h2>Cancelling an order</h2>
    <ul>
      <li><strong>Cash on delivery or not yet paid:</strong> cancel from My orders at any time before your order is dispatched.</li>
      <li><strong>Paid online:</strong> email {CARE} before dispatch and we will cancel it and refund you.</li>
      <li>If your order has no account, or you cannot cancel it online, email us with your order number.</li>
      <li>Once an order is dispatched it cannot be cancelled, but you can return it as described below.</li>
      <li>We do not charge a cancellation fee.</li>
    </ul>
    <h2>Returns within 14 days</h2>
    <p>You can ask to return a toy within 14 days of delivery. Email {CARE} with your order number and the reason. The toy should be undamaged by you and sent back in its original packaging, with its tags, labels and invoice.</p>
    <h2>Damaged, defective or wrong item</h2>
    <ul>
      <li>If the outer package looks damaged or tampered with, please refuse the delivery and tell us.</li>
      <li>Tell us within 48 hours of delivery about a damaged, defective, missing or wrong item. Photos help us act quickly. After 48 hours we may not be able to offer a replacement.</li>
      <li>Once we have checked your request, we will arrange a replacement.</li>
    </ul>
    <h2>Sending a toy back</h2>
    <p>We arrange a pick-up through our delivery partner. If pick-up is not possible at your address, we will let you know and ask you to send it by a reputed courier within one day of our message. Please agree the courier charge with us first; we will reimburse it. Pack the toy well so it is not damaged on the way. We check returned toys before confirming a replacement or refund.</p>
    <h2>Refunds</h2>
    <ul>
      <li>We refund the amount you actually paid, after any discounts.</li>
      <li><strong>Paid online:</strong> refunded to the original payment method within 5–7 business days of the cancellation or accepted return.</li>
      <li><strong>Cash on delivery:</strong> refunded to a bank account you give us.</li>
      <li>A coupon code that has been used is not reissued after a cancellation or return.</li>
    </ul>
  </PolicyPage>
)

export default Refund
