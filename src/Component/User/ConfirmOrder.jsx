import { orderNotice } from '../../utils/orderNotice';
import axios from 'axios';
import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Url } from '../../url/url';
import { useSelector } from 'react-redux';
import { clearCheckoutIdempotencyKeyForOrder } from '../../utils/checkoutIdempotency';
import Navbar from '../Header/Navbar';
import Footer from '../Footer/Footer';
import { Art, Steps } from '../Cart/Bag';
import { rupees } from '../Storybook/useAddToCart';

const money = value => Math.round(value * 100) / 100;

const ConfirmOrder = () => {
    const { orderId } = useParams() 
    const productAllData = useSelector(store => store.product.data)
    const [order, setOrder] = useState()
    const [refreshingPayment, setRefreshingPayment] = useState(false)
    const [paymentRefreshMessage, setPaymentRefreshMessage] = useState('')

    const [loadError, setLoadError] = useState('');
    const orderFunc = async () => {
        setLoadError('');
        try {
            if (orderId) {
                const token = localStorage.getItem("usertoken");
                if (!token) throw new Error("Please sign in to view this order.");
                const data = await axios.get(`${Url}/api/order/${orderId}`, { headers: { Authorization: `Bearer ${token}` } })
                if (data.data.paymentType === 'cod' || data.data.paymentStatus === 'success') {
                    clearCheckoutIdempotencyKeyForOrder(orderId);
                }
                setOrder(data.data);
            } else setLoadError('Order reference missing.');
        } catch (error) {
            setLoadError(!localStorage.getItem('usertoken') || error.response?.status === 401
                ? 'Please sign in to view this order.'
                : 'Unable to load your order. Please retry before placing another order.');
        }
    }
    const refreshPaymentStatus = async () => {
        if (!orderId || refreshingPayment) return;
        setRefreshingPayment(true);
        setPaymentRefreshMessage('');
        try {
            const token = localStorage.getItem("usertoken");
            if (!token) throw new Error("Please sign in to check this order.");
            const response = await axios.get(`${Url}/api/order/paymentStatus/${orderId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data?.status === 'paid') {
                setPaymentRefreshMessage('Refresh complete. If payment still shows as pending, please check again shortly.');
            } else {
                setPaymentRefreshMessage(response.data?.message || 'Payment is still awaiting confirmation. Please check again shortly.');
            }
        } catch (error) {
            setPaymentRefreshMessage(error?.response?.data?.message || error?.message || 'Unable to refresh payment status right now.');
        } finally {
            await orderFunc();
            setRefreshingPayment(false);
        }
    }

    useEffect(() => {
        orderFunc()
    }, [])
    const notice = orderNotice(order);
    const paymentPending = notice.refresh;
    const shell = body => <><Navbar />{body}<Footer /></>;
    if (loadError) return shell(
        <main className="co co-empty">
            <p role="alert">{loadError}</p>
            <button type="button" className="co-btn co-btn-inline" onClick={orderFunc}>Retry</button>
            <p><Link className="co-link" to="/profile">My orders</Link></p>
        </main>
    );
    if (!order) return shell(<main className="co co-empty"><p role="status">Loading order…</p></main>);

    const good = order.currentOrderStatus !== 'cancelled' && (order.paymentType === 'cod' || order.paymentStatus === 'success');
    const items = Array.isArray(order.product) ? order.product : [];
    const byCredits = Number(order.creditPaise || 0) / 100;
    const total = money(order.totalproductPrice - Number(order.offerDiscount || 0) - byCredits);
    const address = order.address || {};
    const payment = order.paymentType === 'cod' ? 'Cash on Delivery' : order.paymentStatus === 'success' ? (total ? 'Paid online' : 'Toynique Credits') : 'Online payment';

    return shell(
        <main className="co">
            {good && <Steps at={2} />}
            <header className="co-hero">
                <span className={`co-seal ${good ? '' : 'is-waiting'}`} aria-hidden="true">{good ? '✓' : '!'}</span>
                <h1>{notice.title}</h1>
                {!good && <p>{notice.message}</p>}
                <div className="co-herobuttons">
                    {paymentPending && (
                        <button type="button" className="co-btn co-btn-inline" onClick={refreshPaymentStatus} disabled={refreshingPayment}>
                            {refreshingPayment ? 'Checking payment…' : 'Refresh Payment Status'}
                        </button>
                    )}
                    <Link className={`co-btn co-btn-inline ${paymentPending ? 'co-btn-light' : ''}`} to="/profile">Track your order</Link>
                    <Link className="co-btn co-btn-inline co-btn-light" to="/products">Continue shopping</Link>
                </div>
                {paymentRefreshMessage && <p role="status">{paymentRefreshMessage}</p>}
            </header>

            <div className="co-receipt">
                <section className="co-panel" aria-labelledby="co-toys">
                    <h2 id="co-toys">Your toys</h2>
                    <p className="co-orderno">Order {orderId}</p>
                    <ul className="co-mini">
                        {items.map(item => {
                            const product = Array.isArray(productAllData) ? productAllData.find(data => data._id === item.productId) : null
                            return (
                                <li key={item.productId}>
                                    {product && <Art product={product} />}
                                    <span><b>{product?.productName || item.productName || 'Toy'}</b>Quantity {item.productQuantity}</span>
                                    <strong>{rupees(money(item.price * item.productQuantity))}</strong>
                                </li>
                            )
                        })}
                    </ul>
                    <dl className="co-totals">
                        {byCredits > 0 && <div><dt>Toynique Credits</dt><dd>−{rupees(byCredits)}</dd></div>}
                        <div><dt>Delivery</dt><dd>Free</dd></div>
                        <div className="co-grand"><dt>Total <small>including all taxes</small></dt><dd>{rupees(total)}</dd></div>
                    </dl>
                </section>

                <section className="co-panel" aria-labelledby="co-to">
                    <h2 id="co-to">Delivering to</h2>
                    <p className="co-to"><b>{address.receiver}</b>
                        {[address.address, address.city, address.state, address.pincode].filter(Boolean).join(', ')}<br />
                        {address.country?.code} {address.primaryNumber}</p>
                    <h2>Payment</h2>
                    <p className="co-to">{payment}</p>
                </section>
            </div>
        </main>
    )
}

export default ConfirmOrder
