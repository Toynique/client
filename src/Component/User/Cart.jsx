import { payOnline } from '../../utils/razorpay';
import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from "../Header/Navbar";
import Footer from "../Footer/Footer";
import { Url } from "../../url/url";
import { cartdata } from "../../redux/slice/cart";
import { productQuantityCart, removeCartProduct } from "../../Api/api";
import axios from "axios";
import { getCheckoutIdempotencyKey, clearCheckoutIdempotencyKey, associateCheckoutIdempotencyKey } from '../../utils/checkoutIdempotency';
import AddAddressModel from "../Parts/AddAddressModel";
import Bag from "../Cart/Bag";
import CheckoutPage from "../Cart/CheckoutPage";
import { cartTotals } from "../Cart/totals";
import { priceOf } from "../Storybook/useAddToCart";

export default function Cart() {

  const dispatch = useDispatch()
  const cartAllData = useSelector(store => store.cart.data)
  const productAllData = useSelector(store => store.product.data)
  const navigate = useNavigate();
  const auth = localStorage.getItem("usertoken");
  const userdata = localStorage.getItem("userdata")
  const [params, setParams] = useSearchParams()

  const [showAddressModel, setShowAddressModel] = useState(false);

  const handleCloseAddressModel = () => setShowAddressModel(false)
  const [editingAddress, setEditingAddress] = useState(null)


  const removeCart = async (cartId) => {
    try {
      if (!userdata || !auth) {
        navigate('/login?returnTo=%2Fcart', { replace: true })
        return
      }
      const userdataobj = JSON.parse(userdata)
      if (!userdataobj?._id) throw new Error('Customer session is incomplete')
      await removeCartProduct(cartId)
      dispatch(cartdata(userdataobj._id))
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Could not remove this item. Please try again.', {autoClose: 2000})
    }
  }

  const quantitychange = async (cartId, quantity) => {
    if (quantity < 1 || quantity > 50) return
    try {
      if (!userdata || !auth) {
        navigate('/login?returnTo=%2Fcart', { replace: true })
        return
      }
      const userdataobj = JSON.parse(userdata)
      if (!userdataobj?._id) throw new Error('Customer session is incomplete')
      await productQuantityCart(cartId, quantity)
      dispatch(cartdata(userdataobj._id))
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Could not update quantity. Please try again.', {autoClose: 2000})
    }
  }

  const safeCartData = Array.isArray(cartAllData) ? cartAllData : [];
  const safeProducts = Array.isArray(productAllData) ? productAllData : [];
  const lines = safeCartData.flatMap(item => {
    const product = safeProducts.find(p => p._id === item.productId)
    return product ? [{ id: item._id, product, quantity: Number(item.quantity) }] : []
  })
  const totals = cartTotals(lines)
  const checkoutProductList = lines.length ? {
    product: lines.map(({ product, quantity }) => ({ productName: product.productName, productId: product._id, productQuantity: quantity, price: priceOf(product) })),
    paymentStatus: "pending",
    totalproductPrice: totals.sale,
    totalDiscount: totals.mrp - totals.sale,
    userId: userdata ? JSON.parse(userdata)?._id : undefined,
    totalCheckOut: totals.total,
    offerDiscount: totals.offer,
    totalGst: 0,
    diliveryCharge: totals.delivery,
  } : null
  // The checkout step lives in the address bar, so the browser's Back button returns to the cart.
  const atCheckout = params.get('step') === 'checkout' && lines.length > 0
  const goTo = step => { setParams(step ? { step } : {}); window.scrollTo(0, 0) }

  const checkoutHandle = async (address, paymentType, couponCode, useCredits) => {
    if (!address || !paymentType) {
      return
    }
    if (checkoutProductList) {
      try { 
        const token = localStorage.getItem("usertoken")
        if (!token) {
          navigate('/login?returnTo=%2Fcart', { replace: true })
          return false
        }
        const checkoutPayload = { ...checkoutProductList, address, paymentType, source: 'cart', ...(couponCode && { couponCode }), ...(useCredits && { useCredits }) };
        const idempotencyKey = getCheckoutIdempotencyKey(checkoutPayload, 'cart');
        const res = await axios.post(`${Url}/api/order`, { ...checkoutPayload, currency: 'INR' }, {
          headers: { Authorization: `Bearer ${token}`, 'Idempotency-Key': idempotencyKey }
        });
        if ([200, 201].includes(res.status) && paymentType === 'cod' && res.data?.orderID) {
          clearCheckoutIdempotencyKey(idempotencyKey, 'cart');
          dispatch(cartdata(checkoutProductList.userId));
          navigate(`/order-confirmed/${res.data.orderID}`);
          return true;
        }
        const { orderID, status, razorpay } = res.data;
        if (paymentType !== 'prepaid' || !orderID) throw new Error('Unable to identify the payment order.');
        associateCheckoutIdempotencyKey(idempotencyKey, 'cart', orderID);
        let result = status === 'paid' ? 'paid' : 'pending';
        if (razorpay) {
          result = await payOnline(res.data, razorpay.amount / 100, payload =>
            axios.post(`${Url}/api/order/razorpay/verify/${orderID}`, payload, {
              headers: { Authorization: `Bearer ${token}` }, timeout: 35000
            }));
        }
        if (result === 'closed') {
          toast.info('Payment window closed. If debited, check order #' + orderID + ' before retrying.');
          return false;
        }
        if (result === 'paid') {
          clearCheckoutIdempotencyKey(idempotencyKey, 'cart');
          dispatch(cartdata(checkoutProductList.userId));
        } else {
          toast.info('Checking payment. Please do not place another order.');
        }
        navigate(`/order-confirmed/${orderID}`);
        return true;
      } catch (error) {
        if (error?.response?.data?.code === 'checkout_attempt_failed') {
          clearCheckoutIdempotencyKey(getCheckoutIdempotencyKey({ ...checkoutProductList, address, paymentType, couponCode, useCredits }, 'cart'), 'cart');
        }
        if (error?.response?.data?.code === 'coupon_invalid') {
          return { couponError: error.response.data.message };
        }
        toast.error(
          error?.response?.data?.message || error?.message || 'Unable to start checkout. Please try again.',
          { autoClose: 2500 }
        );
        return false;
      }
    }
  }

  useEffect(() => {
    if (!auth) {
      navigate("/login?returnTo=%2Fcart", { replace: true })
    }
  }, [auth, navigate]);


  return (
    <>
      <ToastContainer autoClose={2500} pauseOnHover={false} pauseOnFocusLoss={false} />
      <Navbar />
      {params.get('payment') && <p className="co-notice" role="status">{params.get('payment') === 'failed' ? 'That payment did not go through.' : 'Payment was not completed.'} If money left your account, check My orders before paying again.</p>}
      {atCheckout
        ? <CheckoutPage addressForm={editingAddress ? <AddAddressModel key={editingAddress._id} show editing={editingAddress} handleClose={() => setEditingAddress(null)} /> : showAddressModel ? <AddAddressModel show handleClose={handleCloseAddressModel} /> : null} lines={lines} totals={totals} onBack={() => goTo()} onAddAddress={() => setShowAddressModel(true)} onEditAddress={setEditingAddress} onPlace={checkoutHandle} />
        : <Bag lines={lines} totals={totals} onQuantity={quantitychange} onRemove={removeCart}>
            <button type="button" className="co-btn" onClick={() => goTo('checkout')}>Checkout</button>
            <p className="co-paynote">Pay online through Razorpay, or cash on delivery.</p>
          </Bag>}
      <Footer />
    </>
  );
}
