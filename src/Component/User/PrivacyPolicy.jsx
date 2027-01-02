import React from 'react'
import PolicyPage, { CARE } from '../Legal/PolicyPage'

const PrivacyPolicy = () => (
  <PolicyPage path="/privacy-policy" title="Privacy Policy" updated="2 January 2027"
    intro="You trust us with your details when you shop for someone little. This page explains what we collect, why, and the choices you have.">
    <h2>What we collect</h2>
    <ul>
      <li><strong>Your details:</strong> name, email, mobile number and delivery address.</li>
      <li><strong>Your account:</strong> your password, which we store in scrambled (hashed) form. If you use Google sign-in, Google shares basic profile details with us, such as your name and email address. We never receive your Google password.</li>
      <li><strong>Your orders:</strong> what you bought, the amount, the payment method, and payment and delivery status.</li>
      <li><strong>What you send us:</strong> reviews, ratings and messages.</li>
      <li><strong>Technical details:</strong> your IP address and basic browser information, used to run and protect the website.</li>
    </ul>
    <p>Payments are handled by Razorpay. We do not receive or store your card number, CVV, UPI PIN or banking password. For a cash-on-delivery refund we ask for bank account details and use them only for that refund.</p>
    <h2>Why we use it</h2>
    <ul>
      <li>To take, deliver and support your order, and handle returns and refunds.</li>
      <li>To sign you in, send one-time codes and send messages about your order.</li>
      <li>To email you one reminder if you leave toys in your cart or a payment does not go through. Every reminder has a link to stop them.</li>
      <li>To prevent fraud and misuse, and to keep the website secure.</li>
      <li>To understand how the website is used and improve it.</li>
      <li>To tell you about our offers. You can opt out at any time by emailing {CARE}.</li>
      <li>To meet legal, tax and accounting duties.</li>
    </ul>
    <h2>Who we share it with</h2>
    <p>We do not sell or rent your personal information. We share only what is needed with:</p>
    <ul>
      <li>Razorpay, for payments.</li>
      <li>Courier and delivery partners.</li>
      <li>Companies that host our website, database and pictures (including Vercel, Amazon Web Services and MongoDB).</li>
      <li>Our email provider, and Twilio if a sign-in code has to be sent by WhatsApp because email is unavailable.</li>
      <li>Google, if you choose Google sign-in.</li>
      <li>Government or law-enforcement bodies when the law requires it, or a successor if the business is transferred.</li>
    </ul>
    <p>Some of these companies may process information outside India.</p>
    <h2>Cookies and browser storage</h2>
    <p>Your browser’s storage keeps your cart, saved toys, sign-in and preferences such as music and snow. We use Vercel Web Analytics to count visits and see which pages are popular. Services such as Google sign-in, Razorpay and the providers of our fonts and page files may receive technical details, and may set their own cookies. Looking up a PIN code sends that PIN code to a postal lookup service. While you type a delivery address, the text may be sent to Google to suggest matching addresses.</p>
    <p>To count visitors, your browser keeps a random number and sends it to us while the website is open. When something on the website fails, we record the error, the page and the type of device and browser, so that we can fix it. These two records are designed not to include your name, phone number, address or anything you type, and are deleted after 90 days.</p>
    <h2>Keeping it safe and how long we keep it</h2>
    <p>We use an encrypted (HTTPS) connection and limit who can access customer information, though no system can be guaranteed completely secure. We keep information only as long as we need it for your account, your orders and our legal duties.</p>
    <h2>Your choices</h2>
    <p>Email {CARE} to see, correct or delete your information, or to close your account. We may need to keep some order records where the law requires it.</p>
    <h2>Children</h2>
    <p>Anyone aged 12 or above can order. If you are under 18, please order only with your parent’s or guardian’s permission and involvement. We do not knowingly collect information from children under 12. A parent or guardian can ask us to see or delete a child’s details at any time.</p>
    <h2>Changes</h2>
    <p>If we change this policy, we will post the new version here with its date.</p>
  </PolicyPage>
)

export default PrivacyPolicy
