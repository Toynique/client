import React from 'react'
import { Link } from 'react-router-dom'
import TrustBadges from '../Parts/TrustBadges'

// A sunny meadow: the last page of the storybook.
const Footer = () => (
  <footer className='tn-footer'>
    <svg className='tn-hills' viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 70C180 10 360 30 540 70S900 20 1140 55s240 20 300 5V120H0Z" fill="#C9DBA8" />
      <path d="M0 95C220 60 420 115 700 85s480-30 740 5V120H0Z" fill="#DCE8C2" />
    </svg>
    <div className='tn-foot-body'>
      <img src="/assets/img/logo-dark.png" alt="Toynique™" width={170} />
      <p className='tn-foot-line'>Soft friends with stories to tell.</p>
      <p className='tn-foot-contact'>
        <span>For bulk orders, email us at</span>
        <a href="mailto:care@toyniquetoys.com?subject=Bulk%20order%20enquiry">care@toyniquetoys.com</a>
      </p>
      <TrustBadges />
      {/* a link to the page you are already on changes nothing by itself, so go to its top */}
      <nav aria-label='Footer' onClick={event => { if (event.target.closest('a')) window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
        <Link to="/">Home</Link>
        <Link to="/products">Shop all toys</Link>
        <Link to="/our-story">Our Story</Link>
        <Link to="/blog">Story corner</Link>
        <Link to="/privacy-policy">Privacy Policy</Link>
        <Link to="/term">Terms of Service</Link>
        <Link to="/refund-cancellation">Cancellation &amp; Refund Policy</Link>
        <Link to="/shipping-policy">Shipping Policy</Link>
        <Link to="/complaint">Complaints</Link>
      </nav>
      <p className='tn-foot-note'>© Toynique<sup className="tn-tm">™</sup>. All rights reserved.</p>
    </div>
  </footer>
)

export default Footer
