import React from 'react'

export default function Heart({ saved, name, onClick, disabled, className = '' }) {
  return (
    <button type="button" className={`sb-heart ${className}`} aria-pressed={saved} aria-label={`${saved ? 'Remove' : 'Save'} ${name} ${saved ? 'from' : 'to'} wishlist`} onClick={onClick} disabled={disabled}>
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill={saved ? '#E54865' : 'none'} stroke={saved ? '#E54865' : 'currentColor'} strokeWidth="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" /></svg>
    </button>
  )
}
