import React, { useState } from 'react'
import axios from 'axios'
import PolicyPage, { CARE } from './PolicyPage'
import { Url } from '../../url/url'

const Complaint = () => {
  const [sent, setSent] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const send = async event => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { data } = await axios.post(`${Url}/api/complaint`, Object.fromEntries(new FormData(event.target)))
      setSent(data)
    } catch (failure) {
      setError(failure.response?.data?.message || 'We could not send this. Please email care@toyniquetoys.com.')
    }
    setBusy(false)
  }

  return (
    <PolicyPage path="/complaint" title="Make a complaint"
      intro="Tell us what went wrong. We give you a reference number and email you a copy of what you wrote.">
      {sent ? (
        <p role="status">Your reference is <strong>{sent.reference}</strong>. {sent.copySent
          ? 'We have emailed you a copy.'
          : <>We recorded it but could not email your copy. Please keep this reference and write to {CARE}.</>}</p>
      ) : (
        <form className="tn-complaint" onSubmit={send}>
          <label>Your name<input className="form-control" name="name" autoComplete="name" maxLength={60} required /></label>
          <label>Email<input className="form-control" name="email" type="email" autoComplete="email" maxLength={120} required /></label>
          <label>Order number (if you have one)<input className="form-control" name="orderId" maxLength={30} pattern="[A-Za-z0-9\-]*" /></label>
          <label>What happened<textarea className="form-control" name="message" rows={6} minLength={10} maxLength={1500} required /></label>
          {error && <p role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Sending' : 'Send complaint'}</button>
        </form>
      )}
    </PolicyPage>
  )
}

export default Complaint
