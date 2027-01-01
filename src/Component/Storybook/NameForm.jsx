import React, { useRef, useState } from 'react'
import { cleanName } from '../../utils/childName'
import './nameform.css'

export default function NameForm({ id, name, onName }) {
  const [text, setText] = useState('')
  const field = useRef(null)
  const [editing, setEditing] = useState(false)
  // Not a <form>: some preview windows block form submission, and then the button would do nothing.
  const submit = () => {
    const clean = cleanName(text)
    if (!clean) return
    setText('')
    setEditing(false)
    field.current.blur() // closes the phone keyboard
    onName(clean)
  }
  // Once the book has a name, show the name itself; the field comes back only to change it.
  if (name && !editing) {
    return (
      <div className="sb-name sb-name--done">
        <span>This book is about</span>
        <strong>{name}</strong>
        <small>
          <button type="button" onClick={() => setEditing(true)}>Change name</button>
          <button type="button" onClick={() => onName('')}>Remove</button>
        </small>
      </div>
    )
  }
  return (
    <div className="sb-name">
      <label htmlFor={id}>{name ? 'Change the name' : 'Add your child’s name to the book'}</label>
      <span className="sb-name__row">
        <input id={id} ref={field} value={text} onChange={event => setText(event.target.value)}
          onKeyDown={event => { event.stopPropagation(); if (event.key === 'Enter' && !event.nativeEvent.isComposing) submit() }} enterKeyHint="go" placeholder="First name" maxLength={12} autoComplete="off" autoCorrect="off" autoCapitalize="words" spellCheck={false} />
        <button type="button" onClick={submit}>{name ? 'Save' : 'Add'}</button>
      </span>
      <small>
        The name stays on this device.
        {name && <button type="button" onClick={() => setEditing(false)}>Cancel</button>}
      </small>
    </div>
  )
}
