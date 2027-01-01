import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Footer from '../Footer/Footer'
import Navbar from '../Header/Navbar'

export default function NotFound() {
  useEffect(() => { document.title = 'Page not found | Toynique™' }, [])
  return (
    <>
      <Navbar />
      <main className="tn-page tn-lost">
        <h1>This page has wandered off</h1>
        <p className="tn-lead">The link may be old or mistyped. Our soft friends are still right where you left them.</p>
        <div className="tn-lost-actions">
          <Link className="btn btn-primary" to="/products">Shop all toys</Link>
          <Link to="/">Go to the home page</Link>
        </div>
      </main>
      <Footer />
    </>
  )
}
