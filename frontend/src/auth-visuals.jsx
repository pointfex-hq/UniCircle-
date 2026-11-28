import React from 'react';

function Bag() {
  return <svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M16 23h32l3 29H13l3-29Z" fill="currentColor" opacity=".16"/><path d="M16 23h32l3 29H13l3-29Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/><path d="M24 25v-5a8 8 0 0 1 16 0v5" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg>;
}
function Tag() {
  return <svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="m12 30 18-18h17l9 9v17L38 56 12 30Z" fill="currentColor" opacity=".16"/><path d="m12 30 18-18h17l9 9v17L38 56 12 30Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/><circle cx="39" cy="25" r="3" fill="currentColor"/></svg>;
}
function Parcel() {
  return <svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="m12 23 20-11 20 11v22L32 56 12 45V23Z" fill="currentColor" opacity=".16"/><path d="m12 23 20-11 20 11v22L32 56 12 45V23Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/><path d="m12 23 20 11 20-11M32 34v22" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/></svg>;
}

export function AuthVisuals({ registration }) {
  return <>
    <div className="auth-brand-lockup">
      <span className="auth-brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="9" cy="12" r="5" /><circle cx="15" cy="12" r="5" /></svg></span>
      <span>Uni<strong>Circle</strong></span>
    </div>
    <p className="auth-eyebrow">Campus marketplace</p>
    <h2>{registration ? 'Your next great find is closer than you think.' : 'Buy, sell, and share—right on campus.'}</h2>
    <p className="auth-intro-copy">{registration ? 'Join a verified student community built around useful finds and better second lives.' : 'A trusted space for the things your campus community needs next.'}</p>
    <div className="auth-market-graphics" aria-hidden="true">
      <span className="auth-object auth-object-bag"><Bag /></span>
      <span className="auth-object auth-object-tag"><Tag /></span>
      <span className="auth-object auth-object-parcel"><Parcel /></span>
      <span className="auth-object auth-object-swap">⇄</span>
      <span className="auth-mini-listing"><i></i><b>Campus find</b><small>Ready to pass on</small></span>
    </div>
  </>;
}
