import TaxNote from '../Parts/TaxNote'
import { payOnline } from '../../utils/razorpay'
import { CreditsPanel, PendingRefund, RefundChoice, choiceReady, emptyChoice } from '../Credits/Credits'
import { passwordError } from '../../utils/customerPassword';
import PasswordChecks from './PasswordChecks';
import { cancelOrderNotice } from '../../utils/cancelOrderNotice';
import { canShowCancel, cancelWindowClosed } from '../../utils/cancelWindow';
import React, { useEffect, useState } from "react";
import "../../Css/Profile.css";
import Navbar from "../Header/Navbar";
import Footer from "../Footer/Footer";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { cartdata } from "../../redux/slice/cart";
import { wishlistdata } from "../../redux/slice/wishlist";
import { adduser, removeuser } from "../../redux/slice/user";
import axios from "axios";
import { Url } from "../../url/url";
import { ToastContainer, toast } from 'react-toastify';
import { addressdata } from "/src/redux/slice/address";
import AddAddressModel from "../Parts/AddAddressModel";
import { CSSTransition } from "react-transition-group";
import { Button, Modal } from "react-bootstrap";
import Swal from "sweetalert2";
import UpdateUser from "../Utils/UpdateUser";
import EditName from "./EditName";
import ReviewModal from './ReviewModal';
import OrderTimeline from "./OrderTimeline";
import { statusLabel, unpaid } from '../../utils/orderTimeline';
import { rupees } from "../Storybook/useAddToCart";
import ClipLoader from "react-spinners/ClipLoader";
import Photo from '../Storybook/Photo'
import { notice } from '../../utils/notice'

const Profile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const auth = localStorage.getItem("usertoken");
  const userdata = localStorage.getItem("userdata");

  const addressList = useSelector(store => store.address.data)



  const user = useSelector(store => store.user[0])
  const productAllData = useSelector(store => store.product.data)
  const [orderList, setOrderList] = useState([]);
  const [userId, setUserId] = useState();
  const [showAddressModel, setShowAddressModel] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [createPasswordModel, setCreatePasswordModel] = useState(false)
  const [resetPasswordModel, setResetPasswordModel] = useState(false)
  const [passwordFormValue, setPasswordFormValue] = useState()
  const [passwordErr, setPasswordErr] = useState("")
  const [loading, setLoading] = useState(false)
  const [cancelLoading, setCancelLoading] = useState(false)


  const [reviewItems, setReviewItems] = useState(null)
  const [reasonCancel, setReasonCancel] = useState("")
  const [cancelOrderModal, setCancelOrderModal] = useState(false)
  const [cancelOrderId, setCancelOrderId] = useState('')
  const [noCancellError, setNoCancellError] = useState('')
  const [refundChoice, setRefundChoice] = useState(emptyChoice)
  const [creditsVersion, setCreditsVersion] = useState(0)
  // Money actually paid online for the order being cancelled; credits used go back by themselves.
  const cancelling = orderList.find(order => order._id === cancelOrderId)
  const cancelCash = cancelling?.paymentType === 'prepaid' && cancelling?.paymentStatus === 'success'
    ? Math.round((cancelling.totalproductPrice - (cancelling.offerDiscount || 0) + (cancelling.diliveryCharge || 0)) * 100 - (cancelling.creditPaise || 0)) / 100 : 0

  const downloadInvoice = (orderId) => downloadPdf(`/api/invoice/my/${orderId}`, `Toynique invoice ${orderId}.pdf`, 'invoice')
  const downloadPdf = async (path, filename, what) => {
    setLoading(true)
    try {
      const response = await fetch(`${Url}${path}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('usertoken') || ''}` }
      });
      if (!response.ok) {
        const reason = await response.json().catch(() => ({}));
        throw new Error(reason.message || `Unable to download the ${what} right now.`);
      }
      const url = window.URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      // Give Safari time to start the download before the link is revoked.
      setTimeout(() => window.URL.revokeObjectURL(url), 30000);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false)
    }
  };

  //   const downloadInvoiceWait = async (orderId) => {
  //     setLoading(true);
  //     try {
  //         const response = await fetch(`${Url}/api/invoice/${orderId}`, {
  //             method: 'GET', // Changed from 'GET' to 'POST'
  //             headers: {
  //                 'Content-Type': 'application/json',
  //             },  // If you need to send additional data, include it here
  //             cache: 'no-store', // Prevents the browser from caching the request
  //         });

  //         setLoading(false);

  //         if (!response.ok) {
  //             throw new Error(`Failed to download invoice: ${response.statusText}`);
  //         }

  //         const blob = await response.blob();
  //         const url = window.URL.createObjectURL(blob);
  //         const link = document.createElement('a');
  //         link.href = url;
  //         link.setAttribute('download', `invoice-${orderId}.pdf`); // Dynamic filename
  //         document.body.appendChild(link);
  //         link.click();

  //         // Cleanup: remove the link and revoke the Blob URL
  //         link.remove();
  //         window.URL.revokeObjectURL(url);
  //     } catch (error) {
  //         setLoading(false);
  //         console.error('Error during invoice download:', error);
  //         // Optionally, display an error message to the user
  //     }
  // };


  const openCancelModule = (orderId) => {
    setNoCancellError('')
    setCancelOrderId(orderId)
    setRefundChoice(emptyChoice)
    setCancelOrderModal(true)
  }




  const passwordHandle = (e) => {
    setPasswordErr('')
    const name = e.target.name;
    const value = e.target.value;
    setPasswordFormValue({ ...passwordFormValue, [name]: value });
  }


  const handleShowAddressModel = () => {
    setShowAddressModel(true)
  };

  const handleCloseAddressModel = () => setShowAddressModel(false)

  useEffect(() => {
    if (!auth) {
      navigate("/login");
    }
  });

  const orderListFunc = async () => {
    if (userdata) {
      const userId = await JSON.parse(userdata)._id;
      setUserId(userId);
      const { data } = await axios.get(`${Url}/api/order/user?userId=${userId}`);

      if (data) {
        setOrderList(data);
      }
    }
  };


  const addressListFunc = async () => {
    const userId = await JSON.parse(userdata)._id;
    if (userId) {
      const { data } = await axios.get(
        `${Url}/api/address/user?userId=${userId}`
      );
    }
  };
  const chooseAddress = async (addressId) => {
    try {
      const { data } = await axios.post(`${Url}/user/updateAddress`, { userId: user._id, addressId }, { headers: { Authorization: `Bearer ${localStorage.getItem('usertoken') || ''}` } })
      if (!data?._id) throw new Error('Address change not confirmed.')
      localStorage.setItem('userdata', JSON.stringify(data))
      dispatch(adduser(data))
      notice('Delivery address changed', 'Your next order goes there.')
    } catch (error) {
      notice('Could not change the address', 'Please try again.', { kind: 'bad', time: 4000 })
    }
  }

  const removeAddressFunc = async (addressId) => {

    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes"
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          // await axios.delete(`${Url}/api/address/${addressId}`)
          await axios.delete(`${Url}/api/address/${addressId}/${userId}`)
          UpdateUser()
          dispatch(addressdata(userId))

        } catch (error) {
          console.log(error);
        }
      }
    });
  }
  const createPasswordFunc = async (e) => {
    e.preventDefault();
    setPasswordErr("")
    try {
      const issue = passwordError(passwordFormValue?.password);
      if (issue) return setPasswordErr(issue);
      if (!(passwordFormValue.password === passwordFormValue.confirmPassword)) {
        setPasswordErr('Your Password and Confirm Password are not matched')
        return
      }
      const response = await axios.put(`${Url}/user/createPassword/${user._id}`, passwordFormValue, { headers: { Authorization: `Bearer ${localStorage.getItem('usertoken') || ''}` } })
      setCreatePasswordModel(false)
      if (response.status === 200) {
        localStorage.removeItem('usertoken');
        localStorage.removeItem('userdata');
        dispatch(removeuser());
        navigate('/login');
      }
    } catch (error) {
      console.log(error);

    }
  }
  const resetPasswordFunc = async (e) => {
    e.preventDefault();
    setPasswordErr('')
    try {
      const issue = passwordError(passwordFormValue?.password);
      if (issue) return setPasswordErr(issue);
      if (!(passwordFormValue.password === passwordFormValue.confirmPassword)) {
        setPasswordErr('Your Password and Confirm Password are not matched')
        return
      }
      const response = await axios.put(`${Url}/user/resetPassword/${user._id}`, passwordFormValue, { headers: { Authorization: `Bearer ${localStorage.getItem('usertoken') || ''}` } })
      setResetPasswordModel(false)
      if (response.status === 200) {
        toast.success("Password changed successfully. Please sign in again.", { autoClose: 1500, });
        localStorage.removeItem('usertoken');
        localStorage.removeItem('userdata');
        dispatch(removeuser());
        navigate('/login');
        setResetPasswordModel(false)
      }

    } catch (error) {
      if (error?.response?.status === 401) {
        setPasswordErr("Your Old Password is incorrect")
        toast.warn("Your Old Password is incorrect", { autoClose: 1500, });
        return
      }
      toast.error("Something went wrong", { autoClose: 1500, });
    }
  }

  const formatDate = (isoDate) => {
    const dateObj = new Date(isoDate);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return dateObj.toLocaleDateString(undefined, options);
  };

  const cartDispatch = () => {
    const userData = localStorage.getItem('userdata')
    if (userData) {
      const userJson = JSON.parse(userData)
      const userId = userJson._id
      dispatch(addressdata(userId))
    }
  }

  const cancelOrder = async (e) => {
    e.preventDefault()
    if (cancelCash > 0 && !choiceReady(refundChoice)) return
    setCancelLoading(true)
    try {
      const response = await axios.put(`${Url}/api/order/cancel`, { orderId: cancelOrderId, status: 'cancelled', reason: reasonCancel, ...(cancelCash > 0 && { refundTo: refundChoice.choice }) })
      setCreditsVersion(version => version + 1)

      Swal.fire({
        position: 'top-end',
        icon: 'success',
        title: 'Order has been cancelled',
        text: response.data?.refund === 'started' ? 'Your refund to your original payment method has been started. It usually arrives within 5-7 business days.'
          : response.data?.refund === 'manual' ? 'We will refund your original payment method within 5-7 business days.'
          : cancelCash > 0 && refundChoice.choice === 'credits' ? 'Your refund has been added to your Toynique Credits.' : undefined,
        showConfirmButton: Boolean(response.data?.refund),
        timer: response.data?.refund ? undefined : 1500
      })
      orderListFunc();
      setCancelOrderModal(false)

    } catch (error) {
      console.log("cancel response error", error);
      const notice = cancelOrderNotice(error)
      if (notice) {
        setCancelOrderModal(false)
        Swal.fire({ icon: 'info', title: notice })
        orderListFunc();
        return
      }
      if (error?.response?.status === 401) {
        Swal.fire({
          position: 'top-end',
          icon: 'warning',
          title: "You can't cancel now because your order has been dispatched",
          showConfirmButton: false,
          // timer: 1500
        })
        setNoCancellError("You can't cancel this oreder now because it's already dispatched.")
        orderListFunc();
        return
      } 
      Swal.fire({
        position: 'top-end',
        icon: 'error',
        title: "Something Went Wrong",
        showConfirmButton: false,
        timer: 1500
      })
      orderListFunc();
    }
    finally{
      setCancelLoading(false)
    }
  }
  const [paying, setPaying] = useState(null)
  // Mirrors the server: dispatched cash on delivery orders only, ₹25 off. The server decides.
  const dueOnline = order => order.paymentType === 'cod' && order.currentOrderStatus === 'dispatched' && !order.returned?.at && !order.paymentReviewId
    ? Math.max(0, Math.round((order.totalproductPrice - (order.offerDiscount || 0) + (order.diliveryCharge || 0)) * 100 - (order.creditPaise || 0)) - 2500) / 100 : 0
  const payNow = async (order) => {
    setPaying(order._id)
    const auth = { headers: { Authorization: `Bearer ${localStorage.getItem('usertoken') || ''}` } }
    try {
      const { data } = await axios.post(`${Url}/api/order/paynow/${order._id}`, {}, auth)
      const result = await payOnline(data, dueOnline(order), response => axios.post(`${Url}/api/order/paynow/verify/${order._id}`, response, auth))
      if (result === 'paid') Swal.fire({ icon: 'success', title: 'Payment received', text: 'Nothing to pay at the door.' })
      else if (result === 'pending') Swal.fire({ icon: 'info', title: 'We are checking your payment', text: 'Please do not pay again. This page updates once it is confirmed.' })
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Payment not started', text: error.response?.data?.message || error.message })
    }
    setPaying(null)
    orderListFunc()
  }
  const updateUserFunc = () => {
    const userData = localStorage.getItem('userdata')
    if (userData) {
      const userJson = JSON.parse(userData)
      dispatch(adduser(userJson))
    }
  }

  useEffect(() => {
    cartDispatch()
    orderListFunc();
    addressListFunc();
    UpdateUser()
    updateUserFunc()
  }, []);

  useEffect(() => {
    updateUserFunc()
  }, [addressList])




  return (
    <>
      <Navbar />
      <ToastContainer autoClose={2500} pauseOnHover={false} pauseOnFocusLoss={false} />
      <main className="tn-account">
        <header className="tn-account-head">
          <h1>Hello, {user?.name ? user.name.trim().split(/\s+/)[0] : 'there'}</h1>
          <p>Your orders, addresses and password, all in one place.</p>
        </header>
        {editingAddress ? <AddAddressModel key={editingAddress._id} show editing={editingAddress} handleClose={() => setEditingAddress(null)} /> : showAddressModel ? <AddAddressModel show handleClose={handleCloseAddressModel} /> : null}
        <div className="tn-account-grid">
          <aside className="tn-panel">
            <h2>Your details</h2>
            <p className="tn-detail"><b>{user?.name}</b><span>{user?.email}</span><span>{user?.phone}</span></p>
            <div className="tn-row"><EditName user={user} />
            <button type="button" className="tn-link" onClick={() => setResetPasswordModel(true)}>Change password</button></div>
            <h3 id="tn-deliver-title">Delivery address</h3>
            {!(userId && addressList.length > 0) && <p className="tn-detail"><span>No address saved yet.</span></p>}
            {userId && addressList.length > 1 && <p className="tn-pick-hint">Tap an address to have your toys delivered there.</p>}
            {userId && addressList.length > 0 && <div className="tn-pick" role="radiogroup" aria-labelledby="tn-deliver-title">
              {addressList.map((item) => {
                const current = item._id === user?.address
                return (
                  <div className={`tn-pick-item${current ? ' is-current' : ''}`} key={item._id}>
                    <label>
                      <input type="radio" name="deliverTo" checked={current} onChange={() => chooseAddress(item._id)} />
                      <span>
                        <b>{item.receiver}</b>
                        <span>{[item.address, item.city, item.state, item.pincode].filter(Boolean).join(', ')}</span>
                        <span>{[item.primaryNumber, item.secondaryNumber].filter(Boolean).join(', ')}</span>
                        {current && <em>Delivering here</em>}
                      </span>
                    </label>
                    <div className="tn-row">
                      <button type="button" className="tn-link" onClick={() => setEditingAddress(item)}>Edit</button>
                      <button type="button" className="tn-link tn-danger" onClick={() => removeAddressFunc(item._id)}>Remove</button>
                    </div>
                  </div>
                )
              })}
            </div>}
            <div className="tn-row">
              <button type="button" className="tn-link" onClick={handleShowAddressModel}>Add new</button>
            </div>
            <CreditsPanel refreshKey={creditsVersion} />
          </aside>

          <section className="tn-orders" aria-label="Your orders">
            <h2>Your orders</h2>
            {orderList.length === 0 && <div className="tn-panel tn-empty">
              <p>No orders yet. When you place one, it will show up here.</p>
              <Link to="/products" className="btn btn-primary">Shop all toys</Link>
            </div>}
            {orderList.map((orderValue) => {
              const status = orderValue.currentOrderStatus || '';
              const cancelled = status.toLowerCase() === 'cancelled';
              const returned = orderValue.returned?.at ? orderValue.returned : null;
              // Arrival problems: 48 hours. Manufacturing defects: 6 months of warranty.
              const deliveredAt = status === 'delivered' && orderValue.orderStatus.find(entry => entry.status === 'delivered')?.time;
              const age = deliveredAt ? Date.now() - new Date(deliveredAt).getTime() : null;
              const canReport = !returned && age !== null && age < 183 * 24 * 60 * 60 * 1000;
              return (
                <article className="tn-panel tn-order" key={orderValue._id}>
                  <header>
                    <div>
                      <h3>{formatDate(orderValue.createdAt)}</h3>
                      <small>Order {orderValue._id}</small>
                    </div>
                    <span className={`tn-status ${cancelled || returned ? 'tn-status-off' : ''}`}>{statusLabel(orderValue)}</span>
                  </header>
                  <OrderTimeline order={orderValue} />
                  <ul className="tn-items">
                    {orderValue?.product?.map((productValue, i) => {
                      const product = productAllData.find(data => data._id === productValue.productId)
                      return (
                        <li key={i}>
                          <Photo src={product?.thumbnailImage} width={256} loading="lazy" />
                          <div>
                            <p>{product?.productName}</p>
                            <span>{productValue?.productQuantity} × &#8377;{Number(productValue?.price).toFixed(2)}</span>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                  <div className="tn-facts">
                    <section className="tn-ship">
                      <h4>Delivering to</h4>
                      <address>
                        <strong>{orderValue?.address?.receiver}</strong>
                        <span>{orderValue?.address?.address}</span>
                        <span>{[orderValue?.address?.city, orderValue?.address?.state].filter(Boolean).join(', ')} <span className="tn-nowrap">{orderValue?.address?.pincode}</span></span>
                        {orderValue?.address?.nearBy && <span>Near {orderValue.address.nearBy}</span>}
                      </address>
                      <p className="tn-phones">
                        {[orderValue?.address?.primaryNumber, orderValue?.address?.secondaryNumber].filter(Boolean).map(number => (
                          <a key={number} href={`tel:${orderValue?.address?.country?.code || ''}${number}`}>{orderValue?.address?.country?.code} {number}</a>
                        ))}
                      </p>
                    </section>
                    <dl>
                      <div><dt>Payment</dt><dd>{orderValue?.paymentType === 'cod' ? 'Cash on delivery' : <span className="text-capitalize">{orderValue?.paymentStatus}</span>}</dd></div>
                      <div><dt>Toys</dt><dd>{rupees(Math.round((orderValue?.totalproductPrice - (orderValue?.offerDiscount || 0)) * 100) / 100)}<TaxNote /></dd></div>
                      <div><dt>Delivery</dt><dd>{orderValue?.diliveryCharge ? <>&#8377;{orderValue.diliveryCharge}</> : 'Free'}</dd></div>
                    </dl>
                  </div>
                  {returned && <p className="tn-cancel-note">
                    {returned.resolution === 'replacement' ? 'We are sending you a replacement.'
                      : returned.refundPaise ? <>Refund: {rupees(Math.round(returned.refundPaise / 100))}{returned.deductionPaise ? ` (after ${rupees(Math.round(returned.deductionPaise / 100))} shipping, both ways)` : ''}.</>
                        : 'There is no payment to refund.'}
                  </p>}
                  {dueOnline(orderValue) >= 1 && <div className="cr-pending">
                    <p className="cr-note">Pay online now and save ₹25: {rupees(dueOnline(orderValue))} instead of cash at the door. This closes once your parcel is out for delivery.</p>
                    <button type="button" className="btn btn-primary" disabled={paying === orderValue._id} onClick={() => payNow(orderValue)}>{paying === orderValue._id ? 'Please wait…' : `Pay ${rupees(dueOnline(orderValue))} now`}</button>
                  </div>}
                  {orderValue.refund?.status === 'awaiting_choice' && <PendingRefund order={orderValue} onDone={() => { orderListFunc(); setCreditsVersion(version => version + 1) }} />}
                  {orderValue.creditPaise > 0 && <p className="tn-cancel-note">Toynique Credits used: {rupees(orderValue.creditPaise / 100)}</p>}
                  {orderValue.creditNotes?.length > 0 && <div className="tn-row">
                    {orderValue.creditNotes.map((note, index) => <button type="button" key={note.number} className="tn-link" disabled={loading}
                      onClick={() => downloadPdf(`/api/invoice/my/${orderValue._id}/credit-note/${index}`, `Toynique credit note ${orderValue._id}-${index + 1}.pdf`, 'document')}>
                      {note.kind === 'discount' ? `Download ${rupees(note.amountPaise / 100)} discount note` : `Download refund document (${rupees(note.amountPaise / 100)})`}</button>)}
                  </div>}
                  {!cancelled && <div className="tn-row">
                    {canReport && <a className="tn-link" href={`mailto:care@toyniquetoys.com?subject=${encodeURIComponent(`Problem with order ${orderValue._id}`)}`}>{age < 48 * 60 * 60 * 1000 ? 'Report a problem' : 'Warranty claim'}</a>}
                    {orderValue.currentOrderStatus === 'delivered' && <button type="button" className="btn btn-primary" disabled={loading} onClick={() => downloadInvoice(orderValue._id)}>{loading ? 'Preparing…' : 'Download invoice'}</button>}
                    {!unpaid(orderValue) && !returned && <button type="button" className="btn btn-primary" onClick={() => setReviewItems(orderValue?.product)}>Rate your toys</button>}
                    {canShowCancel(orderValue) && <button type="button" className="tn-link tn-danger" disabled={cancelWindowClosed(orderValue)} onClick={() => openCancelModule(orderValue._id)}>Cancel order</button>}
                    {canShowCancel(orderValue) && cancelWindowClosed(orderValue) && <span className="tn-cancel-note">Orders can be cancelled within 24 hours of ordering.</span>}
                  </div>}
                </article>
              );
            })}
          </section>
        </div>
      </main>
      {reviewItems && <ReviewModal items={reviewItems} onClose={() => setReviewItems(null)} />}


      <CSSTransition
        in={createPasswordModel}
        timeout={900}
        classNames="popup"
        unmountOnExit
      >
        <Modal show={createPasswordModel} onHide={() => setCreatePasswordModel(false)} animation={true}>
          {/* <Modal.Header closeButton>
            <Modal.Title>Change Address</Modal.Title>
          </Modal.Header> */}
          <Modal.Header >
            <Modal.Title>Create Password</Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <div>
              <p className="fs-12 text-danger">{passwordErr}</p>

              <form onSubmit={e => createPasswordFunc(e)}>
                <div className="form-group mb-3">
                  <label htmlFor="password">Password</label>
                  <input type={showConfirmPassword ? 'text' : 'password'} name="password" id="password" className="form-control p-2 no-outline" onChange={e => passwordHandle(e)} placeholder="Enter Your Password" required />
                  <PasswordChecks password={passwordFormValue?.password || ''} />
                </div>
                <div className="form-group mb-3">
                  <label htmlFor="confirmPassword">Confirm Password</label>
                  <div className="d-flex form-control p-0 ps-2 overflow-hidden">
                    <input type={showConfirmPassword ? 'text' : 'password'} name="confirmPassword" id="confirmPassword" className="flex-grow-1 border-0 no-outline" onChange={e => passwordHandle(e)} placeholder="Re-Enter Your Password" required />
                    <span className="border-0 px-3 bg-lightgray pointer py-2 text-center" style={{ width: "100px" }} onClick={() => setShowConfirmPassword(!showConfirmPassword)} > {showConfirmPassword ? "Hide" : "Show"}</span>
                  </div>
                </div>
                {cancelCash > 0 && <RefundChoice amount={cancelCash} online value={refundChoice} onChange={setRefundChoice} />}
                <div className="text-end">
                  <Button disabled={cancelLoading || (cancelCash > 0 && !choiceReady(refundChoice))} variant="primary" type="submit">
                    Create
                  </Button>
                </div>

              </form>
            </div>
          </Modal.Body>
        </Modal>
      </CSSTransition>
      <CSSTransition
        in={resetPasswordModel}
        timeout={900}
        classNames="popup"
        unmountOnExit
      >
        <Modal show={resetPasswordModel} onHide={() => setResetPasswordModel(false)} animation={true}>
          {/* <Modal.Header closeButton>
            <Modal.Title>Change Address</Modal.Title>
          </Modal.Header> */}
          <Modal.Header >
            <Modal.Title>Reset Your Password</Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <div>
              <p className="fs-12 text-danger">{passwordErr}</p>

              <form onSubmit={e => resetPasswordFunc(e)}>
                <div className="form-group mb-3">
                  <label htmlFor="oldPassword">Old Password</label>
                  <input type={showConfirmPassword ? 'text' : 'password'} name="oldPassword" id="oldPassword" className="form-control p-2 no-outline" onChange={e => passwordHandle(e)} placeholder="Enter Your Old Password" required />
                </div>
                <div className="form-group mb-3">
                  <label htmlFor="password">New Password</label>
                  <input type={showConfirmPassword ? 'text' : 'password'} name="password" id="password" className="form-control p-2 no-outline" onChange={e => passwordHandle(e)} placeholder="Enter Your New Password" required />
                  <PasswordChecks password={passwordFormValue?.password || ''} />
                </div>
                <div className="form-group mb-3">
                  <label htmlFor="confirmPassword">Confirm New Password</label>
                  <div className="d-flex form-control p-0 ps-2 overflow-hidden">
                    <input type={showConfirmPassword ? 'text' : 'password'} name="confirmPassword" id="confirmPassword" className="flex-grow-1 border-0 no-outline" onChange={e => passwordHandle(e)} placeholder="Confirm Your New Password" required />
                    <span className="border-0 px-3 bg-lightgray pointer py-2 text-center" style={{ width: "100px" }} onClick={() => setShowConfirmPassword(!showConfirmPassword)} > {showConfirmPassword ? "Hide" : "Show"}</span>
                  </div>
                </div>
                <div className="text-end">
                  <Button variant="primary" type="submit">
                    Update Password
                  </Button>
                </div>

              </form>
            </div>
          </Modal.Body>
        </Modal>
      </CSSTransition>
      <CSSTransition

        in={cancelOrderModal}
        timeout={900}
        classNames="popup"
        unmountOnExit
      >
        <Modal show={cancelOrderModal} onHide={() => setCancelOrderModal(false)} animation={true}>
          {/* <Modal.Header closeButton>
            <Modal.Title>Change Address</Modal.Title>
          </Modal.Header> */}
          <Modal.Header  >
            <Modal.Title >Cancel order <br /> {cancelOrderId && <span className="fs-12">Order Id : {cancelOrderId}</span>}</Modal.Title>

          </Modal.Header>

          <Modal.Body>
            <div>
              <small className="fs-12 text-danger mb-3">{noCancellError}</small>
              <form onSubmit={e => cancelOrder(e)}>
                <div className="form-group mb-3">

                  <label htmlFor="reason" className="mb-1">Why are you cancelling this order? <span className="text-danger">*</span></label>
                  <textarea rows="3" type="text" name="reason" className="form-control p-2 no-outline w-100 rounded" onChange={e => setReasonCancel(e.target.value)} placeholder="Please type your reason" required />
                </div>
                <div className="text-end">
                  <Button variant="primary" type="submit" className="d-flex align-items-center gap-1 btn-outline-primary">
                    {cancelCash > 0 ? 'Confirm cancellation' : 'Cancel your Order'}
                    <ClipLoader  size={16} loading={cancelLoading} />
                  </Button>
                </div>

              </form>
            </div>
          </Modal.Body>
        </Modal>
      </CSSTransition>
      <Footer />
    </>
  );
};

export default Profile;
