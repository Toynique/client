import React from 'react'
import PolicyPage, { CARE } from '../Legal/PolicyPage'

const Refund = () => (
  <PolicyPage path="/refund-cancellation" title="Cancellation & Refund Policy"
    intro={<>We want every Toynique<sup className="tn-tm">™</sup> friend to arrive safely and be loved. If something is not right, here is how we put it right.</>}>
    <h2>Cancelling an order</h2>
    <ul>
      <li><strong>Cash on delivery or not yet paid:</strong> cancel from My orders at any time before your order is dispatched.</li>
      <li><strong>Paid online:</strong> cancel from My orders within 24 hours of placing the order, as long as it has not been dispatched, and we will refund you. After 24 hours the Cancel button is greyed out and the order cannot be cancelled.</li>
      <li>If you ordered without an account, email {CARE} with your order number within the same time limits.</li>
      <li>Once an order can no longer be cancelled, you can still return it after delivery as described below.</li>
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
