import React, { useState } from 'react'
import { useDispatch } from 'react-redux'
import axios from 'axios'
import { Url } from '../../url/url'
import { adduser } from '../../redux/slice/user'

// The signed-in customer's name, which the header and this page greet them by.
export default function EditName({ user }) {
  const dispatch = useDispatch()
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (draft === null) return (
    <button type="button" className="tn-link tn-edit-name" onClick={() => { setDraft(user?.name || ''); setError('') }}>Edit name</button>
  )

  const save = async event => {
    event.preventDefault()
    const name = draft.trim().replace(/\s+/g, ' ')
    if (!name) return setError('Enter your name.')
    setBusy(true)
    setError('')
    try {
      await axios.post(`${Url}/user/update`, { name }, { headers: { Authorization: `Bearer ${localStorage.getItem('usertoken')}` } })
      const saved = { ...JSON.parse(localStorage.getItem('userdata') || '{}'), name }
      localStorage.setItem('userdata', JSON.stringify(saved))
      dispatch(adduser(saved))
      setDraft(null)
    } catch (problem) {
      setError(problem?.response?.data?.message || 'Could not save your name. Please try again.')
    } finally { setBusy(false) }
  }

  return (
    <form className="tn-name-form" onSubmit={save} noValidate>
      <label htmlFor="tn-name">Your name</label>
      <input id="tn-name" value={draft} maxLength={60} autoComplete="name" autoFocus onChange={event => setDraft(event.target.value)} />
      {error && <p role="alert">{error}</p>}
      <div className="tn-row">
        <button type="submit" className="tn-link" disabled={busy}>{busy ? 'Saving…' : 'Save name'}</button>
        <button type="button" className="tn-link" onClick={() => setDraft(null)}>Cancel</button>
      </div>
    </form>
  )
}
