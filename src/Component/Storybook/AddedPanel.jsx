import React, { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import Photo from './Photo'
import { isSignedIn, priceOf, rupees } from './useAddToCart'
import { shortName } from './themes'

export default function AddedPanel({ product, onClose }) {
  const closeButton = useRef(null)
  useEffect(() => {
    if (!product) return undefined
    closeButton.current?.focus()
    const onKey = event => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [product])

  if (!product) return null
  return (
    <>
      <div className="sb-veil" onClick={onClose} />
      <aside className="sb-drawer" role="dialog" aria-label="Added to your cart">
        <h2 className="sb-drawer-title">{shortName(product)} is in your cart</h2>
        <div className="sb-items">
          <div className="sb-ci">
            <Photo src={product.images?.[0]} width={256} />
            <div><strong>{product.productName}</strong><div>{rupees(priceOf(product))}</div></div>
          </div>
        </div>
        <Link className="sb-tab sb-go" to={isSignedIn() ? '/cart' : '/my-cart'}>View cart and check out</Link>
        <button type="button" className="sb-tab sb-more" ref={closeButton} onClick={onClose}>Keep looking</button>
      </aside>
    </>
  )
}
