import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PublicLayout from '../../components/PublicLayout';
import { ProductArtSvg } from '../../components/SvgArt';
import { ContactBlock, ProductCard, ServicesCards, TrustBadges } from './PublicShared';
import { useApp } from '../../context/AppContext';
import { useScrollReveal } from '../../utils/scrollReveal';
import { buildWhatsAppUrl } from '../../utils/format';
import { usePageSeo } from '../../utils/seo';

function InteractiveLoop({ children, speed = 32, ariaLabel }) {
  const vpRef = useRef(null);
  const trackRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const vp = vpRef.current;
    const track = trackRef.current;
    if (!vp || !track) return undefined;
    let halfWidth = track.scrollWidth / 2;
    if (!halfWidth || halfWidth < 10) return undefined;

    let offset = -halfWidth;
    let hovered = false;
    let dragging = false;
    let moved = 0;
    let velocity = 0;
    let lastDragX = 0;
    let lastDragTs = 0;
    let startX = 0;
    let startY = 0;
    let dragStartOffset = 0;
    let horizontalLock = null;
    let lastTs = performance.now();
    let rafId = null;

    const normalize = (val) => {
      while (val >= 0) val -= halfWidth;
      while (val < -halfWidth) val += halfWidth;
      return val;
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!dragging) {
        if (Math.abs(velocity) > 8) {
          offset = normalize(offset + velocity * dt);
          velocity *= Math.pow(0.06, dt);
        } else {
          velocity = 0;
          if (!hovered) offset = normalize(offset + speed * dt);
        }
      }
      track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    const onEnter = () => { hovered = true; };
    const onLeave = () => { hovered = false; dragging = false; vp.classList.remove('is-dragging'); };
    const onDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true;
      hovered = true;
      moved = 0;
      velocity = 0;
      horizontalLock = null;
      startX = e.clientX;
      startY = e.clientY;
      lastDragX = e.clientX;
      lastDragTs = performance.now();
      dragStartOffset = offset;
      vp.classList.add('is-dragging');
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (horizontalLock === null && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
        horizontalLock = Math.abs(dx) >= Math.abs(dy);
      }
      if (horizontalLock === false) {
        dragging = false;
        vp.classList.remove('is-dragging');
        return;
      }
      if (horizontalLock) {
        const now = performance.now();
        const dt = Math.max(8, now - lastDragTs);
        velocity = ((e.clientX - lastDragX) / dt) * 1000;
        lastDragX = e.clientX;
        lastDragTs = now;
        moved = Math.max(moved, Math.abs(dx));
        offset = normalize(dragStartOffset + dx);
      }
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      vp.classList.remove('is-dragging');
      if (moved < 8) {
        velocity = 0;
        hovered = false;
      } else {
        setTimeout(() => { hovered = false; }, 900);
      }
    };
    const onClick = (e) => {
      if (moved > 8) { e.preventDefault(); e.stopPropagation(); return; }
      const card = e.target.closest('[data-loop-href]');
      if (!card) return;
      const href = card.getAttribute('data-loop-href');
      if (!href) return;
      e.preventDefault();
      card.classList.add('is-zooming-out');
      setTimeout(() => navigate(href), 165);
    };
    const onResize = () => {
      const nextHalf = track.scrollWidth / 2;
      if (nextHalf > 10) {
        halfWidth = nextHalf;
        offset = normalize(offset);
      }
    };

    vp.addEventListener('mouseenter', onEnter);
    vp.addEventListener('mouseleave', onLeave);
    vp.addEventListener('pointerdown', onDown);
    vp.addEventListener('click', onClick);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('resize', onResize, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      vp.removeEventListener('mouseenter', onEnter);
      vp.removeEventListener('mouseleave', onLeave);
      vp.removeEventListener('pointerdown', onDown);
      vp.removeEventListener('click', onClick);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
    };
  }, [children, speed, navigate]);

  return (
    <div ref={vpRef} className="loop-viewport" aria-label={ariaLabel}>
      <div ref={trackRef} className="loop-track">{children}</div>
    </div>
  );
}

export default function HomePage() {
  const { publicData, loadingPublic, publicError, refreshPublic } = useApp();
  const s = publicData.settings;
  usePageSeo({
    title: `${s.shopName} | Bicycles, Tricycles, Gas Stoves & Repair Services in Adalaj, Gandhinagar`,
    description: `${s.shopName} (${s.address}) — shop Bicycles, Kids Tricycles, ISI Gas Stoves, genuine spare parts, accessories & reliable repair services.`,
    path: '/'
  });
  const activeCats = [...publicData.categories].filter((c) => c.active).sort((a, b) => a.order - b.order);
  const pubProducts = publicData.products;

  useScrollReveal([activeCats.length, pubProducts.length]);

  const catLoop = activeCats.concat(activeCats);
  const prodLoop = pubProducts.length ? pubProducts.concat(pubProducts) : [];

  return (
    <PublicLayout activeRoute="home">
      <main>
        <section className="hero-section">
          <div className="container hero-grid">
            <div>
              <div className="hero-eyebrow">★ Trusted Retail Shop &amp; Repair Workshop</div>
              <h1 className="hero-title">Your Trusted Destination for Bicycles, Tricycles, Gas Stoves &amp; Repair Services</h1>
              <p className="hero-desc">
                Explore quality products, genuine accessories, spare parts, and reliable repair services at {s.shopName}.
              </p>
              <div className="hero-ctas">
                <Link to="/products" className="btn btn-primary btn-lg">Explore Products</Link>
                <Link to="/services" className="btn btn-outline btn-lg">Our Services</Link>
                <Link to="/contact" className="btn btn-navy btn-lg">Contact Us</Link>
              </div>
            </div>
            <div className="hero-visual-card">
              <div className="hero-visual-stage">
                <ProductArtSvg type="mtb" accent="#60A5FA" />
              </div>
              <div className="hero-visual-meta">
                <div>
                  <div style={{ fontWeight: 700 }}>{s.shopName} Showroom</div>
                  <div style={{ fontSize: 12, color: '#93C5FD' }}>Sales &bull; Spares &bull; Repairs</div>
                </div>
                <a href={buildWhatsAppUrl(s.whatsapp, 'Hi MahaLaxmi Cycles, I want product details.')} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm">
                  WhatsApp Us
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="pub-section">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title">Product Categories</h2>
                <p className="section-sub">Browse our complete retail range</p>
              </div>
              <Link to="/products" className="btn btn-outline btn-sm">View All Products →</Link>
            </div>
            {catLoop.length > 0 ? (
              <InteractiveLoop speed={32} ariaLabel="Product Categories Carousel">
                {catLoop.map((c, idx) => (
                  <div key={`${c.id}-${idx}`} className="loop-item">
                    <div className="card cat-card" data-loop-href={`/category/${encodeURIComponent(c.id)}`}>
                      <div className="cat-thumb"><ProductArtSvg type={c.artType || 'bicycle'} /></div>
                      <h3 style={{ margin: 0, fontSize: 16 }}>{c.name}</h3>
                      <p className="muted" style={{ margin: 0, fontSize: 13, flex: 1 }}>{c.description || ''}</p>
                      <Link to={`/category/${encodeURIComponent(c.id)}`} className="btn btn-primary btn-sm">Explore Products</Link>
                    </div>
                  </div>
                ))}
              </InteractiveLoop>
            ) : publicError ? (
              <div className="card" style={{ padding: 20, textAlign: 'center' }}>
                <p style={{ margin: '0 0 12px' }}>Unable to load categories right now.</p>
                <button type="button" className="btn btn-primary btn-sm" onClick={refreshPublic}>Try Again</button>
              </div>
            ) : loadingPublic ? (
              <div className="card" style={{ padding: 20, textAlign: 'center' }}>Loading product categories...</div>
            ) : (
              <div className="card" style={{ padding: 20, textAlign: 'center' }}>No active categories found yet.</div>
            )}
          </div>
        </section>

        <section className="pub-section pub-section-alt">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title">Arrived &amp; Available Now</h2>
                <p className="section-sub">Live in-stock products ready at our store counter</p>
              </div>
              <Link to="/products" className="btn btn-outline btn-sm">Browse Catalogue →</Link>
            </div>
            {prodLoop.length > 0 ? (
              <InteractiveLoop speed={32} ariaLabel="Available Products Carousel">
                {prodLoop.map((p, idx) => (
                  <div key={`${p.id}-${idx}`} className="loop-item">
                    <ProductCard p={p} categories={publicData.categories} isLoopCard />
                  </div>
                ))}
              </InteractiveLoop>
            ) : publicError ? (
              <div className="card" style={{ padding: 20, textAlign: 'center' }}>
                <p style={{ margin: '0 0 12px' }}>Unable to load products right now.</p>
                <button type="button" className="btn btn-primary btn-sm" onClick={refreshPublic}>Try Again</button>
              </div>
            ) : loadingPublic ? (
              <div className="card" style={{ padding: 20, textAlign: 'center' }}>Loading arrived products...</div>
            ) : (
              <div className="card" style={{ padding: 20, textAlign: 'center' }}>Fresh arrivals are being stocked. Contact us on WhatsApp for latest availability!</div>
            )}
          </div>
        </section>

        <section className="pub-section">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title">Our Repair &amp; Servicing Center</h2>
                <p className="section-sub">Reliable workshop care for bicycles, tricycles &amp; gas stoves</p>
              </div>
            </div>
            <ServicesCards />
          </div>
        </section>

        <section className="pub-section pub-section-alt">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title">Why Choose {s.shopName}?</h2>
                <p className="section-sub">Built on trust, genuine spares &amp; fair service</p>
              </div>
            </div>
            <TrustBadges />
          </div>
        </section>

        <section className="pub-section">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title">Contact Us</h2>
                <p className="section-sub">Visit our shop or reach us directly on Call / WhatsApp</p>
              </div>
            </div>
            <ContactBlock />
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}
