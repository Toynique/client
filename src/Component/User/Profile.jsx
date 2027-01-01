import { passwordError } from '../../utils/customerPassword';
import PasswordChecks from './PasswordChecks';
import { cancelOrderNotice } from '../../utils/cancelOrderNotice';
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
import UserAddressUpdateModel from "../Parts/UserAddressUpdateModel";
import { ToastContainer, toast } from 'react-toastify';
import { addressdata } from "/src/redux/slice/address";
import AddAddressModel from "../Parts/AddAddressModel";
import { CSSTransition } from "react-transition-group";
import { Button, Modal } from "react-bootstrap";
import { Rating } from "@mui/material";
import { ratingdata } from "../../redux/slice/rating";
import Swal from "sweetalert2";
import UpdateUser from "../Utils/UpdateUser";
import EditName from "./EditName";
import OrderTimeline from "./OrderTimeline";
import { statusLabel } from '../../utils/orderTimeline';
import { rupees } from "../Storybook/useAddToCart";
import ClipLoader from "react-spinners/ClipLoader";
import Photo from '../Storybook/Photo'

const Profile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const auth = localStorage.getItem("usertoken");
  const userdata = localStorage.getItem("userdata");

  const addressList = useSelector(store => store.address.data)



  const user = useSelector(store => store.user[0])
  const productAllData = useSelector(store => store.product.data)
  const [showUpdateAddressModel, setShowUpdateAddressModel] = useState(false);
  const [orderList, setOrderList] = useState([]);
  const [userId, setUserId] = useState();
  const [ratingModal, setRatingModal] = useState(false)
  const [showAddressModel, setShowAddressModel] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [myRatingProducts, setMyRatingProducts] = useState([]);
  const [ratingFormValue, setRatingFormValue] = useState()
  const [ratingErr, setRatingErr] = useState('')
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [createPasswordModel, setCreatePasswordModel] = useState(false)
  const [resetPasswordModel, setResetPasswordModel] = useState(false)
  const [passwordFormValue, setPasswordFormValue] = useState()
  const [passwordErr, setPasswordErr] = useState("")
  const [loading, setLoading] = useState(false)
  const [cancelLoading, setCancelLoading] = useState(false)


  const [reasonCancel, setReasonCancel] = useState("")
  const [cancelOrderModal, setCancelOrderModal] = useState(false)
  const [cancelOrderId, setCancelOrderId] = useState('')
  const [noCancellError, setNoCancellError] = useState('')

  const downloadInvoice = async (orderId) => {
    setLoading(true)
    try {
      const response = await fetch(`${Url}/api/invoice/${orderId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      setLoading(false)
      if (!response.ok) {
        throw new Error('Failed to download invoice');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'invoice.pdf');
      document.body.appendChild(link);
      link.click();

      // Cleanup: remove the link and revoke the Blob URL
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setLoading(false)
      console.error('Error during invoice download:', error);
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
    setCancelOrderModal(true)
  }




  const passwordHandle = (e) => {
    setPasswordErr('')
    const name = e.target.name;
    const value = e.target.value;
    setPasswordFormValue({ ...passwordFormValue, [name]: value });
  }


  const ratingModalFunc = () => {
    setRatingModal(!ratingModal)
    setRatingErr('')
  }

  const ratingProduct = (products) => {
    setRatingErr('')
    setMyRatingProducts(products)
    ratingModalFunc()
    if (products?.length > 0) {
      setRatingFormValue({ ...ratingFormValue, ["productId"]: products[0].productId })
    }
  }

  const handleShowAddressModel = () => {
    setShowAddressModel(true)
  };

  const handleCloseAddressModel = () => setShowAddressModel(false)

  const handleRatingForm = (e) => {
    setRatingErr('')
    const name = e.target.name;
    const value = e.target.value;
    setRatingFormValue({ ...ratingFormValue, [name]: value })
  }
  const handleRatingProductId = (productId) => {
    setRatingErr('')
    setRatingFormValue({ ...ratingFormValue, ["productId"]: productId })
  }

  const submitRating = async (e) => {
    e.preventDefault()
    setRatingErr('')
    if (userdata) {
      const user = await JSON.parse(userdata)
      if (!ratingFormValue.rating) {
        setRatingErr("Rating can't be set Empty")
        return
      }
      try {
        const response = await axios.post(`${Url}/api/rating/create`, { ...ratingFormValue, "userId": user._id, "userName": user.name })

        if (response) {
          toast.success("successfully", { autoClose: 1500, });
          ratingModalFunc()
          setRatingFormValue()
          dispatch(ratingdata())
        }
      } catch (error) {
        console.log(error);
      }
    }
  }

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
  const findAddress = (addId) => {
    if (user) {
      const finddata = addressList.find(data => data._id === user.address);
      return finddata ? <>{finddata.address}, {finddata.city}, {finddata.state}, {finddata.pincode}</> : null
    }
  }
  const addressUpdate = async (e, addressId) => {
    const userId = await JSON.parse(userdata)._id;
    try {
      const { data } = await axios.post(`${Url}/user/updateAddress`, {
        addressId,
        userId,
      }, { headers: { Authorization: `Bearer ${localStorage.getItem('usertoken') || ''}` } });
      localStorage.setItem("userdata", JSON.stringify(data));
    } catch (error) {
      console.log(error);
    }
  };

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
  const handleShowUpdateAddressModel = () => {
    setShowUpdateAddressModel(true)
  };
  const handleCloseUpdateAddressModel = () => setShowUpdateAddressModel(false)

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
    setCancelLoading(true)
    try {
      const response = await axios.put(`${Url}/api/order/cancel`, { orderId: cancelOrderId, status: 'cancelled', reason: reasonCancel })

      Swal.fire({
        position: 'top-end',
        icon: 'success',
        title: 'Order has been cancelled',
        showConfirmButton: false,
        timer: 1500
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
      <UserAddressUpdateModel show={showUpdateAddressModel} handleClose={handleCloseUpdateAddressModel} onAddAddress={handleShowAddressModel} onEditAddress={setEditingAddress} />
      <AddAddressModel show={showAddressModel} handleClose={handleCloseAddressModel} />
      {editingAddress && <AddAddressModel show editing={editingAddress} handleClose={() => setEditingAddress(null)} />}
      <main className="tn-account">
        <header className="tn-account-head">
          <h1>Hello, {user?.name ? user.name.trim().split(/\s+/)[0] : 'there'}</h1>
          <p>Your orders, addresses and password, all in one place.</p>
        </header>
        <div className="tn-account-grid">
          <aside className="tn-panel">
            <h2>Your details</h2>
            <p className="tn-detail"><b>{user?.name}</b><span>{user?.email}</span><span>{user?.phone}</span></p>
            <div className="tn-row"><EditName user={user} />
            <button type="button" className="tn-link" onClick={() => setResetPasswordModel(true)}>Change password</button></div>
            <h3>Delivery address</h3>
            <p className="tn-detail">{findAddress() || <span>No address saved yet.</span>}</p>
            <div className="tn-row">
              <button type="button" className="tn-link" onClick={handleShowUpdateAddressModel}>Change</button>
              <button type="button" className="tn-link" onClick={handleShowAddressModel}>Add new</button>
            </div>
            {userId && addressList.length > 0 && <details className="tn-saved">
              <summary>Saved addresses ({addressList.length})</summary>
              {addressList.map((addressValue) => (
                <div className="tn-saved-item" key={addressValue._id}>
                  <p>{addressValue.address}, {addressValue.city}, {addressValue.state}, {addressValue.pincode}</p>
                  <p>{[addressValue.primaryNumber, addressValue.secondaryNumber].filter(Boolean).join(', ')}</p>
                  <div className="tn-row">
                    <button type="button" className="tn-link" onClick={() => setEditingAddress(addressValue)}>Edit</button>
                    <button type="button" className="tn-link tn-danger" onClick={() => removeAddressFunc(addressValue._id)}>Remove</button>
                  </div>
                </div>
              ))}
            </details>}
          </aside>

          <section className="tn-orders" aria-label="Your orders">
            <h2>Your orders</h2>
            {orderList.length === 0 && <div className="tn-panel tn-empty">
              <p>No orders yet. When you place one, it will show up here.</p>
              <Link to="/products" className="btn btn-primary">Shop all toys</Link>
            </div>}
            {orderList.map((orderValue) => {
              const isShipped = orderValue.orderStatus.some(status => status.status === 'dispatched' || status.status === 'cancelled');
              const status = orderValue.currentOrderStatus || '';
              const cancelled = status.toLowerCase() === 'cancelled';
              return (
                <article className="tn-panel tn-order" key={orderValue._id}>
                  <header>
                    <div>
                      <h3>{formatDate(orderValue.createdAt)}</h3>
                      <small>Order {orderValue._id}</small>
                    </div>
                    <span className={`tn-status ${cancelled ? 'tn-status-off' : ''}`}>{statusLabel(orderValue)}</span>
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
                  <dl className="tn-facts">
                    <div>
                      <dt>Delivering to</dt>
                      <dd>{orderValue?.address?.receiver}, {orderValue?.address?.address}, {orderValue?.address?.city}, {orderValue?.address?.state}, {orderValue?.address?.pincode}{orderValue?.address?.nearBy ? ` (near ${orderValue.address.nearBy})` : ''}</dd>
                      <dd>{orderValue?.address?.country?.code} {[orderValue?.address?.primaryNumber, orderValue?.address?.secondaryNumber].filter(Boolean).join(', ')}</dd>
                    </div>
                    <div>
                      <dt>Payment</dt>
                      <dd>{orderValue?.paymentType === 'cod' ? 'Cash on delivery' : <span className="text-capitalize">{orderValue?.paymentStatus}</span>}</dd>
                    </div>
                    <div>
                      <dt>Toys</dt>
                      <dd>{rupees(Math.round((orderValue?.totalproductPrice - (orderValue?.offerDiscount || 0)) * 100) / 100)}</dd>
                      <dt>Delivery</dt>
                      <dd>{orderValue?.diliveryCharge ? <>&#8377;{orderValue.diliveryCharge}</> : 'Free'}</dd>
                    </div>
                  </dl>
                  {!cancelled && <div className="tn-row">
                    <button type="button" className="btn btn-primary" onClick={() => ratingProduct(orderValue?.product)}>Rate your toys</button>
                    {!isShipped && <button type="button" className="tn-link tn-danger" onClick={() => openCancelModule(orderValue._id)}>Cancel order</button>}
                  </div>}
                </article>
              );
            })}
          </section>
        </div>
      </main>
      <CSSTransition
        in={ratingModal}
        timeout={900}
        classNames="popup"
        unmountOnExit
      >
        <Modal show={ratingModal} onHide={ratingModalFunc} animation={true}>
          {/* <Modal.Header closeButton>
            <Modal.Title>Change Address</Modal.Title>
          </Modal.Header> */}
          <Modal.Body>
            {/* <p>Choose product for rating</p> */}

            <div>

              <form onSubmit={e => submitRating(e)}>
                <div className="mb-3">
                  {myRatingProducts?.length > 0 && myRatingProducts?.map((productValue) => {
                    const product = productAllData.find(data => data._id === productValue.productId)
                    return (
                      <div className="d-flex align-items-center gap-3 py-1 border-bottom border-bottom-not-last border-1" key={product.productName}>
                        <input type="radio" name="productId" checked={ratingFormValue ? ratingFormValue.productId === product._id : false} onChange={() => handleRatingProductId(product._id)} />
                        <div className="d-flex gap-2" onClick={() => handleRatingProductId(product._id)}>
                          <img src={product.thumbnailImage} alt="" width={32} height={32} />
                          <p className="mb-0">{product.productName}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <p className="mb-2 fs-10 text-danger">{ratingErr}</p>

                <Rating
                  name="rating"
                  precision={1}
                  defaultValue={ratingFormValue ? Number(ratingFormValue?.rating) : null}
                  onChange={e => handleRatingForm(e)}
                  size="large"
                  required
                />

                <textarea name="comment" className="form-control mb-2" onChange={e => handleRatingForm(e)} value={ratingFormValue?.comment}></textarea>


                <div className="text-end">
                  <Button variant="primary" type="submit">
                    Rate the Product
                  </Button>
                </div>

              </form>
            </div>
          </Modal.Body>
        </Modal>
      </CSSTransition>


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
                <div className="text-end">
                  <Button variant="primary" type="submit">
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
                    Cancel your Order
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
