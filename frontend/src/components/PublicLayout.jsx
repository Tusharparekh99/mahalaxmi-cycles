import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogoSvg, ThemeIconSvg } from './SvgArt';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl } from '../utils/format';

export default function PublicLayout({ activeRoute, children }) {
  const { publicData, toggleTheme } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const s = publicData.settings;
  const waUrl = buildWhatsAppUrl(s.whatsapp, 'Hello MahaLaxmi Cycles, I have an enquiry.');

  const navItems = [
    { route: 'home', label: 'Home', to: '/' },
    { route: 'products', label: 'Products', to: '/products' },
    { route: 'services', label: 'Services', to: '/services' },
    { route: 'about', label: 'About Us', to: '/about' },
    { route: 'contact', label: 'Contact Us', to: '/contact' }
  ];

  return (
    <>
      <header className="public-header" id="public-header">
        <div className="container public-header-inner">
          <Link to="/" className="brand-lockup" onClick={() => setDrawerOpen(false)}>
            <span className="brand-logo-box public-brand-logo" data-brand-target="logo">
              <BrandLogoSvg lightOnDark="auto" />
            </span>
            <span className="brand-name-text">{s.shopName}</span>
          </Link>

          <nav className="public-nav" aria-label="Main navigation">
            {navItems.map((item) => (
              <Link key={item.route} to={item.to} className={`public-nav-link ${activeRoute === item.route ? 'active' : ''}`}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <button type="button" className="theme-icon-btn" onClick={toggleTheme} aria-label="Toggle Dark or Light mode" title="Toggle Dark / Light Mode">
              <ThemeIconSvg />
            </button>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm header-desktop-only">
              WhatsApp
            </a>
            <Link to="/admin" className="btn btn-outline btn-sm header-desktop-only">
              Admin
            </Link>
            <button
              type="button"
              className={`mobile-menu-btn ${drawerOpen ? 'is-open' : ''}`}
              aria-label="Menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen((prev) => !prev)}
            >
              <svg className="menu-morph-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <line className="menu-bar menu-bar-1" x1="4" y1="6" x2="20" y2="6" />
                <line className="menu-bar menu-bar-2" x1="4" y1="12" x2="20" y2="12" />
                <line className="menu-bar menu-bar-3" x1="4" y1="18" x2="20" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {drawerOpen && (
          <div className="mobile-nav-drawer">
            {navItems.map((item) => (
              <Link
                key={item.route}
                to={item.to}
                className={`public-nav-link ${activeRoute === item.route ? 'active' : ''}`}
                onClick={() => setDrawerOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              <a href={`tel:${s.phone}`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>Call {s.phone}</a>
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm" style={{ flex: 1 }}>WhatsApp</a>
              <Link to="/admin" className="btn btn-outline btn-sm" onClick={() => setDrawerOpen(false)}>Admin</Link>
            </div>
          </div>
        )}
      </header>

      {children}

      <footer className="public-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="brand-lockup" style={{ color: '#FFFFFF', marginBottom: 10 }}>
                <span className="brand-logo-box public-brand-logo" style={{ color: '#FFFFFF' }}>
                  <BrandLogoSvg lightOnDark />
                </span>
                <span className="brand-name-text">{s.shopName}</span>
              </div>
              <p style={{ fontSize: 13, color: '#CBD5E1', margin: '0 0 10px' }}>
                Your trusted neighbourhood retail shop for Bicycles, Tricycles, Gas Stoves, genuine accessories, spare parts, and experienced repair services.
              </p>
            </div>
            <div>
              <h4 className="footer-title">Quick Links</h4>
              <ul className="footer-links">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/products">Products Catalogue</Link></li>
                <li><Link to="/services">Repair Services</Link></li>
                <li><Link to="/about">About Us</Link></li>
                <li><Link to="/contact">Contact Us</Link></li>
                <li><Link to="/admin">Admin Portal</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="footer-title">Categories</h4>
              <ul className="footer-links">
                <li><Link to="/category/cat-bicycles">Bicycles</Link></li>
                <li><Link to="/category/cat-tricycles">Tricycles</Link></li>
                <li><Link to="/category/cat-stoves">Gas Stoves</Link></li>
                <li><Link to="/category/cat-bike-acc">Bicycle Accessories</Link></li>
                <li><Link to="/category/cat-gas-acc">Gas Stove Accessories</Link></li>
                <li><Link to="/category/cat-spares">Spare Parts</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="footer-title">Contact &amp; Hours</h4>
              <ul className="footer-links">
                <li>Call: <a href={`tel:${s.phone}`}>{s.phone}</a></li>
                <li>WhatsApp: <a href={waUrl} target="_blank" rel="noopener noreferrer">{s.whatsapp}</a></li>
                <li>Email: <a href={`mailto:${s.email}`}>{s.email}</a></li>
                <li>{s.address}</li>
                <li>{s.hours}</li>
              </ul>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, paddingTop: 16, fontSize: 12.5, color: '#94A3B8' }}>
            <span>&copy; 2026 {s.shopName}. All rights reserved.</span>
            <span>Design And Developed By <strong>TUSHAR PAREKH</strong></span>
          </div>
        </div>
      </footer>
    </>
  );
}
