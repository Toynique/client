import { checkoutPath } from '../../utils/checkoutSession';
import React, { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import TextField from '@mui/material/TextField';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
// import Link from '@mui/material/Link';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { Link } from 'react-router-dom';
import { loginUser } from '../../Api/api';
import { useDispatch } from 'react-redux';
import { cartdata } from '../../redux/slice/cart';
import { wishlistdata } from '../../redux/slice/wishlist';
import { adduser } from '../../redux/slice/user';

// import image/icons 
import sideBanner from '/assets/img/sidebanner.jpg'
import logoImg from '/assets/img/logo-dark.png'
import { Url } from '../../url/url';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import { addressdata } from '../../redux/slice/address';


const defaultTheme = createTheme();

export default function LogIn() {

  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [isLoading, setIsLoading] = useState()
  const [errMsg, setErrMsg] = useState('')
  const [loginWithOTP, setLoginWithOTP] = useState(false)
  const [sendOTP, setOTP] = useState(false)
  const [userMsg, setUserMsg] = useState("")
  // const [emailOTP, setEmailOTP] = useState('')

  const query = new URLSearchParams(window.location.search);
  const returnTo = checkoutPath(query.get('returnTo'));
  const expired = query.get('expired') === '1';

  const loginSuccess = async (resp) => { 
    const token = resp.data.token
    const userId = resp.data.responsedata._id
    let userdata = resp.data.responsedata
    userdata = JSON.stringify(userdata);
    localStorage.setItem("usertoken", token);
    localStorage.setItem("userdata", userdata);
    const locationHistory = localStorage.getItem("locationHistory")
    const previous = /^\/(?![\/\\])/.test(locationHistory || '') ? locationHistory : '/';
    navigate(returnTo || previous, { replace: true });
    dispatch(cartdata(userId))
    dispatch(wishlistdata(userId))
    dispatch(addressdata(userId))
    dispatch(adduser(resp.data.responsedata))
    setIsLoading(false)
    locationHistory ? localStorage.removeItem("locationHistory") : null;
  }


  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true)
    setErrMsg('')
    setUserMsg('')
    const data = new FormData(event.currentTarget);
    const logindata = { "input": data.get('email'), "email": data.get('email'), "password": data.get('password'), "otp": data.get('otp') }
    try {


      if (!loginWithOTP) {
        const resp = await loginUser(logindata)
        if (resp) {
          const status = resp?.status
          if (status === 203) {
            const userrespdata = resp.data
            const id = userrespdata._id
            Swal.fire({
              position: 'top-end',
              icon: 'warning',
              title: 'registation verification is pending',
              showConfirmButton: false,
              timer: 1500
            })
            setIsLoading(false)
            navigate(`/user-verification-check/${id}`)
          }
          else if (status === 200) {
            loginSuccess(resp)
          }
          else {
            setIsLoading(false)
            if (resp?.response?.status === 401) {
              const message = resp?.response?.data?.message || ''
              setErrMsg(message)
            }
          }
        }
        else {
          setIsLoading(false)
        }
      }
      else {
        if (logindata?.email && logindata?.otp) {
          const response = await axios.post(`${Url}/user/VerifyOTPWithToken`, logindata)
          setIsLoading(false)
          if (response.status === 200) {
            loginSuccess(response)
          }
          else if (response.status === 204) {
            setErrMsg('Wrong OTP ')
          }
          else {
            setErrMsg('Something server error try again later')
          }
        }
        else if (logindata?.email) {
          const response = await axios.post(`${Url}/user/createOTP`, logindata) 
          setIsLoading(false)
          setOTP(true)
          if (response.status === 200) { 
            setUserMsg(response.data.userMsg)
            toast.info("OTP Sent", { autoClose: 1500, });
          }
          else if (response.status === 202) { 
            setErrMsg(response.data.message)
          }
          else {
            setIsLoading(false)
            setErrMsg('Something server error try again later')
          }
        }
        else {
          setIsLoading(false)
          setErrMsg('Please enter an Email or Phone Number')
        }
        setIsLoading(false)
      }
    } catch (error) {
      setErrMsg(error?.response?.data?.message || "Unable to sign in. Please try again.")
      setIsLoading(false)
    }
    finally {
      setIsLoading(false)
    }

  };


  useEffect(() => {
    const token = localStorage.getItem('usertoken');
    if (!token) return;
    let active = true;
    axios.get(`${Url}/user/profile`, { headers: { Authorization: `Bearer ${token}` } })
      .then(({ data }) => {
        if (active && data?._id && localStorage.getItem('usertoken') === token) {
          localStorage.setItem('userdata', JSON.stringify(data));
          window.location.replace(returnTo || '/');
        }
      }).catch(() => {});
    return () => { active = false; };
  }, [returnTo])

  return (

    <>
      <ToastContainer />
      <section>
        <div className="row min-vh-100">
          <div className="col-md-6 col-12 sm-none">
            <div className='h-100'>
              <img src={sideBanner} className='overflow-hidden h-100 img-fluid ' alt="image" />
            </div>
          </div>
          <div className="col-md-6 col-12 bg-white">
            <div className='h-100 d-flex align-items-center'>

              <ThemeProvider theme={defaultTheme}>
                <Container component="main" maxWidth="xs" className='main-side-form'>
                  <CssBaseline />
                  <Box
                    sx={{
                      marginTop: 4,
                      marginBottom: 4,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >

                    <div className='text-center mb-4'>
                      <Link to="/">
                        <img src={logoImg} style={{ width: '185px' }} alt="image" />
                      </Link>
                    </div>
                    <Typography component="h1" variant="h5">
                      Sign in
                    </Typography>

                    {returnTo && <p role="status" className="mt-2 text-center">
                      {expired ? 'Your session expired. ' : ''}Sign in to return to {returnTo.startsWith('/order-confirmed/') ? 'your order' : 'checkout'}.
                    </p>}
                    <Box component="form"  onSubmit={event => handleSubmit(event)} noValidate sx={{ mt: 1 }}>
                      {/* <Box component="form" noValidate sx={{ mt: 1 }}> */}
                      <small className='fs-12 text-muted mb-1'>{userMsg}</small>
                      <small className='fs-12 text-danger'>{errMsg}</small>
                      <TextField
                        margin="normal"
                        required
                        fullWidth
                        id="email"
                        label={`Email  ${loginWithOTP ? " / Phone" : " Address"}`}
                        // label="Email Address"
                        name="email"
                        autoComplete="email"
                        autoFocus
                      />
                      <div className='text-end'>
                        {sendOTP && loginWithOTP ?
                          <Button
                            type="submit"
                            variant="contained"
                            disabled={isLoading}
                            sx={{ mt: 1, mb: 1 }}
                            className='bgPrimary btn-sm fs-10'
                          >
                            Resend OTP
                          </Button> : ""}
                      </div>


                      {!loginWithOTP &&
                        <TextField
                          margin="normal"
                          fullWidth
                          name="password"
                          label="Password"
                          type="password"
                          id="password"
                          autoComplete="current-password"
                        />}
                      {sendOTP && loginWithOTP &&
                        <TextField
                          margin="normal"
                          fullWidth
                          name="otp"
                          label="OTP"
                          type="number"
                          id="otp"
                        // autoComplete="current-password"
                        />}

                      <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        disabled={isLoading}
                        sx={{ mt: 3, mb: 2 }}
                        className='bgPrimary'
                      // onClick={(e)=>handleSubmit(e)}
                      >
                        {isLoading ? "Waiting..." : loginWithOTP && !sendOTP ? 'Send OTP' : "Log In"}
                      </Button>
                      <div className='text-end mb-2'>
                        {!loginWithOTP ?
                          <span className='fs-14 text-primary pointer' onClick={() => setLoginWithOTP(!loginWithOTP)}>Login with OTP</span> :
                          <span className='fs-14 text-primary pointer' onClick={() => setLoginWithOTP(!loginWithOTP)}>Login with Password</span>}
                      </div>
                      <Grid container>
                        <Grid item xs>
                          <Link to="/forgot-password" variant="body2" className='link-design me-3'>
                            Forgot password?
                          </Link>
                        </Grid>
                        <Grid item>
                          <Link to="/signup" variant="body2" className='link-design'>
                            Don't have an account? <span className='text-primary'>Sign Up </span>
                          </Link>
                        </Grid>
                      </Grid>
                    </Box>
                  </Box>
                </Container>
              </ThemeProvider>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
