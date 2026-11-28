import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ItemVisual } from './visuals.jsx';
import { money } from './api.js';

export function HeroCollage({ items }) {
  const art = useRef(null);
  const running = useRef([]);

  function stop() {
    running.current.forEach(animation => animation.cancel());
    running.current = [];
  }

  function play() {
    stop();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cards = [...art.current.querySelectorAll('.hero-showcase-card')];
    if (!cards.length) return;
    const easing = 'cubic-bezier(.23,.8,.25,1)';
    const paths = [[0, -13], [10, 8], [-9, -10], [7, 11]];
    running.current = cards.map((card, index) => {
      const [x, y] = paths[index % paths.length];
      return card.animate([
        { transform: 'translate3d(0, 0, 0) scale(1)' },
        { transform: `translate3d(${x}px, ${y}px, 0) scale(${index === 0 ? 1.012 : 1.025})` },
      ], { duration: 3600 + index * 900, delay: index * 180, direction: 'alternate', iterations: Infinity, easing });
    });
  }

  useLayoutEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const onPreference = event => { if (event.matches) stop(); };
    preference.addEventListener('change', onPreference);
    play();
    return () => {
      preference.removeEventListener('change', onPreference);
      stop();
    };
  }, []);

  return <>
    <div className="hero-visual hero-showcase" ref={art}>
      {items.length ? items.map((item, index) => <article key={item.id} className={'hero-showcase-card hero-showcase-card-' + index}>
        <div className="hero-showcase-media"><ItemVisual item={item} /><span className="hero-showcase-heart" aria-label="Available listing">♡</span></div>
        <div className="hero-showcase-copy"><span>{item.status === 'available' ? 'Available' : item.status}</span><h3>{item.title}</h3><strong>{money(item)}</strong>{item.category?.name && <small>{item.category.name}</small>}</div>
      </article>) : <div className="hero-showcase-empty" aria-live="polite"><span>Fresh campus finds</span><p>Listings will appear here.</p></div>}
      <span className="hero-float hero-float-tag"><svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="m5 17 12-12h9l5 5v9L19 31 5 17Z"/><circle cx="22" cy="14" r="1.8" fill="currentColor"/></svg><b>Great find</b></span>
      <span className="hero-float hero-float-swap"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 10h16l-4-4M26 22H10l4 4"/></svg></span>
      <span className="hero-float hero-float-dot"><i></i><i></i><i></i></span>
    </div>
    <button type="button" className="hero-replay" aria-label="Replay product showcase animation" title="Replay animation" onClick={play}>
      <span aria-hidden="true">↻</span>
    </button>
  </>;
}

export function CampusDrops({ items }) {
  const [featured, ...recent] = items;
  return <div className="hero-visual hero-drops-board">
    {featured ? <>
      <a className="hero-featured-listing" href={'/listings/' + featured.id} aria-label={'View ' + featured.title}><ItemVisual item={featured} />
        <div className="hero-featured-overlay"><span><i></i> Featured today</span><h3>{featured.title}</h3><strong>{money(featured)}</strong></div>
      </a>
      <aside className="hero-recent-listings" aria-label="Recently listed items">
        <div className="hero-recent-heading"><span><i></i> Just listed</span><b>Campus drops</b></div>
        {recent.slice(0, 3).map(item => <a className="hero-recent-row" href={'/listings/' + item.id} key={item.id} aria-label={'View ' + item.title}><ItemVisual item={item} /><div><h3>{item.title}</h3><small>{item.category?.name || 'Campus item'}</small><strong>{money(item)}</strong></div></a>)}
      </aside>
    </> : <div className="hero-showcase-empty" aria-live="polite"><span>Fresh campus finds</span><p>Listings will appear here.</p></div>}
  </div>;
}

export function CategoryRail({ category, onSelect, categories }) {
  const rail = useRef(null);
  const indicator = useRef(null);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const [scrollState, setScrollState] = useState({ start: true, end: false, overflow: false });
  const [paused, setPaused] = useState(false);

  function updateScrollState() {
    const node = rail.current;
    if (!node) return;
    const max = Math.max(0, node.scrollWidth - node.clientWidth);
    const next = { start: node.scrollLeft <= 2, end: node.scrollLeft >= max - 2, overflow: max > 2 };
    node.toggleAttribute('data-overflow', next.overflow);
    setScrollState(current => current.start === next.start && current.end === next.end && current.overflow === next.overflow ? current : next);
  }

  function placePill() {
    const node = rail.current;
    const selected = node.querySelector('button[aria-pressed="true"]');
    if (!selected) return;
    const marker = indicator.current;
    marker.style.transform = 'translate(' + selected.offsetLeft + 'px, ' + selected.offsetTop + 'px)';
    marker.style.width = selected.offsetWidth + 'px';
    marker.style.height = selected.offsetHeight + 'px';
    node.dataset.ready = '';
    updateScrollState();
  }

  useLayoutEffect(() => {
    const node = rail.current;
    const frame = requestAnimationFrame(() => { node.dataset.motion = ''; });
    const observer = new ResizeObserver(placePill);
    observer.observe(node);
    node.querySelectorAll('button').forEach(button => observer.observe(button));
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);
  useLayoutEffect(placePill, [category]);
  useEffect(() => {
    if (paused) return;
    const node = rail.current;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const canHover = matchMedia('(hover: hover) and (pointer: fine)');
    let frame;
    let previous = 0;
    let delayUntil = performance.now() + 900;
    let atEndSince = null;

    function advance(now) {
      const elapsed = previous ? Math.min(now - previous, 40) : 0;
      previous = now;
      frame = requestAnimationFrame(advance);
      if (reduced.matches || document.hidden || !node.hasAttribute('data-overflow') ||
          (canHover.matches && node.parentElement.matches(':hover')) || node.matches(':focus-within')) {
        atEndSince = null;
        return;
      }
      if (now < delayUntil) return;
      const max = node.scrollWidth - node.clientWidth;
      if (node.scrollLeft >= max - 1) {
        atEndSince ??= now;
        if (now - atEndSince > 1100) {
          node.scrollTo({ left: 0, behavior: 'smooth' });
          delayUntil = now + 850;
          atEndSince = null;
        }
        return;
      }
      node.scrollLeft = Math.min(max, node.scrollLeft + elapsed * .034);
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [paused]);
  function startDrag(event) {
    suppressClick.current = false;
    const node = event.currentTarget;
    if (event.pointerType !== 'mouse' || event.button !== 0 || !node.hasAttribute('data-overflow')) return;
    drag.current = {id:event.pointerId, x:event.clientX, scroll:node.scrollLeft, moved:false};
  }
  function moveDrag(event) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const delta = event.clientX - current.x;
    const node = event.currentTarget;
    if (!current.moved) {
      if (Math.abs(delta) < 6) return;
      current.moved = true;
      if (event.isTrusted) node.setPointerCapture(event.pointerId);
      node.dataset.dragging = '';
    }
    node.scrollLeft = current.scroll - delta;
    updateScrollState();
  }
  function finishDrag(event) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    suppressClick.current = current.moved;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  function suppressDraggedClick(event) {
    if (!suppressClick.current || event.detail === 0) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClick.current = false;
  }

  function slide(direction) {
    const node = rail.current;
    const distance = Math.max(180, Math.round(node.clientWidth * .72));
    node.scrollBy({ left: direction * distance, behavior: 'smooth' });
    window.setTimeout(updateScrollState, 260);
  }

  return <div className="category-wrap">
    <button type="button" className="category-slide category-slide-prev" aria-label="Show previous categories"
      disabled={!scrollState.overflow || scrollState.start} onClick={() => slide(-1)}><span aria-hidden="true">Previous</span></button>
    <div className="category-rail" role="group" aria-label="Campus categories" ref={rail}
      onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={finishDrag} onPointerCancel={finishDrag}
      onLostPointerCapture={finishDrag} onScroll={updateScrollState} onClickCapture={suppressDraggedClick}
      onPointerLeave={event => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) finishDrag(event);
      }}>
      <span className="category-indicator" aria-hidden="true" ref={indicator} />
      {[{ code: '', name: 'All categories' }, ...categories].map(({ code, name }) => <button type="button" key={code}
        aria-pressed={category === code} onClick={event => { onSelect(code); event.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); }}>{name}</button>)}
    </div>
    <button type="button" className="category-slide category-slide-next" aria-label="Show more categories"
      disabled={!scrollState.overflow || scrollState.end} onClick={() => slide(1)}><span aria-hidden="true">Next</span></button>
    <button type="button" className="category-auto-toggle"
      aria-label={paused ? 'Play automatic category scroll' : 'Pause automatic category scroll'}
      onClick={() => setPaused(current => !current)}>
      <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span>
    </button>
  </div>;
}

const pointfex = 'https://pointfex.com/';

export function Footer() {
  const help = useRef(null);
  const about = useRef(null);

  return <>
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-branding">
          <span className="footer-kicker">The campus exchange</span>
        <span className="footer-brand">UniCircle · <a className="company-link" href={pointfex} target="_blank" rel="noopener noreferrer">
          by Pointfex <span aria-hidden="true">↗</span>
        </a></span>
          <p>Useful things deserve another semester.</p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <a href="/marketplace">Marketplace</a>
          <a href="/post">Post an item</a>
          <a href="/activity">My Activity</a>
          <button type="button" className="footer-link" onClick={() => help.current.showModal()}>Help</button>
          <button type="button" className="footer-link" onClick={() => about.current.showModal()}>About</button>
        </nav>
      </div>
    </footer>
    <dialog className="footer-dialog" ref={help} aria-labelledby="footer-help-title">
      <h2 id="footer-help-title">How it works</h2>
      <p>Request an item and check pickup details in My Activity once the owner accepts.</p>
      <a href="/marketplace" onClick={() => help.current.close()}>Browse listings</a>
      <form method="dialog"><button>Close</button></form>
    </dialog>
    <dialog className="footer-dialog" ref={about} aria-labelledby="footer-about-title">
      <h2 id="footer-about-title">About UniCircle</h2>
      <p>A marketplace for verified university members.</p>
      <a href={pointfex} target="_blank" rel="noopener noreferrer">Visit Pointfex</a>
      <form method="dialog"><button>Close</button></form>
    </dialog>
  </>;
}
