import { useEffect } from 'react';

export function useScrollReveal(deps = []) {
  useEffect(() => {
    const root = document.getElementById('app-root');
    if (!root) return undefined;

    const selector = '.page-header, .hero-grid > div, .pub-section .section-head, .kpi-grid > *, .kpi-strip > *, .card:not(.loop-item .card):not(.detail-reveal), .loop-viewport, .public-footer .footer-grid > div';
    const items = root.querySelectorAll(selector);
    if (!items.length) return undefined;

    root.classList.add('fall-ready');

    let observer = null;
    const revealEl = (el, delayMs = 0) => {
      if (!el || el.classList.contains('is-revealed') || el.classList.contains('fall-done')) return;
      el.style.setProperty('--fall-delay', `${delayMs}ms`);
      el.classList.add('is-revealed');
      if (observer) {
        try { observer.unobserve(el); } catch (e) {}
      }
      const done = () => el.classList.add('fall-done');
      el.addEventListener('animationend', done, { once: true });
      setTimeout(done, 640 + delayMs);
    };

    const revealVisible = () => {
      const overlay = document.getElementById('intro-overlay');
      if (overlay && !overlay.classList.contains('fade-out') && !overlay.classList.contains('is-docking')) return;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      let batch = 0;
      root.querySelectorAll('[data-fall]:not(.is-revealed):not(.fall-done)').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh - 16 && rect.bottom > 12) {
          revealEl(el, Math.min(batch, 6) * 50);
          batch += 1;
        }
      });
    };

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        const overlay = document.getElementById('intro-overlay');
        if (overlay && !overlay.classList.contains('fade-out') && !overlay.classList.contains('is-docking')) return;
        let batch = 0;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealEl(entry.target, Math.min(batch, 6) * 50);
            batch += 1;
          }
        });
      }, { threshold: 0.02, rootMargin: '0px 0px -24px 0px' });

      items.forEach((el) => {
        if (!el.hasAttribute('data-fall')) el.setAttribute('data-fall', '');
        if (!el.classList.contains('is-revealed') && !el.classList.contains('fall-done')) {
          observer.observe(el);
        }
      });
    } else {
      items.forEach((el, idx) => {
        el.setAttribute('data-fall', '');
        revealEl(el, Math.min(idx, 6) * 45);
      });
    }

    const rafId = requestAnimationFrame(revealVisible);
    const pollIntro = setInterval(revealVisible, 350);
    setTimeout(() => clearInterval(pollIntro), 2600);
    window.addEventListener('scroll', revealVisible, { passive: true });
    window.addEventListener('resize', revealVisible, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(pollIntro);
      window.removeEventListener('scroll', revealVisible);
      window.removeEventListener('resize', revealVisible);
      if (observer) observer.disconnect();
    };
  }, deps);
}
