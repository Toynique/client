import React, { useRef, useState } from 'react'
import { cleanName } from '../../utils/childName'
import './nameform.css'

// The bookplate on the cover: "This book belongs to ___". One button names the book and opens it.
export default function NameForm({ id, name, onName, onOpen }) {
  const [text, setText] = useState('')
  const [editing, setEditing] = useState(false)
  const field = useRef(null)
  const writing = !name || editing
  // Not a <form>: some preview windows block form submission, and then the button would do nothing.
  const open = () => {
    const clean = writing ? cleanName(text) : ''
    setText('')
    setEditing(false)
    if (field.current) field.current.blur() // closes the phone keyboard
    if (clean) onName(clean)
    else onOpen()
  }
  return (
    <div className="sb-plate">
      <label htmlFor={id}>This book belongs to</label>
      {writing
        ? <input id={id} ref={field} value={text} onChange={event => setText(event.target.value)}
            onKeyDown={event => { event.stopPropagation(); if (event.key === 'Enter' && !event.nativeEvent.isComposing) open() }} enterKeyHint="go" placeholder="your child’s name" maxLength={12} autoComplete="off" />
        : <strong>{name}</strong>}
      <button type="button" className="sb-plate__open" onClick={open}>Open the book</button>
      <small>
        {name
          ? <>
              <button type="button" onClick={() => setEditing(!editing)}>{editing ? 'Keep ' + name : 'Change name'}</button>
              <button type="button" onClick={() => { setEditing(false); onName('') }}>Remove</button>
            </>
          : 'The name stays on this device.'}
      </small>
    </div>
  )
}
