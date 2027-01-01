import TaxNote from '../Parts/TaxNote'
import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { productQuantityCart, removeCartProduct } from '../../Api/api'
import { cartdata } from '../../redux/slice/cart'
import Photo from './Photo'
import { CART_EVENT, isSignedIn, priceOf, readGuestCart, rupees } from './useAddToCart'
import { shortName, themeFor } from './themes'
import './storybook.css'

// Every toy in whichever cart the shopper is using, in the order they were added.
function useCartLines(added) {
  const dispatch = useDispatch()
  const accountCart = useSelector(store => store.cart.data)
  const products = useSelector(store => store.product?.data)
  const [guest, setGuest] = useState([])
  const [busy, setBusy] = useState(false)
  const signedIn = isSignedIn()
  const [removed, setRemoved] = useState([])
  useEffect(() => { setRemoved([]) }, [added])

  useEffect(() => { if (added && !signedIn) setGuest(readGuestCart()) }, [added])

  const lines = !added ? [] : signedIn
    ? (Array.isArray(accountCart) ? accountCart : []).map(line => ({
      lineId: line._id,
      quantity: Number(line.quantity) || 1,
      product: line.productId === added._id ? added : (Array.isArray(products) ? products : []).find(item => item._id === line.productId)
    })).filter(line => line.product)
    : guest.map(item => ({ lineId: item._id, quantity: Number(item.quantity) || 1, product: item }))
  // the account cart can take a moment to come back after adding
  if (added && !lines.some(line => line.product._id === added._id)) lines.push({ lineId: null, quantity: 1, product: added })
  const shown = lines.filter(line => !removed.includes(line.product._id))

  const change = async (line, next) => {
    if (next < 1 || next > maxOf(line.product) || busy || !line.lineId) return
    if (!signedIn) {
      const items = readGuestCart().map(item => item._id === line.lineId ? { ...item, quantity: next } : item)
      localStorage.setItem('cartProducts', JSON.stringify(items))
      setGuest(items)
      window.dispatchEvent(new Event(CART_EVENT))
      return
    }
    setBusy(true)
    try {
      await productQuantityCart(line.lineId, next)
      await dispatch(cartdata(JSON.parse(localStorage.getItem('userdata'))._id))
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Could not update quantity. Please try again.', { autoClose: 2000 })
    } finally {
      setBusy(false)
    }
  }

  const remove = async line => {
    if (busy || !line.lineId) return
    if (!signedIn) {
      const items = readGuestCart().filter(item => item._id !== line.lineId)
      localStorage.setItem('cartProducts', JSON.stringify(items))
      setGuest(items)
      setRemoved(ids => [...ids, line.product._id])
      window.dispatchEvent(new Event(CART_EVENT))
      return
    }
    setBusy(true)
    try {
      if (!await removeCartProduct(line.lineId)) throw new Error('Not removed')
      setRemoved(ids => [...ids, line.product._id])
      await dispatch(cartdata(JSON.parse(localStorage.getItem('userdata'))._id))
    } catch {
      toast.error('Could not remove this toy. Please try again.', { autoClose: 2000 })
    } finally {
      setBusy(false)
    }
  }

  return { lines: shown, change, remove, busy }
}

const maxOf = product => Math.min(50, Number(product?.totalProduct) || 50)

export default function AddedPanel({ product, onClose }) {
  const closeButton = useRef(null)
  const { lines, change, remove, busy } = useCartLines(product)
  useEffect(() => {
    if (!product) return undefined
    closeButton.current?.focus()
    const onKey = event => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [product])

  useEffect(() => { document.querySelector('.sb-just')?.closest('.sb-ci')?.scrollIntoView({ block: 'nearest' }) }, [product, lines.length])

  if (!product) return null
  const count = lines.reduce((sum, line) => sum + line.quantity, 0)
  const subtotal = lines.reduce((sum, line) => sum + priceOf(line.product) * line.quantity, 0)
  return createPortal(
    <>
      <div className="sb-veil" onClick={onClose} />
      <aside className="sb-drawer" role="dialog" aria-label="Your cart">
        <h2 className="sb-drawer-title">Your cart</h2>
        <div className="sb-items">
          {lines.map(line => (
            <div className="sb-ci" key={line.product._id}>
              <span className="sb-ci-pic" style={{ background: themeFor(line.product).tint }}><Photo src={line.product.images?.[0]} width={256} /></span>
              <div>
                <strong>{line.product.productName}</strong>
                {line.product._id === product._id && <span className="sb-just">Just added</span>}
                <div>{rupees(priceOf(line.product))} each</div>
                <div className="sb-qty">
                  <button type="button" aria-label={`One less ${shortName(line.product)}`} disabled={!line.lineId || busy || line.quantity <= 1} onClick={() => change(line, line.quantity - 1)}>−</button>
                  <b aria-live="polite">{line.quantity}</b>
                  <button type="button" aria-label={`One more ${shortName(line.product)}`} disabled={!line.lineId || busy || line.quantity >= maxOf(line.product)} onClick={() => change(line, line.quantity + 1)}>+</button>
                  <button type="button" className="sb-bin" aria-label={`Remove ${shortName(line.product)}`} disabled={!line.lineId || busy} onClick={() => remove(line)}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" /></svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
          {!lines.length && <p>Your cart is empty.</p>}
        </div>
        <div className="sb-tot"><span>Subtotal ({count} {count === 1 ? 'toy' : 'toys'})</span><span>{rupees(subtotal)}<TaxNote /></span></div>
        {lines.length > 0 && <Link className="sb-tab sb-go" to={isSignedIn() ? '/cart' : '/my-cart'}>View cart and check out</Link>}
        <button type="button" className="sb-tab sb-more" ref={closeButton} onClick={onClose}>Keep looking</button>
      </aside>
    </>,
    document.body
  )
}
