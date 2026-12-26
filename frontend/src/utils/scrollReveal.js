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
      if (!el) return;
      const state = el.getAttribute('data-fall');
      if (state === 'revealed' || state === 'done') return;
      el.style.setProperty('--fall-delay', `${delayMs}ms`);
      el.setAttribute('data-fall', 'revealed');
      if (observer) {
        try { observer.unobserve(el); } catch (e) {}
      }
      const done = () => el.setAttribute('data-fall', 'done');
      el.addEventListener('animationend', done, { once: true });
      setTimeout(done, 640 + delayMs);
    };

    const revealVisible = () => {
      const overlay = document.getElementById('intro-overlay');
      if (overlay && !overlay.classList.contains('fade-out') && !overlay.classList.contains('is-docking')) return;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      let batch = 0;
      root.querySelectorAll('[data-fall="pending"]').forEach((el) => {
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
      }, { threshold: 0.01, rootMargin: '0px 0px -12px 0px' });

      items.forEach((el) => {
        const state = el.getAttribute('data-fall');
        if (!state) {
          el.setAttribute('data-fall', 'pending');
        }
        if (el.getAttribute('data-fall') === 'pending') {
          observer.observe(el);
        }
      });
    } else {
      items.forEach((el, idx) => {
        if (!el.getAttribute('data-fall')) el.setAttribute('data-fall', 'pending');
        revealEl(el, Math.min(idx, 6) * 45);
      });
    }

    const rafId = requestAnimationFrame(revealVisible);
    const pollIntro = setInterval(revealVisible, 300);
    const stopPollTimer = setTimeout(() => clearInterval(pollIntro), 2600);
    window.addEventListener('scroll', revealVisible, { passive: true });
    window.addEventListener('resize', revealVisible, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(pollIntro);
      clearTimeout(stopPollTimer);
      window.removeEventListener('scroll', revealVisible);
      window.removeEventListener('resize', revealVisible);
      if (observer) observer.disconnect();
    };
  }, deps);
}
