import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import axios from 'axios'
import Navbar from '../Header/Navbar'
import Footer from '../Footer/Footer'
import AddAddressModel from '../Parts/AddAddressModel'
import CheckoutPage from '../Cart/CheckoutPage'
import { cartTotals } from '../Cart/totals'
import { priceOf } from '../Storybook/useAddToCart'
import UpdateUser from '../Utils/UpdateUser'
import { Url } from '../../url/url'
import { checkoutLogin } from '../../utils/checkoutSession'
import { payOnline } from '../../utils/razorpay'
import { getCheckoutIdempotencyKey, clearCheckoutIdempotencyKey, associateCheckoutIdempotencyKey } from '../../utils/checkoutIdempotency'

// "Buy now": the same checkout as the cart, for one toy.
export default function Quickbuy() {
  const { productId } = useParams()
  const navigate = useNavigate()
  const products = useSelector(store => store.product.data)
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(null)
  const signedIn = Boolean(localStorage.getItem('usertoken') && localStorage.getItem('userdata'))

  useEffect(() => {
    if (!signedIn) navigate(checkoutLogin(window.location.pathname), { replace: true })
  }, [signedIn, navigate])

  const product = (Array.isArray(products) ? products : []).find(item => item._id === productId)
  const lines = product ? [{ id: product._id, product, quantity }] : []
  const totals = cartTotals(lines)

  const place = async (address, paymentType, couponCode, useCredits) => {
    const token = localStorage.getItem('usertoken')
    const userId = JSON.parse(localStorage.getItem('userdata') || '{}')._id
    if (!token || !userId) {
      navigate(checkoutLogin(window.location.pathname), { replace: true })
      return false
    }
    const payload = {
      product: [{ productName: product.productName, productId: product._id, productQuantity: quantity, price: priceOf(product) }],
      totalproductPrice: totals.sale, totalDiscount: totals.mrp - totals.sale, offerDiscount: totals.offer,
      diliveryCharge: totals.delivery, currency: 'INR', paymentType, source: 'quick', userId,
      address: { ...address, userId }, ...(couponCode && { couponCode }), ...(useCredits && { useCredits })
    }
    const auth = { Authorization: `Bearer ${token}` }
    const key = getCheckoutIdempotencyKey(payload, 'quickbuy')
    try {
      const res = await axios.post(`${Url}/api/order`, payload, { headers: { ...auth, 'Idempotency-Key': key } })
      if ([200, 201].includes(res.status) && paymentType === 'cod' && res.data?.orderID) {
        clearCheckoutIdempotencyKey(key, 'quickbuy')
        UpdateUser()
        navigate(`/order-confirmed/${res.data.orderID}`)
        return true
      }
      const { orderID, status, razorpay } = res.data
      if (paymentType !== 'prepaid' || !orderID) throw new Error('Unable to identify the payment order.')
      associateCheckoutIdempotencyKey(key, 'quickbuy', orderID)
      let result = status === 'paid' ? 'paid' : 'pending'
      if (razorpay) {
        result = await payOnline(res.data, razorpay.amount / 100, body =>
          axios.post(`${Url}/api/order/razorpay/verify/${orderID}`, body, { headers: auth, timeout: 35000 }))
      }
      if (result === 'closed') {
        toast.info('Payment window closed. If debited, check order #' + orderID + ' before retrying.')
        return false
      }
      if (result === 'paid') clearCheckoutIdempotencyKey(key, 'quickbuy')
      else toast.info('Checking payment. Please do not place another order.')
      navigate(`/order-confirmed/${orderID}`)
      return true
    } catch (error) {
      if (error?.response?.data?.code === 'checkout_attempt_failed') clearCheckoutIdempotencyKey(key, 'quickbuy')
      if (error?.response?.data?.code === 'coupon_invalid') return { couponError: error.response.data.message }
      toast.error(error?.response?.data?.message || error?.message || 'Unable to start checkout. Please try again.')
      UpdateUser()
      return false
    }
  }

  if (!signedIn) return null
  return (
    <>
      <ToastContainer autoClose={2500} pauseOnHover={false} pauseOnFocusLoss={false} />
      <Navbar />
      {product
        ? <CheckoutPage addressForm={editing ? <AddAddressModel key={editing._id} show editing={editing} handleClose={() => setEditing(null)} /> : adding ? <AddAddressModel show handleClose={() => setAdding(false)} /> : null} lines={lines} totals={totals} backLabel="Back" onBack={() => navigate(-1)} onQuantity={setQuantity}
            onAddAddress={() => setAdding(true)} onEditAddress={setEditing} onPlace={place} />
        : <main className="co co-empty"><p role="status">{products?.length ? 'We could not find that toy.' : 'Fetching your toy…'}</p></main>}
      <Footer />
    </>
  )
}
