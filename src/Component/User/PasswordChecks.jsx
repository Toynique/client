import React from 'react'
import { passwordChecks } from '../../utils/customerPassword'
import './passwordChecks.css'

// Each rule gets a green tick as soon as what has been typed meets it.
export default function PasswordChecks({ password = '', confirm, id }) {
  const rules = passwordChecks(password)
  if (confirm !== undefined) rules.push({ label: 'Both passwords match', met: confirm.length > 0 && password === confirm })
  return (
    <ul id={id} className="tn-checks">
      {rules.map(({ label, met }) => (
        <li key={label} className={met ? 'is-met' : ''}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" /><path d="m7 12.5 3.200 3.200L17 9" /></svg>
          <span>{label}<span className="tn-checks__state">{met ? ', done' : ', not yet'}</span></span>
        </li>
      ))}
    </ul>
  )
}
