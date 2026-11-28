import React, { useEffect, useState } from 'react';
import { api } from './api.js';
import { Field, State, formValues, useOperation, useResource } from './ui.jsx';
import { AuthVisuals } from './auth-visuals.jsx';

const titles = {
  '/signin': 'Sign in', '/register': 'Create an account', '/verify-email': 'Verify email',
  '/forgot-password': 'Forgot password', '/reset-password': 'Reset password', '/status': 'Verification status',
};

const authDescriptions = {
  '/signin': 'Welcome back. Your campus marketplace is ready when you are.',
  '/register': 'Create a verified account and start discovering useful campus finds.',
};

function SlidingCredentials({ registration, onSession, navigate }) {
  const op = useOperation();
  const [signIn, setSignIn] = useState({ universityEmail: '', password: '' });
  const [join, setJoin] = useState({ fullName: '', displayName: '', universityEmail: '', password: '' });
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showJoinPassword, setShowJoinPassword] = useState(false);
  const active = registration ? 'join' : 'signin';
  const update = (setter, field) => event => setter(current => ({ ...current, [field]: event.target.value }));
  const signInSubmit = event => {
    event.preventDefault();
    op.run(async () => {
      const result = await api('/auth/login', { method: 'POST', body: {
        universityEmail: signIn.universityEmail.trim().toLowerCase(), password: signIn.password,
      } });
      onSession(result.user);
      navigate(result.user.verificationStatus === 'verified' ? '/marketplace' : '/status');
    });
  };
  const joinSubmit = event => {
    event.preventDefault();
    op.run(async () => {
      const { emailSent } = await api('/auth/register', { method: 'POST', body: {
        fullName: join.fullName.trim(), displayName: join.displayName.trim(),
        universityEmail: join.universityEmail.trim().toLowerCase(), password: join.password,
      } });
      navigate('/signin', emailSent ? 'Check your university email for a verification link.' : 'Account created. Sign in to request another verification link.');
    });
  };
  return <div className="auth-main sliding-auth-main" data-active={active}>
    <nav className="auth-tabs sliding-tabs" aria-label="Account">
      <span className="sliding-tab-indicator" aria-hidden="true" />
      <a href="/signin" aria-current={!registration ? 'page' : undefined}>Sign in</a>
      <a href="/register" aria-current={registration ? 'page' : undefined}>Join UniCircle</a>
    </nav>
    <div className="auth-form-window">
      <div className="auth-form-track">
        <section className="auth-form-panel" aria-hidden={registration} inert={registration ? '' : undefined}>
          <div className="auth-form-heading"><h1>Welcome back</h1><p>Sign in to continue exploring campus finds.</p></div>
          {op.feedback}
          <form onSubmit={signInSubmit}>
            <Field name="universityEmail" label="University email" error={op.error} type="email" placeholder="name@seu.edu.bd" autoComplete="username" value={signIn.universityEmail} onChange={update(setSignIn, 'universityEmail')} required />
            <div className="auth-password-field"><Field name="password" label="Password" error={op.error} type={showSignInPassword ? 'text' : 'password'} autoComplete="current-password" value={signIn.password} onChange={update(setSignIn, 'password')} required /><button type="button" className="password-toggle" onClick={() => setShowSignInPassword(current => !current)} aria-label={showSignInPassword ? 'Hide password' : 'Show password'}>{showSignInPassword ? 'Hide' : 'Show'}</button></div>
            <button disabled={op.busy}>{op.busy ? 'Signing in…' : 'Sign in'}</button>
          </form>
          <a className="auth-recovery-link" href="/forgot-password">Forgot password?</a>
        </section>
        <section className="auth-form-panel" aria-hidden={!registration} inert={!registration ? '' : undefined}>
          <div className="auth-form-heading"><h1>Join UniCircle</h1><p>Create your verified campus marketplace account.</p></div>
          {op.feedback}
          <form onSubmit={joinSubmit}>
            <Field name="fullName" label="Full name" error={op.error} autoComplete="name" value={join.fullName} onChange={update(setJoin, 'fullName')} required maxLength={100} />
            <Field name="displayName" label="Display name" error={op.error} value={join.displayName} onChange={update(setJoin, 'displayName')} required minLength={2} maxLength={50} />
            <Field name="universityEmail" label="University email" error={op.error} type="email" placeholder="name@seu.edu.bd" autoComplete="username" value={join.universityEmail} onChange={update(setJoin, 'universityEmail')} required />
            <div className="auth-password-field"><Field name="password" label="Password" error={op.error} type={showJoinPassword ? 'text' : 'password'} autoComplete="new-password" value={join.password} onChange={update(setJoin, 'password')} minLength={8} required /><button type="button" className="password-toggle" onClick={() => setShowJoinPassword(current => !current)} aria-label={showJoinPassword ? 'Hide password' : 'Show password'}>{showJoinPassword ? 'Hide' : 'Show'}</button></div>
            <button disabled={op.busy}>{op.busy ? 'Creating account…' : 'Join UniCircle'}</button>
          </form>
        </section>
      </div>
    </div>
  </div>;
}

export function Account({ path, token, user, onSession, navigate }) {
  const op = useOperation();
  const registration = path === '/register';
  const reset = path === '/reset-password';
  const verify = path === '/verify-email';
  const forgot = path === '/forgot-password';
  const status = path === '/status';
  const profile = path === '/account';
  const verification = useResource(status && user ? '/verification/status' : null);
  useEffect(() => {
    if (verification.data?.verificationStatus === 'verified') onSession({ ...user, verificationStatus: 'verified' });
  }, [verification.data]);
  function submit(event) {
    event.preventDefault();
    const form = formValues(event);
    op.run(async () => {
      if (profile) {
        try { await api('/auth/logout', { method: 'POST' }); }
        catch (error) { if (error.status !== 401) throw error; }
        onSession(null);
        navigate('/signin');
      } else if (verify) {
        await api('/auth/verify-email', { method: 'POST', body: { token } });
        if (user) {
          const { user: current } = await api('/auth/me');
          onSession(current);
          navigate('/marketplace');
        } else navigate('/signin', 'Email verified. You can sign in now.');
      } else if (reset) {
        await api('/auth/reset-password', { method: 'POST', body: { token, newPassword: form.newPassword } });
        onSession(null);
        navigate('/signin', 'Password updated. Please sign in again.');
      } else if (status || forgot) {
        await api(status ? '/auth/resend-verification' : '/auth/forgot-password', {
          method: 'POST', body: { universityEmail: (status ? user.universityEmail : form.universityEmail).trim().toLowerCase() },
        });
        if (status) verification.reload();
      } else if (registration) {
        const { emailSent } = await api('/auth/register', { method: 'POST', body: {
          fullName: form.fullName.trim(), displayName: form.displayName.trim(),
          universityEmail: form.universityEmail.trim().toLowerCase(), password: form.password,
        } });
        navigate('/signin', emailSent ? 'Check your university email for a verification link.' : 'Account created. Sign in to request another verification link.');
      } else {
        const result = await api('/auth/login', { method: 'POST', body: {
          universityEmail: form.universityEmail.trim().toLowerCase(), password: form.password,
        } });
        onSession(result.user);
        navigate(result.user.verificationStatus === 'verified' ? '/marketplace' : '/status');
      }
    }, forgot ? 'If the account exists, a reset email will be sent.' : status ? 'If eligible, a verification email will be sent.' : '');
  }

  if (path === '/signin' || path === '/register') return <section className="auth-layout sliding-auth-layout">
    <div className="auth-intro"><AuthVisuals registration={registration} /></div>
    <SlidingCredentials registration={registration} onSession={onSession} navigate={navigate} />
  </section>;

  return <section className="auth-layout">
    <div className="auth-intro"><AuthVisuals registration={registration} /></div>
    <div className="auth-main">
      {!user && <nav className="auth-tabs" aria-label="Account"><a href="/signin">Sign in</a><a href="/register">Join UniCircle</a></nav>}
      <div className="auth-form-heading"><h1>{profile ? 'Your account' : registration ? 'Join UniCircle' : titles[path]}</h1>
        {authDescriptions[path] && <p>{authDescriptions[path]}</p>}</div>
      {status && <p>Verification links expire after 60 minutes. You can request up to five links per hour.</p>}
      {(status || profile) && <p>{user?.universityEmail}</p>}
      {(reset || verify) && !token && <p role="alert">This link is missing a token. Request a new link.</p>}
      {op.feedback}
      <form onSubmit={submit}>
        {registration && <>
          <Field name="fullName" label="Full name" error={op.error} required maxLength={100} autoComplete="name" />
          <Field name="displayName" label="Display name" error={op.error} required minLength={2} maxLength={50} />
        </>}
        {!profile && !status && !verify && !reset && <Field name="universityEmail" label="University email" error={op.error} type="email"
          placeholder="name@seu.edu.bd" autoComplete="username" required />}
        {(registration || path === '/signin' || reset) && <Field name={reset ? 'newPassword' : 'password'} label={reset ? 'New password' : 'Password'}
          error={op.error} type="password" minLength={path === '/signin' ? undefined : 8}
          autoComplete={path === '/signin' ? 'current-password' : 'new-password'} required />}
        {status ? <State resource={verification}>{data =>
          <button disabled={op.busy || !data.canResend}>Resend verification email</button>
        }</State> : <button disabled={op.busy || ((reset || verify) && !token)}>
          {profile ? 'Sign out' : forgot ? 'Send reset link' : reset ? 'Update password' : titles[path]}
        </button>}
      </form>
      {status && <button className="quiet" disabled={op.busy} onClick={() => op.run(async () => {
        try { await api('/auth/logout', { method: 'POST' }); }
        catch (error) { if (error.status !== 401) throw error; }
        onSession(null);
        navigate('/signin');
      })}>Sign out</button>}
      {path === '/signin' && <a href="/forgot-password">Forgot password?</a>}
      {reset && <a href="/forgot-password">Request a new reset link</a>}
      {verify && <a href={user ? '/status' : '/signin'}>Request a new verification link</a>}
    </div>
  </section>;
}
