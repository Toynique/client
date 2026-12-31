import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { productQuantityCart } from '../../Api/api'
import { cartdata } from '../../redux/slice/cart'
import Photo from './Photo'
import { CART_EVENT, isSignedIn, priceOf, readGuestCart, rupees } from './useAddToCart'
import { shortName } from './themes'
import './storybook.css'

// Quantity of one toy, read from and written to whichever cart the shopper is using.
function useQuantity(product) {
  const dispatch = useDispatch()
  const accountCart = useSelector(store => store.cart.data)
  const [guest, setGuest] = useState(1)
  const [busy, setBusy] = useState(false)
  const signedIn = isSignedIn()
  const line = signedIn && Array.isArray(accountCart) ? accountCart.find(item => item.productId === product?._id) : null

  useEffect(() => {
    if (product && !signedIn) setGuest(Number(readGuestCart().find(item => item._id === product._id)?.quantity) || 1)
  }, [product])

  const quantity = signedIn ? Number(line?.quantity) || 1 : guest
  const max = Math.min(50, Number(product?.totalProduct) || 50)

  const change = async next => {
    if (next < 1 || next > max || busy) return
    if (!signedIn) {
      localStorage.setItem('cartProducts', JSON.stringify(readGuestCart().map(item => item._id === product._id ? { ...item, quantity: next } : item)))
      setGuest(next)
      window.dispatchEvent(new Event(CART_EVENT))
      return
    }
    if (!line) return
    setBusy(true)
    try {
      await productQuantityCart(line._id, next)
      await dispatch(cartdata(JSON.parse(localStorage.getItem('userdata'))._id))
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Could not update quantity. Please try again.', { autoClose: 2000 })
    } finally {
      setBusy(false)
    }
  }

  return { quantity, change, max, ready: !signedIn || Boolean(line), busy }
}

export default function AddedPanel({ product, onClose }) {
  const closeButton = useRef(null)
  const { quantity, change, max, ready, busy } = useQuantity(product)
  useEffect(() => {
    if (!product) return undefined
    closeButton.current?.focus()
    const onKey = event => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [product])

  if (!product) return null
  return createPortal(
    <>
      <div className="sb-veil" onClick={onClose} />
      <aside className="sb-drawer" role="dialog" aria-label="Added to your cart">
        <h2 className="sb-drawer-title">{shortName(product)} is in your cart</h2>
        <div className="sb-items">
          <div className="sb-ci">
            <Photo src={product.images?.[0]} width={256} />
            <div>
              <strong>{product.productName}</strong>
              <div>{rupees(priceOf(product))} each</div>
              <div className="sb-qty">
                <button type="button" aria-label="One less" disabled={!ready || busy || quantity <= 1} onClick={() => change(quantity - 1)}>−</button>
                <b aria-live="polite" aria-label="Quantity">{quantity}</b>
                <button type="button" aria-label="One more" disabled={!ready || busy || quantity >= max} onClick={() => change(quantity + 1)}>+</button>
              </div>
            </div>
          </div>
        </div>
        <div className="sb-tot"><span>Subtotal</span><span>{rupees(priceOf(product) * quantity)}</span></div>
        <Link className="sb-tab sb-go" to={isSignedIn() ? '/cart' : '/my-cart'}>View cart and check out</Link>
        <button type="button" className="sb-tab sb-more" ref={closeButton} onClick={onClose}>Keep looking</button>
      </aside>
    </>,
    document.body
  )
}
