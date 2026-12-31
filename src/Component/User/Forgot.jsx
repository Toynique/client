import { passwordError } from '../../utils/customerPassword';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Url } from '../../url/url';
import sideBanner from '/assets/img/sidebanner.jpg';
import PasswordChecks from './PasswordChecks';
import logoImg from '/assets/img/logo-dark.png';
import './Forgot.css';

const recoveryUrl = Url.replace(/\/$/, '') + '/user/password-recovery';
const errorMessage = (error, action) => {
  const status = error?.response?.status;
  if (status === 429) return 'Too many attempts. Please wait before trying again.';
  if (action === 'reset' && status === 400) return 'The code is incorrect, expired or exhausted. Request a new code if needed.';
  return 'We could not complete your request. Please try again shortly.';
};

export default function Forgot() {
  const [stage, setStage] = useState('email');
  const [email, setEmail] = useState('');
  const [requestId, setRequestId] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [resendAt, setResendAt] = useState(0);
  const [clock, setClock] = useState(Date.now());
  const remaining = Math.max(0, Math.ceil((resendAt - clock) / 1000));

  useEffect(() => {
    if (!resendAt) return undefined;
    const tick = setInterval(() => {
      const now = Date.now();
      setClock(now);
      if (now >= resendAt) clearInterval(tick);
    }, 1000);
    return () => clearInterval(tick);
  }, [resendAt]);

  async function requestCode() {
    if (busy || remaining > 0) return;
    setError('');
    setBusy(true);
    try {
      const { data } = await axios.post(recoveryUrl + '/request', { email: email.trim() }, { timeout: 15000 });
      if (typeof data?.requestId !== 'string' || !/^[0-9a-f-]{36}$/.test(data.requestId)) throw new Error('Unexpected recovery response');
      setRequestId(data.requestId);
      setCode('');
      setPassword('');
      setConfirm('');
      setVisible(false);
      const now = Date.now();
      setClock(now);
      setResendAt(now + 60000);
      setStage('code');
    } catch (err) {
      setError(errorMessage(err, 'request'));
      if (err?.response?.status === 429) {
        const now = Date.now();
        setClock(now);
        setResendAt(now + 60000);
      }
    } finally { setBusy(false); }
  }

  async function reset(event) {
    event.preventDefault();
    if (busy) return;
    setError('');
    if (!/^\d{6}$/.test(code)) return setError('Enter the six-digit code from your email.');
    const issue = passwordError(password);
    if (issue) return setError(issue);
    if (password !== confirm) return setError('Your passwords do not match.');
    setBusy(true);
    try {
      const result = await axios.post(recoveryUrl + '/reset', { email: email.trim(), requestId, code, password }, { timeout: 15000 });
      if (result.status !== 200 || result.data?.success !== true) throw new Error('Unexpected reset response');
      try {
        localStorage.removeItem('usertoken');
        localStorage.removeItem('userdata');
      } catch { /* The server has already revoked previous sessions. */ }
      setPassword('');
      setConfirm('');
      setCode('');
      setRequestId('');
      setResendAt(0);
      setStage('success');
    } catch (err) { setError(errorMessage(err, 'reset')); }
    finally { setBusy(false); }
  }

  function changeEmail() {
    setStage('email');
    setRequestId('');
    setCode('');
    setPassword('');
    setConfirm('');
    setVisible(false);
    setError('');
    setResendAt(0);
  }

  return (
    <main className="tn-recovery tn-lux">
      <aside className="tn-recovery__visual"><img src={sideBanner} alt="Toynique Cradle Cuddlers gift boxes" /><p>Soft friends with stories to tell.</p></aside>
      <section className="tn-recovery__panel" aria-labelledby="recovery-title">
        <div className="tn-recovery__content">
          <Link to="/" className="tn-lux-back">← Back to shop</Link>
          <Link to="/" className="tn-recovery__brand"><img src={logoImg} alt="Toynique" /></Link>
          <h1 id="recovery-title">{stage === 'success' ? 'Password updated' : stage === 'code' ? 'Reset your password' : 'Forgot your password?'}</h1>
          {stage === 'email' && <>
            <p className="tn-recovery__intro">Enter the email associated with your account. We’ll send a secure verification code to help you get back in.</p>
            <form onSubmit={event => { event.preventDefault(); requestCode(); }} aria-busy={busy}>
              <label htmlFor="recovery-email">Email address</label>
              <input id="recovery-email" type="email" autoComplete="email" maxLength={254} required value={email} onChange={event => setEmail(event.target.value)} disabled={busy} placeholder="you@example.com" />
              {error && <p className="tn-recovery__error" role="alert">{error}</p>}
              <button className="tn-recovery__primary" disabled={busy || remaining > 0} type="submit">{busy ? 'Sending…' : remaining > 0 ? 'Try again in ' + remaining + 's' : 'Send OTP'}</button>
            </form>
          </>}
          {stage === 'code' && <>
            <p className="tn-recovery__intro">If an eligible account exists, a six-digit code will be sent to <strong>{email}</strong>. Check your inbox and spam folder. The code is valid for 10 minutes.</p>
            <form onSubmit={reset} aria-busy={busy}>
              <label htmlFor="recovery-code">Verification code</label>
              <input id="recovery-code" className="tn-recovery__code" type="text" inputMode="numeric" autoComplete="one-time-code" autoFocus pattern="[0-9]{6}" maxLength={6} required value={code} disabled={busy} onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" />
              <label htmlFor="recovery-new">New password</label>
              <input id="recovery-new" type={visible ? 'text' : 'password'} autoComplete="new-password" required value={password} disabled={busy} onChange={event => setPassword(event.target.value)} aria-describedby="recovery-password-rule" />
              <PasswordChecks id="recovery-password-rule" password={password} />
              <label htmlFor="recovery-confirm">Confirm new password</label>
              <input id="recovery-confirm" type={visible ? 'text' : 'password'} autoComplete="new-password" required value={confirm} disabled={busy} onChange={event => setConfirm(event.target.value)} />
              {confirm && <p className={password === confirm ? 'tn-checks__match is-met' : 'tn-checks__match'} aria-live="polite">{password === confirm ? '✓ Passwords match' : 'Passwords do not match yet'}</p>}
              <label className="tn-recovery__show"><input type="checkbox" checked={visible} disabled={busy} onChange={event => setVisible(event.target.checked)} /> Show passwords</label>
              {error && <p className="tn-recovery__error" role="alert">{error}</p>}
              <button className="tn-recovery__primary" disabled={busy} type="submit">{busy ? 'Please wait…' : 'Reset password'}</button>
            </form>
            <div className="tn-recovery__actions">
              <button type="button" disabled={busy || remaining > 0} onClick={requestCode}>{remaining > 0 ? 'Resend in ' + remaining + 's' : 'Resend code'}</button>
              <button type="button" disabled={busy} onClick={changeEmail}>Change email</button>
            </div>
          </>}
          {stage === 'success' && <>
            <p className="tn-recovery__intro" role="status">Your password has been reset. For your security, previous sessions have been signed out. Sign in with your new password.</p>
            <Link className="tn-recovery__primary" to="/login">Sign in</Link>
          </>}
          {stage !== 'success' && <Link to="/login" className="tn-recovery__back">← Back to log in</Link>}
        </div>
      </section>
    </main>
  );
}
