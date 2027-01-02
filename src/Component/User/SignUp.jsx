import { passwordError } from '../../utils/customerPassword';
import React, {useEffect, useRef, useState} from "react"; 
import Button from "@mui/material/Button";
import CssBaseline from "@mui/material/CssBaseline";
import TextField from "@mui/material/TextField"; 
// import Link from '@mui/material/Link';
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import { ThemeProvider } from '@mui/material/styles';
import defaultTheme from '../../muiTheme';
import { Link } from "react-router-dom"; 
import GoogleButton from './GoogleButton'

import { useNavigate } from "react-router-dom"; 
import axios from "axios";
// import Swal from 'sweetalert2'; 
import { emailProblem, phoneProblem } from '../../utils/signupCheck';
import { Url } from "../../url/url" ;

import AuthArt from './AuthArt'
import './Forgot.css';
import './passwordChecks.css';
import PasswordChecks from './PasswordChecks';
import { fullNumber } from '../../utils/dialCodes';
import { DIAL } from '../../utils/countryDial';
import logoImg from '/assets/img/logo-dark.png'


const takenText = {
  email: 'This email is already registered. Please sign in, or use Forgot password.',
  phone: 'This mobile number is already registered. Please sign in to that account.'
}

const SignUp = ()=>{  
  const navigate = useNavigate()
  const [errMsg, setErrMsg] = useState('')

  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const sending = useRef(false)
  const [entered, setEntered] = useState({ email: '', phone: '' })
  const [left, setLeft] = useState({})
  const [dial, setDial] = useState('IN')
  const [mobile, setMobile] = useState('')
  const [taken, setTaken] = useState({})
  // once a box holds a well-formed value, ask the server whether it is already registered
  const askTaken = async (name, value) => {
    try {
      const { data } = await axios.post(`${Url}/user/add/check`, { [name]: value })
      setTaken(found => ({ ...found, [name]: data[name] ? value : '' }))
    } catch { /* Sign Up still checks on the server */ }
  }
  useEffect(() => {
    if (!entered.email || emailProblem(entered.email)) return
    const timer = setTimeout(() => askTaken('email', entered.email), 600)
    return () => clearTimeout(timer)
  }, [entered.email])
  useEffect(() => {
    if (!entered.phone || phoneProblem(entered.phone)) return
    const timer = setTimeout(() => askTaken('phone', entered.phone), 600)
    return () => clearTimeout(timer)
  }, [entered.phone])
  // a field turns red once you leave it, or at once for a character no address or number has
  const formatError = {
    email: entered.email && (left.email || /[^A-Za-z0-9@._+-]/.test(entered.email.trim())) ? emailProblem(entered.email) : '',
    phone: entered.phone && (left.phone || /[^\d+\s-]/.test(entered.phone)) ? phoneProblem(entered.phone) : ''
  }
  const emailError = formatError.email || (taken.email && taken.email === entered.email ? takenText.email : '')
  const phoneError = formatError.phone || (taken.phone && taken.phone === entered.phone ? takenText.phone : '')
  const watch = name => ({
    onChange: event => setEntered(value => ({ ...value, [name]: event.target.value })),
    onBlur: () => setLeft(value => ({ ...value, [name]: true }))
  })
  const handleSubmit = async(event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const dataObj ={
      email: data.get("email"),
      phone: fullNumber(DIAL, dial, data.get("phone")),
      name: data.get("name"),
      password: data.get("password"),
      isVerify : 0
    }; 
    const {name, email, phone, password} = dataObj
    if (sending.current) return;
    setErrMsg('')
    const issue = !(name && email && phone && password) ? 'Please fill in all four fields.'
      : emailProblem(email) || phoneProblem(phone) || emailError || phoneError || passwordError(password);
    if (issue) return setErrMsg(issue);
    sending.current = true
    setBusy(true)
    try {
      const { data: created } = await axios.post(`${Url}/user/add`, { ...dataObj, email: email.trim() })
      navigate(`/user-verification-check/${created._id}`)
    }
    catch (error) {
      setErrMsg(error?.response?.data?.message || 'We could not create your account. Please try again.')
    }
    finally {
      sending.current = false
      setBusy(false)
    }
  };

  const auth = localStorage.getItem('usertoken')
  useEffect(()=>{
      if(auth){
          navigate('/')
      }
  })
  return (
    <>
    {!auth ?
      <main className="tn-recovery tn-lux">
        <AuthArt />
        <section className="tn-recovery__panel">
          <div className="tn-recovery__content">
            <Link to="/" className="tn-lux-back">← Back to shop</Link>
            <ThemeProvider theme={defaultTheme}>
                <Container
                  component="main"
                  maxWidth="xs"
                  className="main-side-form"
                >
                  <CssBaseline />
                  <Box
                    sx={{
                      marginTop: 8,
                      marginBottom: 8,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                    }}
                  >
                    <div className="text-center mb-4">
                      <Link to="/">
                        <img
                          src={logoImg}
                          style={{ width: "185px" }}
                          alt="image"
                        />
                      </Link>
                    </div>
                    <Typography component="h1" variant="h5">
                      Sign up
                    </Typography>
                    <Box
                      component="form"
                      noValidate
                      onSubmit={handleSubmit}
                      sx={{ mt: 3 }}
                    >
                      <Grid container spacing={2}> 
                        <Grid item xs={12}>
                          <TextField
                            autoComplete="given-name"
                            name="name"
                            required
                            fullWidth
                            id="name"
                            label="Name"
                            autoFocus
                          />
                        </Grid> 
                        <Grid item xs={12}>
                          <TextField
                            {...watch('email')}
                            error={Boolean(emailError)} helperText={emailError}
                            required
                            fullWidth
                            id="email"
                            label="Email Address"
                            name="email"
                            autoComplete="email"
                          />
                        </Grid>
                        <Grid item xs={5} sm={4}>
                          <TextField
                            select fullWidth id="dial" label="Code" value={dial}
                            SelectProps={{ native: true }} inputProps={{ 'aria-label': 'Country code' }}
                            onChange={event => {
                              const country = event.target.value
                              setDial(country)
                              setEntered(value => ({ ...value, phone: fullNumber(DIAL, country, mobile) }))
                            }}
                          >
                            {DIAL.map(([country, , code, name]) => <option key={country} value={country}>+{code} {name}</option>)}
                          </TextField>
                        </Grid>
                        <Grid item xs={7} sm={8}>
                          <TextField
                            value={mobile}
                            onChange={event => {
                              setMobile(event.target.value)
                              setEntered(value => ({ ...value, phone: fullNumber(DIAL, dial, event.target.value) }))
                            }}
                            onBlur={() => setLeft(value => ({ ...value, phone: true }))}
                            error={Boolean(phoneError)} helperText={phoneError}
                            required
                            fullWidth
                            id="phone"
                            label="Mobile No."
                            name="phone"
                            type="tel" autoComplete="tel-national"
                          />
                        </Grid>
                        <Grid item xs={12}>
                          <TextField
                            required
                            fullWidth
                            name="password"
                            label="Password" onChange={event => setTyped(event.target.value)}
                            type="password"
                            id="password"
                            autoComplete="new-password"
                          />
                          <PasswordChecks password={typed} />
                        </Grid>
                      </Grid>
                      {errMsg && <p role="alert" className="tn-auth-error" style={{ marginTop: 16 }}>{errMsg}</p>}
                      <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        disabled={busy}
                        sx={{ mt: 3, mb: 2 }}
                      >
                        {busy ? 'Creating your account…' : 'Sign Up'}
                      </Button>
                      <GoogleButton text="signup_with" onSuccess={({ data }) => {
                        localStorage.setItem('usertoken', data.token)
                        localStorage.setItem('userdata', JSON.stringify(data.responsedata))
                        window.location.replace('/')
                      }} />
                      <Grid container justifyContent="flex-end">
                        <Grid item>
                          <Link
                            to="/login"
                            variant="body2"
                            className="link-design"
                          >
                            Already have an account? Sign in
                          </Link>
                        </Grid>
                      </Grid>
                    </Box>
                  </Box>
                </Container>
              </ThemeProvider>
          </div>
        </section>
      </main> 
      : null }
    </>
  );
}
export default  SignUp
