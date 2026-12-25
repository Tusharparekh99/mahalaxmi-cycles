import React, { useEffect, useRef, useState } from 'react';
import { BicycleLoaderSvg, IntroRevealSvg } from './SvgArt';
import { useApp } from '../context/AppContext';

export function IntroOverlay() {
  const [hidden, setHidden] = useState(() => !!sessionStorage.getItem('mlc_intro_seen'));
  const [docking, setDocking] = useState(false);
  const [dockStyle, setDockStyle] = useState(null);
  const [fading, setFading] = useState(false);
  const stageRef = useRef(null);

  useEffect(() => {
    if (hidden) return undefined;
    let stampTimer;
    let endTimer;
    let cleanStampTimer;
    const dockTimer = setTimeout(() => {
      const stageEl = stageRef.current;
      const targetEl = document.querySelector('[data-brand-target="logo"]');
      if (stageEl && targetEl) {
        const sRect = stageEl.getBoundingClientRect();
        const tRect = targetEl.getBoundingClientRect();
        if (sRect.width > 0 && tRect.width > 0) {
          const sx = sRect.left + sRect.width / 2;
          const sy = sRect.top + sRect.height / 2;
          const tx = tRect.left + tRect.width / 2;
          const ty = tRect.top + tRect.height / 2;
          const bikeDrawnWidth = sRect.width * 0.733;
          const scale = Math.max(0.1, Math.min(0.5, tRect.width / bikeDrawnWidth));
          setDockStyle({
            transform: `translate3d(${(tx - sx).toFixed(1)}px, ${(ty - sy).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
            opacity: 0
          });
        }
      }
      setDocking(true);
      requestAnimationFrame(() => window.dispatchEvent(new Event('scroll')));
      stampTimer = setTimeout(() => {
        const el = document.querySelector('[data-brand-target="logo"]');
        if (el) {
          el.classList.remove('brand-stamp-landed');
          void el.offsetWidth;
          el.classList.add('brand-stamp-landed');
          cleanStampTimer = setTimeout(() => el.classList.remove('brand-stamp-landed'), 520);
        }
      }, 420);
      endTimer = setTimeout(() => {
        sessionStorage.setItem('mlc_intro_seen', '1');
        setHidden(true);
      }, 540);
    }, 1480);

    return () => {
      clearTimeout(dockTimer);
      if (stampTimer) clearTimeout(stampTimer);
      if (endTimer) clearTimeout(endTimer);
      if (cleanStampTimer) clearTimeout(cleanStampTimer);
    };
  }, [hidden]);

  if (hidden) return null;

  const skip = () => {
    setFading(true);
    sessionStorage.setItem('mlc_intro_seen', '1');
    setTimeout(() => setHidden(true), 260);
  };

  return (
    <div id="intro-overlay" className={`intro-overlay ${docking ? 'is-docking' : ''} ${fading ? 'fade-out' : ''}`} aria-hidden="true">
      <div className="intro-backdrop" />
      <div className="intro-bg-grid" aria-hidden="true" />
      <div className="intro-stage-full">
        <div ref={stageRef} className="intro-logo-stage" style={dockStyle || undefined}>
          <IntroRevealSvg />
        </div>
        <div className="intro-brand-block">
          <div className="intro-title-mask">
            <div className="intro-brand">
              <span>MAHALAXMI</span> <span className="intro-brand-accent">CYCLES</span>
            </div>
          </div>
          <div className="intro-sweep" />
          <div className="intro-tagline">BICYCLES &bull; TRICYCLES &bull; GAS STOVES &bull; REPAIRS</div>
        </div>
        <button type="button" className="btn btn-ghost btn-sm intro-skip" onClick={skip}>
          Skip Intro →
        </button>
      </div>
    </div>
  );
}

export function GlobalLoader({ active, text = 'Loading...' }) {
  if (!active) return null;
  return (
    <div className="bicycle-loader" role="status" aria-live="polite">
      <div className="loader-box">
        <div className="loader-svg-slot">
          <BicycleLoaderSvg />
        </div>
        <p className="loader-text">{text}</p>
      </div>
    </div>
  );
}

export function ScrollTopButton() {
  const [visible, setVisible] = useState(false);
  const [offset, setOffset] = useState(125.66);
  const circumference = 2 * Math.PI * 20;

  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY || document.documentElement.scrollTop || 0;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      setVisible(top >= 220);
      const header = document.getElementById('public-header');
      if (header) header.classList.toggle('scrolled', top > 12);
      if (docH > 0) {
        const pct = Math.min(1, Math.max(0, top / docH));
        setOffset(circumference * (1 - pct));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [circumference]);

  return (
    <button
      id="scroll-top-btn"
      className={`scroll-top-btn ${visible ? '' : 'hidden'}`}
      type="button"
      aria-label="Scroll to top"
      title="Back to Top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <svg className="scroll-ring" viewBox="0 0 48 48" aria-hidden="true">
        <circle className="scroll-ring-bg" cx="24" cy="24" r="20" />
        <circle className="scroll-ring-fg" cx="24" cy="24" r="20" style={{ strokeDashoffset: offset }} />
      </svg>
      <span className="scroll-top-arrow" aria-hidden="true">&#8593;</span>
    </button>
  );
}

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  return (
    <div id="toast-root" className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type} ${t.leaving ? 'toast-leaving' : ''}`}>
          <span>{t.message}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => dismissToast(t.id)}
            style={{ border: 'none', background: 'transparent', color: '#fff', cursor: 'pointer', fontWeight: 700, fontSize: 15, padding: '2px 6px' }}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

export function ModalContainer() {
  const { modal, closeModal } = useApp();

  useEffect(() => {
    if (!modal) return;
    const onKey = (e) => { if (e.key === 'Escape') closeModal(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [modal, closeModal]);

  if (!modal) return null;

  return (
    <div
      id="modal-root"
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={(e) => { if (e.target.id === 'modal-root') closeModal(); }}
    >
      <div className={`modal-panel ${modal.large ? 'modal-lg' : ''}`}>
        <div className="modal-header">
          <h3 className="modal-title">{modal.title}</h3>
          <button type="button" className="btn btn-ghost btn-sm" onClick={closeModal}>✕</button>
        </div>
        <div className="modal-body">{modal.renderBody(closeModal)}</div>
      </div>
    </div>
  );
}
