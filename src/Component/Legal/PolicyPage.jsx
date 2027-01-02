import React from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../Header/Navbar'
import Footer from '../Footer/Footer'
import './policy.css'

export const UPDATED = '2 January 2027'

export const CARE = <a href="mailto:care@toyniquetoys.com">care@toyniquetoys.com</a>

const PAGES = [
  ['/term', 'Terms of Service'],
  ['/refund-cancellation', 'Cancellation & Refund Policy'],
  ['/shipping-policy', 'Shipping'],
  ['/privacy-policy', 'Privacy'],
  ['/complaint', 'Complaints']
]

export default function PolicyPage({ path, title, intro, updated = UPDATED, children }) {
  return (
    <>
      <Navbar />
      <main className="tn-policy">
        <nav aria-label="Policies">
          {PAGES.map(([to, label]) => <Link key={to} to={to} aria-current={to === path ? 'page' : undefined}>{label}</Link>)}
        </nav>
        <article>
          <h1>{title}</h1>
          <p className="tn-policy-date">Last updated {updated}</p>
          <p className="tn-policy-intro">{intro}</p>
          {children}
          <h2>Who we are</h2>
          <address>
            Toynique<sup className="tn-tm">™</sup> is a brand of Rudved Enterprises (OPC) Private Limited<br />
            9112A, 9th Floor, Gaur City Mall, Greater Noida West,<br />
            Gautambuddh Nagar, Uttar Pradesh 201304, India<br />
            {CARE}
          </address>
          <h2>Grievance Officer</h2>
          <p>Write to the Grievance Officer at the address above or {CARE}. We acknowledge every complaint within 48 hours and aim to resolve it within one month of receiving it. You can also <Link to="/complaint">send a complaint here</Link> and get a copy by email.</p>
        </article>
      </main>
      <Footer />
    </>
  )
}
