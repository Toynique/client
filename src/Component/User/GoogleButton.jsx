import React, { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { Url } from '../../url/url'

// Public identifier of the website's Google sign-in client (not a secret).
const CLIENT_ID = '70783843583-ut4r22sfom6raaak6i629nh9f3l8n4fh.apps.googleusercontent.com'
const SCRIPT = 'https://accounts.google.com/gsi/client'

// Google draws the button itself (with its colour logo) and hands back a signed token,
// which our server verifies before signing the customer in.
export default function GoogleButton({ text, onSuccess }) {
  const slot = useRef(null)
  const done = useRef(onSuccess)
  done.current = onSuccess
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    const signIn = async ({ credential }) => {
      setMessage('')
      try {
        const response = await axios.post(`${Url}/user/google`, { credential })
        if (active) done.current(response)
      } catch (error) {
        if (active) setMessage(error?.response?.data?.message || 'Unable to sign in with Google. Please try again.')
      }
    }
    const draw = () => {
      if (!active || !slot.current || !window.google?.accounts?.id) return
      window.google.accounts.id.initialize({ client_id: CLIENT_ID, callback: signIn })
      window.google.accounts.id.renderButton(slot.current, { theme: 'outline', size: 'large', text, width: 280 })
    }
    const fail = () => { if (active) setMessage('Google sign-in could not load. Please use your email.') }
    let script = document.querySelector(`script[src="${SCRIPT}"]`)
    if (window.google?.accounts?.id) draw()
    else {
      if (!script) {
        script = document.createElement('script')
        script.src = SCRIPT
        script.async = true
        document.head.appendChild(script)
      }
      script.addEventListener('load', draw)
      script.addEventListener('error', fail)
    }
    return () => {
      active = false
      script?.removeEventListener('load', draw)
      script?.removeEventListener('error', fail)
    }
  }, [text])

  return (
    <div className="mb-2">
      <div ref={slot} className="d-flex justify-content-center" style={{ minHeight: 44 }} />
      {message && <p role="alert" className="tn-lux-google-note text-center">{message}</p>}
    </div>
  )
}
