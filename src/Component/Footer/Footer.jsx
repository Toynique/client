import React from 'react'
import { Link } from 'react-router-dom'

const Footer = () => (
  <footer className='tn-footer'>
    <img src="/assets/img/logo-white.png" alt="Toynique" width={180} />
    <p className='tn-foot-contact'>
      <a href="mailto:happiness@toyniquetoys.com"><i className="fa-solid fa-envelope" aria-hidden="true"></i> happiness@toyniquetoys.com</a>
      <a href="tel:+917011397408"><i className="fa-solid fa-phone" aria-hidden="true"></i> +91 70113 97408</a>
    </p>
    <nav aria-label='Footer'>
      <Link to="/">Home</Link>
      <Link to="/products">Shop all toys</Link>
      <Link to="/blog">Blog</Link>
      <Link to="/privacy-policy">Privacy Policy</Link>
      <Link to="/term">Terms of Service</Link>
      <Link to="/refund-cancellation">Cancellation &amp; Refund Policy</Link>
      <Link to="/shipping-policy">Shipping Policy</Link>
    </nav>
    <p className='tn-foot-note'>© Toynique. All rights reserved.</p>
  </footer>
)

export default Footer
