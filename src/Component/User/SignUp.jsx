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

import { useNavigate } from "react-router-dom"; 
import axios from "axios";
// import Swal from 'sweetalert2'; 
import { emailProblem, phoneProblem } from '../../utils/signupCheck';
import { Url } from "../../url/url" ;

import sideBanner from '/assets/img/sidebanner.jpg'  
import './Forgot.css';
import './passwordChecks.css';
import PasswordChecks from './PasswordChecks';
import logoImg from '/assets/img/logo-dark.png'


const SignUp = ()=>{  
  const navigate = useNavigate()
  const [errMsg, setErrMsg] = useState('')

  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const sending = useRef(false)
  const [entered, setEntered] = useState({ email: '', phone: '' })
  const [left, setLeft] = useState({})
  // a field turns red once you leave it, or at once for a comma or space in the email
  const emailError = entered.email && (left.email || /[,;\s]/.test(entered.email.trim())) ? emailProblem(entered.email) : ''
  const phoneError = entered.phone && (left.phone || /[^\d+\s-]/.test(entered.phone)) ? phoneProblem(entered.phone) : ''
  const watch = name => ({
    onChange: event => setEntered(value => ({ ...value, [name]: event.target.value })),
    onBlur: () => setLeft(value => ({ ...value, [name]: true }))
  })
  const handleSubmit = async(event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const dataObj ={
      email: data.get("email"),
      phone: data.get("phone"),
      name: data.get("name"),
      password: data.get("password"),
      isVerify : 0
    }; 
    const {name, email, phone, password} = dataObj
    if (sending.current) return;
    setErrMsg('')
    const issue = !(name && email && phone && password) ? 'Please fill in all four fields.'
      : emailProblem(email) || phoneProblem(phone) || passwordError(password);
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
        <aside className="tn-recovery__visual"><img src={sideBanner} alt="Toynique Cradle Cuddlers gift boxes" /><p>Soft friends with stories to tell.</p></aside>
        <section className="tn-recovery__panel">
          <div className="tn-recovery__content">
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
                      <Link>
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
                          {errMsg && <p role="alert" className="tn-auth-error">{errMsg}</p>}
                        </Grid>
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
                        <Grid item xs={12}>
                          <TextField
                            {...watch('phone')}
                            error={Boolean(phoneError)} helperText={phoneError}
                            required
                            fullWidth
                            id="phone"
                            label="Mobile No."
                            name="phone"
                            autoComplete="phone"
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
                      <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        disabled={busy}
                        sx={{ mt: 3, mb: 2 }}
                      >
                        {busy ? 'Creating your account…' : 'Sign Up'}
                      </Button>
                      <div className="d-flex justify-content-center mb-2">
                        <Link className="btn tn-lux-google d-flex align-items-center" onClick={
                          ()=>googleSignup()}> 
                        <i className="fa-brands fa-google pe-2 fa-sm"></i>
                        <span className="fs-12"> Sign up with google </span>
                        </Link>
                      </div>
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
