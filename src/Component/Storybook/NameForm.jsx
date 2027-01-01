import React, { useRef, useState } from 'react'
import { cleanName } from '../../utils/childName'
import './nameform.css'

export default function NameForm({ id, name, onName }) {
  const [text, setText] = useState('')
  const field = useRef(null)
  // Not a <form>: some preview windows block form submission, and then the button would do nothing.
  const submit = () => {
    const clean = cleanName(text)
    if (!clean) return
    setText('')
    field.current.blur() // closes the phone keyboard
    onName(clean)
  }
  return (
    <div className="sb-name">
      <label htmlFor={id}>{name ? `This book is about ${name}` : 'Make this book about your child'}</label>
      <span className="sb-name__row">
        <input id={id} ref={field} value={text} onChange={event => setText(event.target.value)}
          onKeyDown={event => { event.stopPropagation(); if (event.key === 'Enter' && !event.nativeEvent.isComposing) submit() }} enterKeyHint="go" placeholder={name ? 'Another name' : 'Child’s first name'} maxLength={12} autoComplete="off" />
        <button type="button" onClick={submit}>{name ? 'Change' : 'Begin'}</button>
      </span>
      <small>
        The name stays on this device.
        {name && <button type="button" className="sb-name__clear" onClick={() => onName('')}>Remove name</button>}
      </small>
    </div>
  )
}
