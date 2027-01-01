import React, { useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Url } from '../../url/url';

export default function VerifyAccountGmail() {
    const { id } = useParams();
    const [params] = useSearchParams();
    const token = params.get('token');
    const navigate = useNavigate();
    const busy = useRef(false);
    const [status, setStatus] = useState('idle');
    const valid = /^[a-f0-9]{24}$/i.test(id || '') && /^[a-f0-9]{64}$/.test(token || '');
    async function verify() {
        if (!valid || busy.current || status === 'success') return;
        busy.current = true;
        setStatus('loading');
        try {
            await axios.post(`${Url}/user/verify-account/${id}`, { token }, { timeout: 15000 });
            setStatus('success');
        } catch (error) {
            setStatus(error.response?.status === 400 ? 'expired' : 'error');
        } finally {
            busy.current = false;
        }
    }
    return (
        <section className="min-vh-100 d-flex align-items-center justify-content-center px-3" style={{background:'#faf7f2'}}>
            <div className="card border-0 shadow-sm p-4 p-md-5 text-center" style={{maxWidth:460,width:'100%',borderRadius:20}}>
                <p className="text-uppercase small mb-3" style={{letterSpacing:3,color:'#806544'}}>Toynique<sup className="tn-tm">™</sup></p>
                <h1 className="h3 mb-3">{status === 'success' ? 'Email verified' : 'Verify your email'}</h1>
                <p role="status" className="text-muted mb-4">
                    {status === 'success' ? 'Your account is ready. Sign in to continue.'
                    : !valid || status === 'expired' ? 'This link is incomplete, expired or already used. Please request a new verification email.'
                    : status === 'error' ? 'Verification is temporarily unavailable. Please try again.'
                    : <>Confirm your email address to complete your Toynique<sup className="tn-tm">™</sup> account.</>}
                </p>
                {valid && status !== 'success' && status !== 'expired' && (
                    <button type="button" className="btn py-3 text-white" style={{background:'#30251e'}} disabled={status === 'loading'} onClick={verify}>
                        {status === 'loading' ? 'Verifying…' : 'Verify email'}
                    </button>
                )}
                <button type="button" className="btn btn-link mt-3" style={{color:'#806544'}} onClick={()=>navigate('/login',{replace:true})}>
                    {status === 'success' ? 'Sign in' : 'Back to sign in'}
                </button>
            </div>
        </section>
    );
}
