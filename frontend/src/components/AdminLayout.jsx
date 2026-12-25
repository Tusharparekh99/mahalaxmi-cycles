import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogoSvg, ThemeIconSvg } from './SvgArt';
import { useApp } from '../context/AppContext';
import { formatINRCompact } from '../utils/format';
import { usePageSeo } from '../utils/seo';

export default function AdminLayout({ activeSection, children }) {
  const { adminData, adminUser, logout, toggleTheme } = useApp();
  usePageSeo({ title: 'Admin Dashboard — MahaLaxmi Cycles', path: '/admin', noindex: true });
  const navigate = useNavigate();
  const [searchQ, setSearchQ] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const searchWrapRef = useRef(null);

  useEffect(() => {
    document.body.classList.add('is-admin');
    return () => document.body.classList.remove('is-admin');
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  const st = adminData;
  const lowStockCount = st ? st.products.filter((p) => p.active && Number(p.stock) <= Number(p.minStock)).length : 0;
  const pendingRepairs = st ? st.repairs.filter((r) => r.status !== 'Delivered' && r.status !== 'Cancelled').length : 0;
  const newEnquiries = st ? (st.enquiries || []).filter((e) => e.status !== 'Resolved').length : 0;

  const searchHits = useMemo(() => {
    if (!st || !searchQ.trim()) return [];
    const q = searchQ.trim().toLowerCase();
    const hits = [];
    st.invoices.forEach((i) => {
      if (i.id.toLowerCase().includes(q) || (i.customerName || '').toLowerCase().includes(q)) {
        hits.push({ label: `${i.id} — ${i.customerName}`, sub: `Invoice · ${formatINRCompact(i.grandTotal)}`, to: `/admin/invoice/${encodeURIComponent(i.id)}` });
      }
    });
    st.repairs.forEach((r) => {
      if (r.id.toLowerCase().includes(q) || (r.customerName || '').toLowerCase().includes(q) || (r.brand || '').toLowerCase().includes(q)) {
        hits.push({ label: `${r.id} — ${r.customerName}`, sub: `Repair · ${r.productType} (${r.status})`, to: `/admin/repair/${encodeURIComponent(r.id)}` });
      }
    });
    st.products.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)) {
        hits.push({ label: `${p.code} — ${p.name}`, sub: `Product · Stock: ${p.stock} · ${formatINRCompact(p.sellingPrice)}`, to: `/admin/product-edit/${encodeURIComponent(p.id)}` });
      }
    });
    st.customers.forEach((c) => {
      if (c.name.toLowerCase().includes(q) || (c.mobile || '').includes(q) || c.id.toLowerCase().includes(q)) {
        hits.push({ label: `${c.id} — ${c.name}`, sub: `Customer · ${c.mobile}`, to: `/admin/customer/${encodeURIComponent(c.id)}` });
      }
    });
    st.supplierOrders.forEach((o) => {
      if (o.id.toLowerCase().includes(q) || o.supplierName.toLowerCase().includes(q)) {
        hits.push({ label: `${o.id} — ${o.supplierName}`, sub: `Supplier Order · ${o.status}`, to: '/admin/orders' });
      }
    });
    return hits.slice(0, 10);
  }, [st, searchQ]);

  const sidebarGroups = [
    {
      label: 'Main',
      items: [
        { id: 'dashboard', label: 'Dashboard', to: '/admin', icon: '📊' },
        { id: 'pos', label: 'POS Billing', to: '/admin/pos', icon: '🧾' },
        { id: 'repairs', label: 'Repairs & Service', to: '/admin/repairs', icon: '🔧', badge: pendingRepairs }
      ]
    },
    {
      label: 'Catalogue & Pricing',
      items: [
        { id: 'products', label: 'Products', to: '/admin/products', icon: '🚲' },
        { id: 'categories', label: 'Categories', to: '/admin/categories', icon: '🗂' },
        { id: 'pricing', label: 'Pricing (Negotiation)', to: '/admin/pricing', icon: '🏷' },
        { id: 'inventory', label: 'Inventory & Stock', to: '/admin/inventory', icon: '📦', badge: lowStockCount }
      ]
    },
    {
      label: 'Orders & Sales',
      items: [
        { id: 'orders', label: 'Supplier Orders (WA)', to: '/admin/orders', icon: '📲' },
        { id: 'sales', label: 'Sales & Returns', to: '/admin/sales', icon: '💳' }
      ]
    },
    {
      label: 'Customers & Accounts',
      items: [
        { id: 'customers', label: 'Customers (CRM)', to: '/admin/customers', icon: '👥' },
        { id: 'enquiries', label: 'Customer Enquiries', to: '/admin/enquiries', icon: '📩', badge: newEnquiries },
        { id: 'payments', label: 'Payments', to: '/admin/payments', icon: '💰' },
        { id: 'expenses', label: 'Expenses', to: '/admin/expenses', icon: '📉' },
        { id: 'reports', label: 'Reports & Analytics', to: '/admin/reports', icon: '📈' }
      ]
    },
    {
      label: 'Help & System',
      items: [
        { id: 'guide', label: 'Application Guide', to: '/admin/guide', icon: '📘' },
        { id: 'settings', label: 'Business Settings', to: '/admin/settings', icon: '⚙' }
      ]
    }
  ];

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="sidebar-brand" title="Go to Public Website">
          <span className="brand-logo-box" style={{ width: 32, height: 32 }}>
            <BrandLogoSvg lightOnDark />
          </span>
          <span>{st?.settings?.shopName || 'MahaLaxmi Cycles'}</span>
        </Link>
        <nav className="sidebar-nav">
          {sidebarGroups.map((grp) => (
            <React.Fragment key={grp.label}>
              <div className="sidebar-section-label">{grp.label}</div>
              {grp.items.map((it) => (
                <Link key={it.id} to={it.to} className={`sidebar-link ${activeSection === it.id ? 'active' : ''}`}>
                  <span>{it.icon}</span>
                  <span style={{ flex: 1 }}>{it.label}</span>
                  {it.badge > 0 && <span className="badge badge-warning" style={{ padding: '1px 6px', fontSize: 10.5 }}>{it.badge}</span>}
                </Link>
              ))}
            </React.Fragment>
          ))}
          <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Link to="/" className="sidebar-link"><span>🌐</span><span>View Public Website</span></Link>
            <button type="button" onClick={handleLogout} className="sidebar-link" style={{ border: 'none', background: 'transparent', width: '100%', textAlign: 'left', cursor: 'pointer' }}>
              <span>🚪</span><span>Logout</span>
            </button>
          </div>
        </nav>
      </aside>

      <div className="admin-main-wrap">
        <header className="admin-topbar">
          <div className="global-search-wrap" ref={searchWrapRef}>
            <input
              className="input"
              placeholder="Search Invoices (INV-), Repairs (REP-), Products, Customers..."
              value={searchQ}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => { setSearchQ(e.target.value); setSearchOpen(true); }}
              autoComplete="off"
            />
            {searchOpen && searchQ.trim() && (
              <div className="global-search-results">
                {searchHits.length === 0 ? (
                  <div style={{ padding: 12 }} className="muted">No matching records found.</div>
                ) : (
                  searchHits.map((h, i) => (
                    <Link
                      key={i}
                      to={h.to}
                      className="search-hit"
                      onClick={() => { setSearchOpen(false); setSearchQ(''); }}
                    >
                      <div>
                        <strong>{h.label}</strong>
                        <div className="muted" style={{ fontSize: 11.5 }}>{h.sub}</div>
                      </div>
                      <span>→</span>
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Link to="/admin/pos" className="btn btn-primary btn-sm header-desktop-only">+ New Bill</Link>
            <Link to="/admin/repair-new" className="btn btn-outline btn-sm header-desktop-only">+ New Repair</Link>
            <Link to="/admin/inventory" className="icon-btn" title={`Low Stock Alerts (${lowStockCount})`} style={{ position: 'relative' }}>
              🔔
              {lowStockCount > 0 && (
                <span style={{ position: 'absolute', top: -4, right: -4, background: '#B91C1C', color: '#fff', borderRadius: 999, fontSize: 10, fontWeight: 700, padding: '1px 5px' }}>
                  {lowStockCount}
                </span>
              )}
            </Link>
            <Link to="/admin/guide" className="icon-btn" title="Application Guide">?</Link>
            <button type="button" className="theme-icon-btn" onClick={toggleTheme} aria-label="Toggle Theme" title="Dark / Light Mode">
              <ThemeIconSvg />
            </button>
            <span className="badge badge-info header-desktop-only" title="Logged in Admin">{adminUser?.name || 'Admin'}</span>
          </div>
        </header>

        <main className="admin-main">{children}</main>
      </div>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        <Link to="/admin" className={`bottom-nav-btn ${activeSection === 'dashboard' ? 'active' : ''}`}><span>📊</span><span>Home</span></Link>
        <Link to="/admin/pos" className={`bottom-nav-btn pos-highlight ${activeSection === 'pos' ? 'active' : ''}`}><span>🧾</span><span>POS Bill</span></Link>
        <Link to="/admin/repairs" className={`bottom-nav-btn ${activeSection === 'repairs' ? 'active' : ''}`}><span>🔧</span><span>Repairs</span></Link>
        <Link to="/admin/inventory" className={`bottom-nav-btn ${activeSection === 'inventory' || activeSection === 'products' ? 'active' : ''}`}><span>📦</span><span>Stock</span></Link>
        <button type="button" className="bottom-nav-btn" onClick={() => setMoreOpen(true)}><span>☰</span><span>More</span></button>
      </nav>

      {moreOpen && (
        <div className="drawer-sheet" onClick={(e) => { if (e.target === e.currentTarget) setMoreOpen(false); }}>
          <div className="drawer-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong>All Admin Modules</strong>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMoreOpen(false)}>Close ✕</button>
            </div>
            <div className="drawer-grid">
              {[
                { label: 'Products', to: '/admin/products', icon: '🚲' },
                { label: 'Categories', to: '/admin/categories', icon: '🗂' },
                { label: 'Pricing', to: '/admin/pricing', icon: '🏷' },
                { label: 'Supplier Orders', to: '/admin/orders', icon: '📲' },
                { label: 'Sales & Returns', to: '/admin/sales', icon: '💳' },
                { label: 'Customers', to: '/admin/customers', icon: '👥' },
                { label: 'Enquiries', to: '/admin/enquiries', icon: '📩' },
                { label: 'Payments', to: '/admin/payments', icon: '💰' },
                { label: 'Expenses', to: '/admin/expenses', icon: '📉' },
                { label: 'Reports', to: '/admin/reports', icon: '📈' },
                { label: 'App Guide', to: '/admin/guide', icon: '📘' },
                { label: 'Settings', to: '/admin/settings', icon: '⚙' },
                { label: 'Public Site', to: '/', icon: '🌐' }
              ].map((it) => (
                <Link key={it.to} to={it.to} className="drawer-tile" onClick={() => setMoreOpen(false)}>
                  <span style={{ fontSize: 20 }}>{it.icon}</span>
                  <span>{it.label}</span>
                </Link>
              ))}
            </div>
            <button type="button" onClick={() => { setMoreOpen(false); handleLogout(); }} className="btn btn-danger" style={{ width: '100%', marginTop: 14 }}>
              Logout Admin
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
