import React from 'react'
import { Link } from 'react-router-dom'
import PolicyPage, { CARE } from '../Legal/PolicyPage'

const Term = () => (
  <PolicyPage updated="2 January 2027" path="/term" title="Terms of Service"
    intro={<>Welcome to Toynique<sup className="tn-tm">™</sup>. These terms apply when you browse toyniquetoys.com or buy from us, so please read them before you order. By using the website you agree to them, along with our Cancellation &amp; Refund Policy, Shipping and Privacy policies.</>}>
    <h2>Ordering</h2>
    <ul>
      <li>Anyone aged 12 or above can order. If you are under 18, you need your parent’s or guardian’s permission, and they must agree to these terms and take part in the order and payment.</li>
      <li>You can order with an account or as a guest. Please give us accurate contact and delivery details, and keep your password and sign-in codes to yourself.</li>
      <li>An order is a request to buy. We may decline or cancel one if a toy is out of stock, a price or description was shown wrongly, payment cannot be confirmed, or we suspect misuse. If you have already paid online, we refund you in full to your original payment method.</li>
    </ul>
    <h2>Prices and payment</h2>
    <ul>
      <li>Prices are in Indian rupees and include all taxes. Delivery is free.</li>
      <li>You can pay online through Razorpay or choose cash on delivery.</li>
      <li>Offers and coupon codes may have their own conditions and end dates.</li>
    </ul>
    <h2>Our toys</h2>
    <p>Each product page gives the age guidance, materials and certification. Please follow the age guidance and supervise young children at play. Colours can look slightly different on your screen.</p>
    <h2>Delivery, returns and cancellation</h2>
    <p>We do not accept returns for a change of mind. If you paid online, refunds for damaged, defective, wrong or refused parcels go to your original payment method after we receive the parcel back, or are given as Toynique Credits if you ask us for that. If you refuse a parcel that has no fault and is not late, the shipping cost both ways is deducted and the rest is refunded.</p>
    <p>See our <Link to="/shipping-policy">Shipping Policy</Link> and our <Link to="/refund-cancellation">Cancellation & Refund Policy</Link>. We currently deliver within India only.</p>
    <h2>Warranty and use</h2>
    <p>Our toys carry a 6-month brand warranty against manufacturing defects, from the date of delivery. Use and clean them as their labels say. Alterations, damage caused by the customer, whether intentional or accidental, and normal wear and tear are not covered. Our <Link to="/refund-cancellation">Cancellation &amp; Refund Policy</Link> explains how to claim.</p>
    <h2>Our content</h2>
    <p>The Toynique<sup className="tn-tm">™</sup> name, designs, pictures, text and music on this website belong to us or to those who have permitted us to use them. You are welcome to view and share links to our pages. Please do not copy, sell or reuse the content without our written permission.</p>
    <h2>Reviews and messages</h2>
    <p>We would love to hear from you. Reviews must be honest, your own and respectful, and must not break the law or anyone else’s rights. We check reviews before publishing them and may decline or remove any that do not meet these rules. By sending a review you allow us to show it on our website. It appears on our home page only if you have agreed to that.</p>
    <h2>Fair use of the website</h2>
    <p>Please do not use the website unlawfully, try to get into accounts or systems that are not yours, disrupt the service, or send spam. We may suspend an account that does.</p>
    <h2>Other websites</h2>
    <p>Links to other websites are offered for your convenience. Their content and practices are their own.</p>
    <h2>Our responsibility</h2>
    <p>We take care to keep the website accurate and available, but we cannot promise that it will never have errors or interruptions. We are not responsible for delays caused by events beyond our reasonable control, such as natural disasters, strikes or transport disruption. To the extent the law allows, our liability for an order is limited to the amount you paid for it.</p>
    <p>Nothing in these terms takes away any right you have under the Consumer Protection Act, 2019 or other law.</p>
    <h2>Changes and disputes</h2>
    <p>We may update these terms. The date above shows the latest version, and an order follows the terms shown when you placed it. Indian law applies. All disputes are subject to Gautambuddh Nagar jurisdiction, without affecting your right to approach a consumer commission. All standard terms and conditions apply. E&amp;OE (errors and omissions excepted).</p>
    <p>Questions? Write to us at {CARE}. We would rather sort things out with you directly.</p>
  </PolicyPage>
)

export default Term
