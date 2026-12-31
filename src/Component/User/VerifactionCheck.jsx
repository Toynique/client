import React, {useEffect, useState} from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { resendVerifyMail, userVerifyCheck } from '../../Api/api';
import './Forgot.css';

import sideBanner from '/assets/img/sidebanner.jpg'
import logoImg from '/assets/img/logo-dark.png'

const VerifactionCheck = ()=>{ 
    const [, setVerifyCheck] = useState()
    const {id} = useParams() 
    const navigate = useNavigate()


    const resendmail = (id)=>{
        resendVerifyMail(id)
        checkfunc(id)
    }

    const checkfunc = async (id)=>{
        try {
            const data = await userVerifyCheck(id)
            setVerifyCheck(data)
            if (data?.isVerify) navigate('/login')
        } catch { /* the page still explains what to do */ }
    }
    useEffect(()=>{
        checkfunc(id)
    }, [id])
  return (
    <main className="tn-recovery tn-lux">
        <aside className="tn-recovery__visual"><img src={sideBanner} alt="Toynique Cradle Cuddlers gift boxes" /><p>Soft friends with stories to tell.</p></aside>
        <section className="tn-recovery__panel">
          <div className="tn-recovery__content">
            <Link to="/" className="tn-lux-back">← Back to shop</Link>
            <Link to="/" className="tn-recovery__brand"><img src={logoImg} alt="Toynique" /></Link>
            <h1>Check your email</h1>
            <p className="tn-recovery__intro">We have sent you a verification link. Click it to activate your account. If it has not arrived, look in your spam folder or send it again.</p>
            <button type="button" className="tn-recovery__primary" onClick={() => resendmail(id)}>Send the email again</button>
            <Link to="/login" className="tn-recovery__back">← Back to log in</Link>
          </div>
        </section>
    </main>
  );
}

export default VerifactionCheck
