import React, { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from "../Header/Navbar";
import Footer from "../Footer/Footer";
import { CART_EVENT, isSignedIn, readGuestCart } from "../Storybook/useAddToCart";
import Bag from "../Cart/Bag";
import { cartTotals } from "../Cart/totals";

export default function CartWithoutAuth() {

  const productAllData = useSelector(store => store.product.data)

  const [cartAllData, setCartAllData] = useState([])
  const findCartData = async () => {
    const products = localStorage.getItem('cartProducts')
    if (products) {
      const productsArr = await JSON.parse(products)
      // Saved carts hold old product details; show today's catalogue prices.
      setCartAllData(productsArr.map(item => {
        const current = productAllData?.find(data => data._id === item._id)
        return current ? { ...current, quantity: item.quantity || 1 } : item
      }))
    }
  }

  const quantitychange = (id, quantity) => { 
    const updatedProducts = cartAllData.map(product => 
      product._id === id ? quantity < 1 ? product : { ...product, quantity } : product
    ); 
    localStorage.setItem('cartProducts', JSON.stringify(updatedProducts)); 
    window.dispatchEvent(new Event(CART_EVENT))
    findCartData()
  };

  const removeProduct = (id) => {
    const updatedProducts = cartAllData.filter(product => product._id !== id); 
    localStorage.setItem('cartProducts', JSON.stringify(updatedProducts));
    window.dispatchEvent(new Event(CART_EVENT))
    findCartData()
  };

  useEffect(() => {
    findCartData()

  }, [productAllData])




  const lines = cartAllData.map(product => ({ id: product._id, product, quantity: Number(product.quantity) || 1 }))

  // A signed-in customer's cart is kept with the account, not in this browser.
  if (isSignedIn() && readGuestCart().length === 0) return <Navigate to="/cart" replace />

  return (
    <>
      <ToastContainer autoClose={2500} pauseOnHover={false} pauseOnFocusLoss={false} />
      <Navbar />
      <Bag lines={lines} totals={cartTotals(lines)} onQuantity={quantitychange} onRemove={removeProduct}>
        <Link className="co-btn" to="/checkout">Checkout</Link>
        <p className="co-paynote">Pay online through Razorpay, or cash on delivery.</p>
      </Bag>
      <Footer />
    </>
  );
}
