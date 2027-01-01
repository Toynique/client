import React, { useState } from 'react'
import { cleanName } from '../../utils/childName'
import './nameform.css'

export default function NameForm({ id, name, onName }) {
  const [text, setText] = useState('')
  const submit = event => {
    event.preventDefault()
    const clean = cleanName(text)
    if (!clean) return
    setText('')
    event.currentTarget.querySelector('input').blur() // closes the phone keyboard
    onName(clean)
  }
  return (
    <form className="sb-name" onSubmit={submit}>
      <label htmlFor={id}>{name ? `This book is about ${name}` : 'Make this book about your child'}</label>
      <span className="sb-name__row">
        <input id={id} value={text} onChange={event => setText(event.target.value)} placeholder={name ? 'Another name' : 'Child’s first name'} maxLength={12} autoComplete="off" />
        <button type="submit">{name ? 'Change' : 'Begin'}</button>
      </span>
      <small>
        The name stays on this device.
        {name && <button type="button" className="sb-name__clear" onClick={() => onName('')}>Remove name</button>}
      </small>
    </form>
  )
}
