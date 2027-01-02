import { Link } from 'react-router-dom'
import React from 'react'
import PolicyPage, { CARE } from '../Legal/PolicyPage'

const Refund = () => (
  <PolicyPage path="/refund-cancellation" title="Cancellation & Refund Policy"
    intro={<>We want every Toynique<sup className="tn-tm">™</sup> friend to arrive safely and be loved. If something is not right, here is how we put it right.</>}>
    <h2>Cancelling an order</h2>
    <ul>
      <li>You can cancel from My orders within 24 hours of placing the order, whether you paid online or chose cash on delivery. We dispatch orders only after these 24 hours. After that the order cannot be cancelled.</li>
      <li>If you paid online, you choose where the refund goes as you cancel: your original payment method or Toynique Credits. A delivered order cannot be cancelled.</li>
      <li>If we cannot fulfil your order and you paid online, we refund your original payment method automatically.</li>
            <li>If a cancelled parcel still reaches you, please refuse it.</li>
      <li>If you ordered without an account, email {CARE} with your order number within the same time limits.</li>
      <li>Chose cash on delivery? While your parcel is on its way you can pay online from My orders and save ₹25, until it is out for delivery. The order is then treated as paid online, including when you cancel or return it.</li>
      <li>We do not charge a cancellation fee.</li>
    </ul>
    <h2>Returns</h2>
    <p><strong>We do not accept returns for a change of mind.</strong> Once your order is delivered, we take a toy back only if it has a manufacturing defect (see the warranty below), was damaged by the courier, or is wrong, missing or not as described.</p>
    <p>If your order is later than the delivery time in our <Link to="/shipping-policy">Shipping Policy</Link>, you may refuse it or return it for a full refund, unless the delay was caused by events beyond our control.</p>
    <ul>
      <li>If the outer package looks damaged or tampered with, please refuse the delivery and tell us.</li>
      <li>For a toy that arrives damaged, defective or wrong, email {CARE} within 48 hours of delivery with your order number and, if you can, photos.</li>
      <li>Once we have checked your request, we will send a replacement, or refund you in full if we cannot. If you paid online, we refund your original payment method after we receive the toy back, or give Toynique Credits if you ask us for that. You pay no shipping for these returns.</li>
    </ul>
    <h2>6-month brand warranty</h2>
    <p>Every toy has a Toynique brand warranty against manufacturing defects for 6 months from delivery.</p>
    <ul>
      <li>Email {CARE} with your order number, photos and a short description of the fault.</li>
      <li>If we confirm a manufacturing defect, we will repair or replace the toy. If we can do neither, we will refund its price. A defect reported within 48 hours of delivery is handled as a return, described above.</li>
      <li>The warranty does not cover any alteration to the toy, damage caused by the customer, whether intentional or accidental, normal wear and tear, or care that does not follow the instructions on its label.</li>
      <li>The warranty is subject to our <Link to="/term">Terms &amp; Conditions</Link>.</li>
    </ul>
    <h2>Refusing a delivery</h2>
    <ul>
      <li><strong>Paid online:</strong> if you refuse a parcel that is not damaged, defective, wrong or late, we deduct the actual shipping cost we paid, both ways, and refund the rest after the parcel reaches us, to your original payment method, or as Toynique Credits if you ask us for that.</li>
      <li><strong>Cash on delivery:</strong> if you have not paid, there is nothing to refund. If you paid us while the parcel was on its way, we refund you by UPI or bank transfer after it reaches us; shipping both ways is deducted as for online payments. We may ask you to pay online for later orders.</li>
    </ul>
    <p>Orders placed before 2 January 2027 keep the return terms shown when they were placed.</p>
    <h2>Sending a toy back</h2>
    <p>We arrange a pick-up through our delivery partner. If pick-up is not possible at your address, we will let you know and ask you to send it by a reputed courier within one day of our message. Please agree the courier charge with us first; we will reimburse it. Pack the toy well so it is not damaged on the way. We check returned toys before confirming a replacement or refund. Keep the toy unused, with its packaging, tags and invoice.</p>
    <h2>Refunds</h2>
    <ul>
      <li>We refund the amount you actually paid, after any discounts.</li>
      <li>We email you when your refund has been sent to your payment method or bank, or added to your Toynique Credits.</li>
      <li><strong>Paid online:</strong> when you cancel, your choice of your original payment method or Toynique Credits (instantly). For returned or refused parcels, your original payment method, or Toynique Credits only if you ask. For orders we cannot fulfil, your original payment method. Refunds to it take 5–7 business days.</li>
      <li><strong>Cash on delivery:</strong> for an accepted return, you choose in My orders within 48 hours: a bank transfer to your UPI ID or Toynique Credits. If you have not chosen by then, we will contact you and refund only the way you confirm.</li>
      <li>A coupon code that has been used is not reissued after a cancellation or return.</li>
    </ul>
    <h2>Toynique Credits</h2>
    <ul>
      <li>1 credit is worth ₹1. Credits never expire and can be used only to shop on Toynique.</li>
      <li>Choosing credits is optional and final. Credits cannot be withdrawn as cash or moved to a bank account, card or UPI.</li>
      <li>If an order paid for with credits is cancelled or returned, that part comes back as credits, less any shipping deduction.</li>
    </ul>
  </PolicyPage>
)

export default Refund
