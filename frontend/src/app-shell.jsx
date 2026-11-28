import React from 'react';
import { Footer } from './marketplace-ui.jsx';

const icons = {
  explore: <path d="M12 3 20 12 12 21 4 12 12 3Zm0 5.1L9.1 12l2.9 3.9 2.9-3.9L12 8.1Z" />,
  post: <><path d="M12 5v14M5 12h14" /><circle cx="12" cy="12" r="9" /></>,
  activity: <><path d="M5 12h3l2-5 4 10 2-5h3" /><path d="M4 5v14h16" /></>,
  profile: <><circle cx="12" cy="8" r="3.5" /><path d="M5.5 20c.7-3.3 3-5 6.5-5s5.8 1.7 6.5 5" /></>,
  admin: <><path d="M12 3 20 7v5c0 4.2-3 7.2-8 9-5-1.8-8-4.8-8-9V7l8-4Z" /><path d="m9 12 2 2 4-4" /></>,
};

function Icon({ name }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}

export function AppShell({ children, path, user, verified, home, compactAuth = false }) {
  const links = [['/marketplace', 'Explore', 'explore'], ['/post', 'Sell', 'post'], ['/activity', 'Activity', 'activity']];
  if (user?.role === 'admin') links.push(['/admin/domains', 'Admin', 'admin']);
  const isCurrent = href => path === href || (href === '/admin/domains' && path.startsWith('/admin/'));
  return <div className={'app-frame' + (compactAuth ? ' auth-frame' : '')}>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header"><div className="site-header-inner">
      <a className="brand" href={home} aria-label="UniCircle home"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="9" cy="12" r="5" /><circle cx="15" cy="12" r="5" /></svg></span><span className="brand-name">Uni<strong>Circle</strong></span><span className="brand-context">Campus marketplace</span></a>
      {verified && <nav className="primary-nav" aria-label="Primary navigation">{links.map(([href, label, icon]) => <a href={href} key={href} aria-current={isCurrent(href) ? 'page' : undefined}><Icon name={icon} /><span>{label}</span></a>)}</nav>}
      <div className="account-links">{user ? <a className="account-link profile-link" href={verified ? '/account' : '/status'}><Icon name="profile" /><span>{verified ? 'Profile' : 'Verification'}</span></a> : <div className="guest-actions"><a className="account-link guest-signin" href="/signin">Sign in</a><a className="account-link account-cta" href="/register"><span>Join UniCircle</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h13M14 7l5 5-5 5" /></svg></a></div>}</div>
    </div></header>
    <main id="main" className="shell" tabIndex={-1}>{children}</main>
    {!compactAuth && <Footer />}
    {verified && <nav className="mobile-nav" aria-label="Mobile navigation">{links.filter(([href]) => href !== '/admin/domains').map(([href, label, icon]) => <a href={href} key={href} aria-current={isCurrent(href) ? 'page' : undefined}><Icon name={icon} /><span>{label}</span></a>)}<a href="/account" aria-current={path === '/account' ? 'page' : undefined}><Icon name="profile" /><span>Profile</span></a></nav>}
  </div>;
}
