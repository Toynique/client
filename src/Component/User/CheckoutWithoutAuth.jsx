import { restoreGuestSession } from '../../utils/checkoutSession';
import AddressSuggest from '../Parts/AddressSuggest'
import { payOnline } from '../../utils/razorpay';
import { MDBBtn, MDBCard, MDBCardBody, MDBCardImage, MDBCol, MDBContainer, MDBIcon, MDBInput, MDBRow, MDBTypography } from "mdb-react-ui-kit";
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from "../Header/Navbar";
import Footer from "../Footer/Footer";
import { countries } from 'countries-list';
import axios from "axios";
import { getCheckoutIdempotencyKey, clearCheckoutIdempotencyKey, associateCheckoutIdempotencyKey } from '../../utils/checkoutIdempotency';
import { ClipLoader } from 'react-spinners';
import { Url } from "../../url/url";
import UpdateUser from "../Utils/UpdateUser";
import GuestSignIn from '../Cart/GuestSignIn';
import { cartTotals } from '../Cart/totals';
import { cartdata } from '../../redux/slice/cart';
import { adduser } from '../../redux/slice/user';
import { addressdata } from '../../redux/slice/address';

const userDefaultValue = { "country": { value: 'IN', label: 'India', code: '+91' } }
const allStateArr = [
    "Andaman and Nicobar Islands",
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chandigarh",
    "Chhattisgarh",
    "Dadra and Nagar Haveli and Daman and Diu",
    "Delhi",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jammu and Kashmir",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Ladakh",
    "Lakshadweep",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Puducherry",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal",
];
export default function CheckoutWithoutAuth() {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const productId = queryParams.get('productId');
    const productAllData = useSelector(d => d.product.data)
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [cartAllData, setCartAllData] = useState([])
    const [mrp, setMrp] = useState(0)
    const [salePrice, setSalePrice] = useState(0)
    const [discount, setDiscount] = useState(0)
    const [offer, setOffer] = useState(0)
    const [diliveryCharge, setDiliveryCharge] = useState(0)
    const [totalCheckout, setTotalCheckout] = useState(0)


    const [userValue, setUserValue] = useState(userDefaultValue)
    const [showOTP, setSHowOTP] = useState(false)
    const [otp, setOTP] = useState('')
    const [otpSuccess, setOTPSuccess] = useState(false)
    const [loadingVerify, setLoadingVerify] = useState(false)
    const [otpError, setOTPError] = useState("")
    const [guestAddress, setGuestAddress] = useState(userDefaultValue)
    const [user, setUser] = useState()
    const [paymentType, setPaymentType] = useState('')
    const [address, setAddress] = useState()
    const [userAllAddresses, setUserAllAddresses] = useState([])


    const [verifiedToken, setVerifiedToken] = useState('')
    const [checkingSession, setCheckingSession] = useState(true)

    const requireVerification = () => {
        setOTPSuccess(false)
        setVerifiedToken('')
        setUser(undefined)
        setAddress(undefined)
        setUserAllAddresses([])
        setSHowOTP(false)
        setOTP('')
        setOTPError('Please verify your email to continue checkout.')
    }

    const customerAuthConfig = () => {
        if (!verifiedToken || verifiedToken !== localStorage.getItem('usertoken')) {
            requireVerification()
            throw new Error('Please verify your email to continue checkout.')
        }
        return { headers: { Authorization: 'Bearer ' + verifiedToken } }
    }

    const openCheckout = async ({ token, profile }) => {
        if (!token || !profile?._id || token !== localStorage.getItem('usertoken')) return
        // A cart checkout carries on in the signed-in checkout, with the toys moved into the account.
        if (!productId) {
            dispatch(adduser(profile))
            dispatch(addressdata(profile._id))
            await dispatch(cartdata(profile._id))
            navigate('/cart?step=checkout', { replace: true })
            return
        }
        // Buy now carries on in the same signed-in checkout as everywhere else, for that one toy.
        dispatch(adduser(profile))
        dispatch(addressdata(profile._id))
        dispatch(cartdata(profile._id))
        navigate(`/quick-buy/${productId}`, { replace: true })
    }

    const googleSignIn = async ({ data }) => {
        const { token, responsedata: profile } = data || {}
        if (!token || !profile?._id) return setOTPError('Unable to sign in with Google. Please try again.')
        localStorage.setItem('usertoken', token)
        localStorage.setItem('userdata', JSON.stringify(profile))
        localStorage.removeItem('userLoginData')
        localStorage.removeItem('guestUser')
        await openCheckout({ token, profile })
    }

    const cartProductsFunc = async () => {
        const products = localStorage.getItem('cartProducts')
        if (products) {
            const productsArr = await JSON.parse(products)
            // Saved carts hold old product details; show today's catalogue prices.
            setCartAllData(productsArr.map(item => {
                const current = productAllData?.find(data => data._id === item._id)
                return current ? { ...current, quantity: item.quantity || 1 } : item
            }))
            priceUpdateFunc()
        }
    }
    const findCartData = async () => {
        if (productId) {
            if (!productAllData) return
            const product = await productAllData.filter(data => data._id === productId)
            if (product?.length > 0) {
                const quantityProducts = product.map(d => { return { ...d, quantity: d.quantity ? d.quantity : 1 } })
                setCartAllData(quantityProducts)
                priceUpdateFunc()
            }
            else {
                setCartAllData([])
            }
        }
        else {
            await cartProductsFunc()
        }

    }

    const priceUpdateFunc = () => {
        let totalMrp = 0
        let totalsalePrice = 0
        let totaldiscount = 0
        let totaloffer = 0

        if (cartAllData?.length > 0) {
            cartAllData.map((product) => {
                totalMrp = totalMrp + (product.mrp * product.quantity)
                totalsalePrice = totalsalePrice + (product.salePrice * product.quantity)
                totaldiscount = totaldiscount + ((product.mrp - product.salePrice) * product.quantity)
                totaloffer = totaloffer + (Math.ceil(product.salePrice * (product.discount || 0) / 100) * product.quantity)
            })
            setMrp(Number(totalMrp).toFixed(2))
            setSalePrice(Number(totalsalePrice).toFixed(2))
            setDiscount(Math.floor(totaldiscount).toFixed(2))
            setOffer(Number(totaloffer).toFixed(2))
            setTotalCheckout(Number(totalsalePrice - totaloffer + diliveryCharge).toFixed(2))
        }
    }

    const quantitychange = (id, quantity) => {
        const updatedProducts = cartAllData.map(product =>
            product._id === id ? quantity < 1 ? product : { ...product, quantity } : product
        );
        setCartAllData(updatedProducts)
        if (!productId) localStorage.setItem('cartProducts', JSON.stringify(updatedProducts));
    };

    const removeProduct = (id) => {
        const updatedProducts = cartAllData.filter(product => product._id !== id);
        if (!productId) localStorage.setItem('cartProducts', JSON.stringify(updatedProducts));
        setCartAllData(updatedProducts)
    };


    const inputUserHandle = (e) => {
        const name = e.target.name;
        const value = e.target.value;
        setUserValue({ ...userValue, [name]: value });
    }
    const handleCountryChange = (selectedCountry) => {
        const countryObj = { value: selectedCountry, label: countries[selectedCountry].name, code: `+${countries[selectedCountry].phone}` }
        setUserValue({ ...userValue, ['country']: countryObj });
    };
    const handleCountryGuest = (selectedCountry) => {
        const countryObj = { value: selectedCountry, label: countries[selectedCountry].name, code: `+${countries[selectedCountry].phone}` }
        setGuestAddress({ ...guestAddress, ['country']: countryObj });
    };
    const handleGuestUser = (e) => {
        const name = e.target.name;
        const value = e.target.value;
        setGuestAddress({ ...guestAddress, [name]: value });
    }
    const submitUserProfile = async (e) => {
        e.preventDefault()
        if (loadingVerify) return
        setLoadingVerify(true)
        setOTPError('')
        setOTP('')
        try {
            await axios.post(`${Url}/user/create`, userValue)
            setSHowOTP(true)
            toast.success('Check your email for the verification code.')
        } catch {
            setOTPError('Could not send the email code. Check your details and try again.')
        } finally {
            setLoadingVerify(false)
        }
    }

    const checkOTPFunc = async (e) => {
        e.preventDefault()
        if (loadingVerify) return
        setLoadingVerify(true)
        setOTPError('')
        try {
            const { data } = await axios.post(`${Url}/user/verifyOTP`, { ...userValue, otp })
            const { token, responsedata: profile } = data
            if (!token || !profile?._id) throw new Error('Missing session')
            localStorage.setItem('usertoken', token)
            localStorage.setItem('userdata', JSON.stringify(profile))
            localStorage.removeItem('userLoginData')
            localStorage.removeItem('guestUser')
            await openCheckout({ token, profile })
        } catch (error) {
            setOTPError(error.response?.status === 429 ? 'Too many attempts. Request a new code later.' :
                'Could not verify the code. Check your email or request a new code.')
        } finally {
            setOTP('')
            setLoadingVerify(false)
        }
    }

    const buyProductSubmitFunc = async (e) => {
        e.preventDefault()
        const product = cartAllData.map((productValue) => {
            return {
                productId: productValue._id,
                productQuantity: Number(productValue.quantity),
                price: productValue.salePrice - Math.ceil(productValue.salePrice * (productValue.discount || 0) / 100),
                productName: productValue.productName
            }
        })
        const chooseAddress = address ? address : guestAddress
        const checkoutProductList = { product, totalproductPrice: mrp - discount, totalDiscount: discount, offerDiscount: offer, diliveryCharge: diliveryCharge, currency: 'INR', paymentType }

        const originalCart = localStorage.getItem('cartProducts');
        const finishCart = () => {
            if (!productId && localStorage.getItem('cartProducts') === originalCart) localStorage.removeItem('cartProducts');
            localStorage.removeItem('guestUser');
        };
        try {
            const authConfig = customerAuthConfig()
            if (!address) {
                await axios.post(`${Url}/api/address`, { ...chooseAddress, userId: user._id }, customerAuthConfig())
            }
            const checkoutPayload = { ...checkoutProductList, source: productId ? 'quick' : 'cart', userId: user._id, address: { ...chooseAddress, userId: user._id } };
            const idempotencyKey = getCheckoutIdempotencyKey(checkoutPayload, 'guest-main');
            customerAuthConfig()
            const responseOrder = await axios.post(`${Url}/api/order`, checkoutPayload, {
                ...authConfig,
                headers: { ...authConfig.headers, 'Idempotency-Key': idempotencyKey }
            });
            if ([200, 201].includes(responseOrder?.status) && paymentType === 'cod' && responseOrder.data?.orderID) {
                clearCheckoutIdempotencyKey(idempotencyKey, 'guest-main');
                finishCart();
                toast.success("Order placed successfully", { autoClose: 1500 })
                navigate(`/order-confirmed/${responseOrder.data.orderID}`)
                return
            }
            const { orderID, status } = responseOrder.data;
            if (paymentType !== 'prepaid' || !orderID) throw new Error('Unable to identify the payment order.');
            associateCheckoutIdempotencyKey(idempotencyKey, 'guest-main', orderID);
            let result = status === 'paid' ? 'paid' : 'pending';
            if (responseOrder.data.razorpay) {
                result = await payOnline(responseOrder.data, totalCheckout, payload =>
                    axios.post(`${Url}/api/order/razorpay/verify/${orderID}`, payload, { ...authConfig, timeout: 35000 }));
            }
            if (result === 'closed') {
                toast.info('Payment window closed. If debited, check order #' + orderID + ' before retrying.');
                return;
            }
            if (result === 'paid') {
                finishCart();
                clearCheckoutIdempotencyKey(idempotencyKey, 'guest-main');
            }
            else toast.info('Checking payment. Please do not place another order.');
            navigate(`/order-confirmed/${orderID}`);
        } catch (error) {
            if (error?.response?.data?.code === 'checkout_attempt_failed') {
                clearCheckoutIdempotencyKey(getCheckoutIdempotencyKey({ ...checkoutProductList, userId: user._id, address: { ...chooseAddress, userId: user._id } }, 'guest-main'), 'guest-main');
            }
            toast.error(
                error?.response?.data?.message || error?.message || "We couldn't start checkout. Please try again.",
                { autoClose: 2500 }
            );
            console.error("Checkout failed:", { status: error?.response?.status || error?.status || "unknown" });
        }
        finally{
            UpdateUser()
        }
    }


    const handleNewAddress = () => {
        setAddress()
    }
    const changeAddressFunc = (addressValue) => {
        setAddress(addressValue)
        setGuestAddress(userDefaultValue)
    }

    useEffect(() => {
        findCartData()
    }, [productAllData])
    useEffect(() => {
        priceUpdateFunc()
    }, [cartAllData])

    useEffect(() => {
        let active = true
        const changed = event => {
            if (event.key === 'usertoken' || event.key === null) requireVerification()
        }
        window.addEventListener('storage', changed)
        restoreGuestSession(localStorage, async token => {
            const { data } = await axios.get(`${Url}/user/profile`, {
                headers: { Authorization: 'Bearer ' + token }
            })
            return data
        }).then(session => {
            if (active && session) return openCheckout(session)
        }).catch(() => {
            if (active) requireVerification()
        }).finally(() => {
            if (active) setCheckingSession(false)
        })
        return () => {
            active = false
            window.removeEventListener('storage', changed)
        }
    }, [])



    const countryOptions = ['IN'] // we deliver within India only
    return (
        <>
            <ToastContainer autoClose={2500} pauseOnHover={false} pauseOnFocusLoss={false} />
            <Navbar />
            {cartAllData.length > 0 && !checkingSession && !otpSuccess ?
                <GuestSignIn
                    buyNow={Boolean(productId)} onGoogle={googleSignIn}
                    lines={cartAllData.map(product => ({ id: product._id, product, quantity: Number(product.quantity) || 1 }))}
                    totals={cartTotals(cartAllData.map(product => ({ product, quantity: Number(product.quantity) || 1 })))}
                    values={userValue} codeSent={showOTP} code={otp} busy={loadingVerify} error={otpError}
                    onChange={inputUserHandle} onCountry={handleCountryChange} onCode={setOTP}
                    onSend={submitUserProfile} onVerify={checkOTPFunc}
                    onChangeEmail={() => { setSHowOTP(false); setOTP(''); setOTPError('') }}
                />
            : cartAllData.length > 0 ?
                <section className="h-100 h-custom min-vh-100 tn-cart tn-checkout">
                    <MDBContainer className="py-5 h-100 ">
                        <h1 className="tn-h1 tn-checkout-title">Checkout</h1>
                        <MDBRow className="justify-content-center align-items-center h-100">
                            <MDBCol>
                                <MDBCard>
                                    <MDBCardBody className="p-4">
                                        <MDBRow>
                                            <MDBCol lg="7">

                                                <MDBCard className="mb-3">
                                                    <MDBCardBody>
                                                        {userAllAddresses.length > 0 ?
                                                            <div className="pb-3 mb-3 border-bottom">
                                                                <p className="">Previous Address :</p>
                                                                {userAllAddresses.map((addressValue) => {
                                                                    return (
                                                                        <div className="d-flex align-items-center gap-3 py-1 border-bottom border-bottom-not-last border-1" key={addressValue._id}>
                                                                            <input type="radio" name="addressSelect" checked={address ? address._id === addressValue._id : false} onChange={e => changeAddressFunc(addressValue)} />
                                                                            <div onClick={e => changeAddressFunc(addressValue)}>

                                                                                <p className="mb-1 fs-14">{addressValue.address}, {addressValue.city},  {addressValue.state}, {addressValue.pincode}</p>
                                                                                <div className="d-flex flex-wrap align-items-center gap-3">
                                                                                    <p className='text-capitalize mb-0 fs-14'>{addressValue.receiver}</p>
                                                                                    <small className='fs-12 mb-0 '>{addressValue.primaryNumber} , {addressValue.secondaryNumber}</small>
                                                                                </div>
                                                                            </div>
                                                                        </div>


                                                                    )
                                                                })}
                                                            </div> : null}
                                                        {checkingSession && <p role="status">Checking your session…</p>}
                                                        {otpError && <p role="alert" className="text-danger">{otpError}</p>}
                                                        {!checkingSession && !otpSuccess && !showOTP &&
                                                            <form onSubmit={(e) => submitUserProfile(e)}>
                                                                <p>Verify your email to continue. We’ll send a six-digit code to your email address.</p>
                                                                <div className="row align-items-end">
                                                                    <div className="col-lg-6 col-md-6 col-12 mb-2">
                                                                        <label htmlFor="name">Full Name</label>
                                                                        <input type="text" name="name" value={userValue.name || ""} className="form-control" onChange={e => inputUserHandle(e)} required />
                                                                    </div>
                                                                    <div className="col-lg-6 col-md-6 col-12 mb-2">
                                                                        <label htmlFor="name">Email</label>
                                                                        <input type="email" name="email" value={userValue.email || ""} className="form-control" onChange={e => inputUserHandle(e)} required />
                                                                    </div>
                                                                    <div className="col-lg-6 col-md-6 col-12 mb-2">
                                                                        <div className="form-group">
                                                                            <label htmlFor="primaryNumber" className="text-muted mb-1 text-capitalize fs-14" >
                                                                                phone number
                                                                            </label>
                                                                            <div className="d-flex align-item-center p-0 overflow-hidden form-control">
                                                                                <select name="" id="" value={userValue.country.value} className="border-0 border-none no-border shadow-none  " onChange={(e) => handleCountryChange(e.target.value)} required>
                                                                                    {countryOptions.map((countryCode) => {
                                                                                        return (
                                                                                            <option value={countryCode} key={countryCode}>🇮🇳 +91</option>
                                                                                        )
                                                                                    })}
                                                                                </select>
                                                                                <input
                                                                                    type="phone"
                                                                                    name="phone"
                                                                                    className="form-control border-0 shadow-sm outline-none border-none"
                                                                                    placeholder="Number"
                                                                                    onChange={e => inputUserHandle(e)}
                                                                                    value={userValue.phone || ''}
                                                                                    minLength={10}
                                                                                    maxLength={10}
                                                                                    required
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    {!showOTP &&
                                                                        <div className="col-lg-6 col-md-6 col-12 mb-2 ">
                                                                            <button className="btn btn-primary verify-btn" type="submit" disabled={loadingVerify}> {!loadingVerify ? <>Send email OTP</> : <ClipLoader size={20} color={"#ffffff"} />} </button>
                                                                        </div>}

                                                                </div>
                                                            </form>
                                                        }
                                                        {showOTP &&
                                                            <form action="" onSubmit={(e) => checkOTPFunc(e)}>
                                                                <p role="status">Enter the code sent to {userValue.email}.</p>
                                                                <div className="row align-items-end">
                                                                    <div className="col-lg-6 col-md-6 col-12 mb-2">

                                                                        <label htmlFor="otp">Enter OTP</label>
                                                                        <input id="otp" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={otp} name="otp" className="form-control" onChange={e => setOTP(e.target.value)} required />
                                                                    </div>
                                                                    <div className="col-lg-6 col-md-6 col-12 mb-2">
                                                                        <button className="btn btn-success me-3" type="submit" disabled={loadingVerify}>Verify email</button>
                                                                        <button type="button" className="btn btn-link" disabled={loadingVerify} onClick={submitUserProfile}>Resend OTP</button>
                                                                        <button type="button" className="btn btn-link" disabled={loadingVerify} onClick={() => { setSHowOTP(false); setOTP(''); setOTPError('') }}>Change email</button>
                                                                    </div>
                                                                </div>
                                                            </form>}

                                                        {userAllAddresses.length > 0 && address ?
                                                            <div className="mb-3">
                                                                <button className="btn-primary btn" onClick={handleNewAddress}>Add New Address</button>
                                                            </div> : null}

                                                        <div></div>

                                                        {otpSuccess &&
                                                            <form action="" onSubmit={e => buyProductSubmitFunc(e)}> 
                                                                {!address ?
                                                                    <div className="row">
                                                                        <div className="col-lg-6 col-md-6 col-12 mb-2">
                                                                            <label htmlFor="receiver">Receiver Name <span className="text-danger">*</span></label>
                                                                            <input type="text" name="receiver" value={guestAddress.receiver ? guestAddress.receiver : ""} className="form-control" onChange={e => handleGuestUser(e)} required />
                                                                        </div>
                                                                        <div className="col-lg-6 col-md-6 col-12 mb-2">
                                                                            <div className="form-group">
                                                                                <label htmlFor="primaryNumber" className=" text-capitalize  " >
                                                                                    Primary number <span className="text-danger">*</span>
                                                                                </label>

                                                                                <div className="d-flex align-item-center p-0 overflow-hidden form-control">
                                                                                    <select name="" id="" value={guestAddress?.country?.value} className="border-0 border-none no-border shadow-none  " onChange={(e) => handleCountryGuest(e.target.value)} required>
                                                                                        {countryOptions.map((countryCode) => {
                                                                                            return (
                                                                                                <option value={countryCode} key={countryCode}>🇮🇳 +91</option>
                                                                                            )
                                                                                        })}
                                                                                    </select>
                                                                                    <input
                                                                                        type="phone"
                                                                                        name="primaryNumber"
                                                                                        className="form-control border-0 shadow-sm outline-none border-none"
                                                                                        placeholder=""
                                                                                        onChange={e => handleGuestUser(e)}
                                                                                        value={guestAddress.primaryNumber ? guestAddress.primaryNumber : ""}
                                                                                        minLength={10}
                                                                                        maxLength={10}
                                                                                        required
                                                                                    />
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                        <div className="col-lg-6 col-md-6 col-12 mb-2">
                                                                            <label htmlFor="secondaryNumber">Secondary Number <span className="fs-12 text-muted">(Optional)</span></label>
                                                                            <input type="phone" name="secondaryNumber" className="form-control" onChange={e => handleGuestUser(e)} value={guestAddress.secondaryNumber ? guestAddress.secondaryNumber : ""} />
                                                                        </div>
                                                                        <div className="col-lg-6 col-md-6 col-12 mb-2">
                                                                            <label htmlFor="nearBy">Near By <span className="fs-12 text-muted">(Optional)</span></label>
                                                                            <input type="text" name="nearBy" className="form-control" onChange={e => handleGuestUser(e)} value={guestAddress.nearBy ? guestAddress.nearBy : ""} />
                                                                        </div>
                                                                        <div className="col-lg-6 col-md-6 col-12 mb-2">
                                                                            <label htmlFor="address">Full Address <span className="text-danger">*</span></label>
                                                                            <AddressSuggest value={guestAddress.address} states={allStateArr} onPick={found => setGuestAddress(now => ({ ...now, ...Object.fromEntries(Object.entries(found).filter(([, value]) => value)) }))}>
                                                                                {box => <input id="address" type="text" name="address" className="form-control" autoComplete="street-address" onKeyDown={box.onKeyDown} onChange={e => { box.onInput(); handleGuestUser(e) }} required value={guestAddress.address ? guestAddress.address : ""} />}
                                                                            </AddressSuggest>
                                                                        </div>
                                                                        <div className="col-lg-6 col-md-6 col-12 mb-2">
                                                                            <label htmlFor="pincode">Pincode <span className="text-danger">*</span></label>
                                                                            <input type="phone" name="pincode" className="form-control" onChange={e => handleGuestUser(e)} required value={guestAddress.pincode ? guestAddress.pincode : ""} />
                                                                        </div>
                                                                        <div className="col-lg-6 col-md-6 col-12 mb-2">
                                                                            <label htmlFor="state">State <span className="text-danger">*</span></label>
                                                                            <select name="state" className="form-select shadow-sm outline-none border-none" onChange={e => handleGuestUser(e)} value={guestAddress.state ? guestAddress.state : ""} required >
                                                                                <option className="text-muted" disabled={guestAddress?.state}>choose</option>
                                                                                {allStateArr.map((stateName) => {
                                                                                    return (
                                                                                        <option value={stateName} key={stateName}>{stateName}</option>
                                                                                    )
                                                                                })}
                                                                            </select>
                                                                        </div>
                                                                        <div className="col-lg-6 col-md-6 col-12 mb-4">
                                                                            <label htmlFor="city">City <span className="text-danger">*</span></label>
                                                                            <input type="text" name="city" className="form-control" onChange={e => handleGuestUser(e)} value={guestAddress.city ? guestAddress.city : ""} required />
                                                                        </div>
                                                                    </div> : null}


                                                                <div className="d-flex align-items-center mb-2">
                                                                    <input type="radio" name="paymentType" value={"cod"} onChange={e => setPaymentType(e.target.value)} selected={paymentType == 'cod'} required />
                                                                    <label htmlFor="paymentType">Cash On Delivery</label>
                                                                </div>
                                                                <div className="d-flex align-items-center mb-2 pb-2">
                                                                    <input type="radio" name="paymentType" value={"prepaid"} onChange={e => setPaymentType(e.target.value)} selected={paymentType == 'prepaid'} required />
                                                                    <label htmlFor="paymentType">Pay online via Razorpay</label>
                                                                </div>
                                                                <hr />
                                                                <div>
                                                                    <button className="btn btn-primary btn-outline-primary  px-2 me-3 py-1"  >Complete Order <i className="fa-solid fa-arrow-right-long"></i></button>
                                                                </div>

                                                            </form>
                                                        }
                                                    </MDBCardBody>
                                                </MDBCard>

                                            </MDBCol>

                                            <MDBCol lg="5">
                                                <MDBCard className="bg-primar bg-lightgra bg-white rounded-3">
                                                    <MDBCardBody>
                                                        <p>Products</p>
                                                        {cartAllData && cartAllData.map((productValue, i) => {
                                                            return (
                                                                <div key={productValue._id}>
                                                                    <div className="d-lg-flex d-block justify-content-between border-bottom mb-2 pb-2" >
                                                                        <div className="d-flex flex-row align-items-center">
                                                                            <div className="mb-md-0 mb-2 ">
                                                                                <Link to={`/productview/${productValue.slug}/${productValue._id}`}>
                                                                                    <img src={`${productValue.thumbnailImage}`} alt={productValue.altTag} className="myCartImg" style={{ width: "50px" }} />
                                                                                </Link>
                                                                            </div>
                                                                            <div className="ms-3 me-3">
                                                                                <MDBTypography tag="h6" className="cl-blue">
                                                                                    <Link to={`/productview/${productValue.slug}/${productValue._id}`} className="fs-sm-14 text-capitalize">
                                                                                        {productValue.productName}
                                                                                    </Link>
                                                                                </MDBTypography>
                                                                            </div>
                                                                        </div>
                                                                        <div className="d-flex flex-row align-items-center justify-content-center">
                                                                            <div className="d-flex align-items-center me-3">
                                                                                <button className="btn  btn-sm p-1 fs-8 btn-primary btn-outline-primary me-2" onClick={() => quantitychange(productValue._id, (+(productValue.quantity) - 1))}>
                                                                                    <i className="fa-solid fa-minus "></i>
                                                                                </button>
                                                                                <p className="px-2 mb-0 fw-bold">{productValue.quantity}</p>
                                                                                <button className="btn  btn-sm p-1 fs-8 btn-primary btn-outline-primary ms-2" onClick={() => quantitychange(productValue._id, (+(productValue.quantity) + 1))}>
                                                                                    <i className="fa-solid fa-plus "></i>
                                                                                </button>
                                                                            </div>
                                                                            <span className="textPrimary pointer" onClick={() => removeProduct(productValue._id)}>Remove</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )
                                                        })}
                                                    </MDBCardBody>
                                                    <MDBCardBody>

                                                        <div className="d-flex justify-content-between">
                                                            <p className="mb-1">Product Price</p>
                                                            <p className="mb-1">
                                                                <p className="text-end mb-1"><i className="fa-solid fa-indian-rupee-sign fa-sm"></i> {salePrice}</p>
                                                            </p>
                                                        </div>



                                                        {offer > 0 ?
                                                            <div className="d-flex justify-content-between">
                                                                <p className="mb-2"> Offer </p>
                                                                <p className="mb-2">
                                                                    - <i className="fa-solid fa-indian-rupee-sign fa-sm"></i> {offer}
                                                                </p>
                                                            </div> : null}


                                                        <div className="d-flex justify-content-between">
                                                            <p className="mb-2">Shipping Charge</p>
                                                            <p className="mb-2">
                                                                {diliveryCharge ? diliveryCharge : "Free"}
                                                            </p>
                                                        </div>
                                                        <hr />

                                                        <div className="d-flex justify-content-between">
                                                            <p className="mb-2">Total Amount (Incl. all taxes)</p>
                                                            <p className="mb-2  "><i className="fa-solid fa-indian-rupee-sign fa-sm"></i> {totalCheckout} </p>
                                                        </div> 
                                                    </MDBCardBody>
                                                </MDBCard>
                                            </MDBCol>
                                        </MDBRow>
                                    </MDBCardBody>
                                </MDBCard>
                            </MDBCol>
                        </MDBRow>
                    </MDBContainer>
                </section> :
                <section>
                    <div className="container">
                        <div className="min-h-400 d-flex align-items-center justify-content-center">
                            <div className='text-center'>
                                <h2 className='pb-2'>Your cart is empty</h2>
                                <div className="row mb-3">
                                    <div className="offset-lg-2 offset-md-1 col-lg-8 col-md-10 col-12">
                                        <p >Add your favourite items to your Cart to review and add them to your cart anytime!</p>
                                    </div>
                                </div>
                                <Link to="/" className="emptyWishlistbtn text-uppercase bgPrimarySecond text-white rounded-pill px-3 py-2 border-0">
                                    CONTINUE SHOPPING
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            }

            <Footer />
        </>
    );
}


