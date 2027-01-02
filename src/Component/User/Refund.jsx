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
      <li>We do not charge a cancellation fee.</li>
    </ul>
    <h2>Returns</h2>
    <p><strong>We do not accept returns for a change of mind.</strong> Once your order is delivered, we take a toy back only if it has a manufacturing defect, was damaged by the courier, or is wrong, missing or not as described.</p>
    <ul>
      <li>If the outer package looks damaged or tampered with, please refuse the delivery and tell us.</li>
      <li>Email {CARE} within 48 hours of delivery with your order number and, if you can, photos.</li>
      <li>Once we have checked your request, we will send a replacement, or refund you in full if we cannot. You pay no shipping for these returns.</li>
    </ul>
    <h2>Refusing a delivery</h2>
    <ul>
      <li><strong>Paid online:</strong> if you refuse a parcel that is not damaged, defective or wrong, we refund what you paid less the actual shipping cost we paid, both ways.</li>
      <li><strong>Cash on delivery:</strong> there is nothing to refund. We may ask you to pay online for later orders.</li>
    </ul>
    <p>Orders placed before 3 January 2027 keep the return terms shown when they were placed.</p>
    <h2>Sending a toy back</h2>
    <p>We arrange a pick-up through our delivery partner. If pick-up is not possible at your address, we will let you know and ask you to send it by a reputed courier within one day of our message. Please agree the courier charge with us first; we will reimburse it. Pack the toy well so it is not damaged on the way. We check returned toys before confirming a replacement or refund. Keep the toy unused, with its packaging, tags and invoice.</p>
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
