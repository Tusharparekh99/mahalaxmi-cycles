import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import CustomSelect from '../../components/CustomSelect';
import Pagination from '../../components/Pagination';
import { BrandLogoSvg } from '../../components/SvgArt';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { amountInWords, cleanDigits, cleanText, formatINR, formatINRCompact, roundMoney, safeNonNegMoney } from '../../utils/format';
import { downloadInvoicePdf, shareInvoicePdfOnWhatsApp } from '../../utils/invoicePdf';
import { useScrollReveal } from '../../utils/scrollReveal';

export function PosBillingPage() {
  const { customerId: preCustId } = useParams();
  const { adminData, refreshAdmin, refreshPublic, openModal, toast } = useApp();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [catId, setCatId] = useState('all');
  const [customerId, setCustomerId] = useState(preCustId || 'walkin');
  const [walkinName, setWalkinName] = useState('Walk-in Customer');
  const [walkinMobile, setWalkinMobile] = useState('');
  const [cart, setCart] = useState([]);
  const [billDiscount, setBillDiscount] = useState(0);
  const [extraCharges, setExtraCharges] = useState(0);
  const [labourCharges, setLabourCharges] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentMode, setPaymentMode] = useState('Full');
  const [paidAmount, setPaidAmount] = useState(0);
  const [mobileShowCart, setMobileShowCart] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const catStripRef = useRef(null);

  useEffect(() => {
    if (preCustId) setCustomerId(preCustId);
  }, [preCustId]);

  useScrollReveal([Boolean(adminData)]);
  if (!adminData) return <AdminLayout activeSection="pos"><div className="card card-body">Loading POS...</div></AdminLayout>;

  const st = adminData;
  const subtotal = roundMoney(cart.reduce((s, item) => {
    const price = Math.max(0, Number(item.unitPrice) || 0);
    const disc = Math.min(price, Math.max(0, Number(item.discount) || 0));
    return s + Math.max(0, (price - disc) * Math.max(1, Number(item.qty) || 1));
  }, 0));
  const grandTotal = roundMoney(Math.max(0, subtotal - safeNonNegMoney(billDiscount) + safeNonNegMoney(extraCharges) + safeNonNegMoney(labourCharges)));
  const paid = paymentMode === 'Full' ? grandTotal : (paymentMode === 'Pending' ? 0 : Math.min(grandTotal, safeNonNegMoney(paidAmount)));
  const balance = roundMoney(Math.max(0, grandTotal - paid));

  const q = search.trim().toLowerCase();
  const filteredProds = st.products.filter((p) => {
    if (!p.active) return false;
    if (q && !p.name.toLowerCase().includes(q) && !p.code.toLowerCase().includes(q) && !(p.barcode || '').toLowerCase().includes(q)) return false;
    if (catId !== 'all' && p.categoryId !== catId) return false;
    return true;
  });

  const addToCart = (p) => {
    const existing = cart.find((c) => c.productId === p.id);
    const nextQty = existing ? existing.qty + 1 : 1;
    if (!st.settings.allowNegativeStock && nextQty > Number(p.stock)) {
      toast(`Only ${p.stock} units available in stock for ${p.name}.`, 'warning');
      return;
    }
    if (existing) setCart((prev) => prev.map((c) => (c.productId === p.id ? { ...c, qty: c.qty + 1 } : c)));
    else setCart((prev) => [...prev, { productId: p.id, code: p.code, name: p.name, qty: 1, unitPrice: p.sellingPrice, discount: p.discount || 0 }]);
    toast(`${p.name} added to bill.`, 'success');
  };

  const openQuickCust = () => {
    openModal('Quick Register Customer', (close) => {
      const Form = () => {
        const [name, setName] = useState('');
        const [mobile, setMobile] = useState('');
        const [address, setAddress] = useState('');
        const save = async (e) => {
          e.preventDefault();
          const cmob = cleanDigits(mobile, 10);
          if (!cleanText(name) || cmob.length !== 10) {
            toast('Enter Customer Name and a valid 10-digit mobile number.', 'danger');
            return;
          }
          try {
            const res = await api.createCustomer({ name: cleanText(name), mobile: cmob, whatsapp: cmob, address: cleanText(address) });
            await refreshAdmin();
            setCustomerId(res.data.id);
            toast(`Customer ${res.data.id} added!`, 'success');
            close();
          } catch (err) { toast(err.message, 'danger'); }
        };
        return (
          <form onSubmit={save}>
            <div className="form-grid">
              <div className="form-group"><label className="form-label">Name *</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} required /></div>
              <div className="form-group"><label className="form-label">Mobile (10 digits) *</label><input className="input" type="tel" inputMode="numeric" maxLength={10} value={mobile} onChange={(e) => setMobile(cleanDigits(e.target.value, 10))} required /></div>
              <div className="form-group full"><label className="form-label">Address</label><input className="input" value={address} onChange={(e) => setAddress(e.target.value)} /></div>
            </div>
            <div style={{ marginTop: 12 }}><button type="submit" className="btn btn-primary">Save &amp; Select</button></div>
          </form>
        );
      };
      return <Form />;
    });
  };

  const generateInvoice = async () => {
    if (!cart.length) { toast('Add at least one product to the cart.', 'warning'); return; }
    if (customerId === 'walkin' && walkinMobile && walkinMobile.length !== 10) {
      toast('Walk-in mobile number must be 10 digits (or leave blank).', 'danger');
      return;
    }
    if (paymentMode === 'Partial' && grandTotal > 0 && (paid <= 0 || paid >= grandTotal)) {
      toast('For Partial payment, Paid Amount must be greater than ₹0 and less than Grand Total.', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.createSale({
        customerId,
        walkinName: cleanText(walkinName) || 'Walk-in Customer',
        walkinMobile,
        items: cart.map((c) => ({ productId: c.productId, qty: c.qty, unitPrice: safeNonNegMoney(c.unitPrice), discount: safeNonNegMoney(c.discount) })),
        billDiscount: safeNonNegMoney(billDiscount),
        extraCharges: safeNonNegMoney(extraCharges),
        labourCharges: safeNonNegMoney(labourCharges),
        paymentMethod,
        paymentMode,
        paidAmount: paid
      });
      await Promise.all([refreshAdmin(), refreshPublic()]);
      setCart([]);
      setBillDiscount(0);
      setExtraCharges(0);
      setLabourCharges(0);
      setMobileShowCart(false);
      toast(`Invoice ${res.data.id} generated!`, 'success');
      navigate(`/admin/invoice/${encodeURIComponent(res.data.id)}`);
    } catch (err) {
      toast(err.message, 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const custOpts = [
    { value: 'walkin', label: 'Walk-in Customer (No Registration Needed)' },
    ...st.customers.filter((c) => c.active).map((c) => ({ value: c.id, label: `${c.name} (${c.mobile})` }))
  ];

  return (
    <AdminLayout activeSection="pos">
      <div className="page-header">
        <div>
          <h1 className="page-title">POS Billing</h1>
          <p className="page-sub">Fast mobile &amp; counter billing with admin-only negotiation price guide</p>
        </div>
        <div className="page-header-actions" style={{ display: 'flex', gap: 8 }}>
          <Link to="/admin/sales" className="btn btn-outline btn-sm">Sales History</Link>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setCart([]); setMobileShowCart(false); toast('Bill cart cleared.', 'info'); }}>Clear Cart</button>
        </div>
      </div>

      <div className={`pos-layout ${!mobileShowCart && cart.length ? 'has-mobile-cart' : ''}`}>
        <div className={mobileShowCart ? 'header-desktop-only' : ''}>
          <div className="card" style={{ padding: 12, marginBottom: 12 }}>
            <input className="input" placeholder="Search product name, SKU, or scan barcode..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ marginBottom: 10 }} />
            <div className="tabs-bar-wrap">
              <button type="button" className="tabs-scroll-btn" style={{ marginBottom: 0 }} onClick={() => catStripRef.current?.scrollBy({ left: -150, behavior: 'smooth' })}>‹</button>
              <div ref={catStripRef} className="pos-cat-strip" style={{ flex: 1, minWidth: 0 }}>
                <button type="button" className={`tab-btn ${catId === 'all' ? 'active' : ''}`} onClick={() => setCatId('all')}>All</button>
                {st.categories.filter((c) => c.active).map((c) => (
                  <button key={c.id} type="button" className={`tab-btn ${catId === c.id ? 'active' : ''}`} onClick={() => setCatId(c.id)}>{c.name}</button>
                ))}
              </div>
              <button type="button" className="tabs-scroll-btn" style={{ marginBottom: 0 }} onClick={() => catStripRef.current?.scrollBy({ left: 150, behavior: 'smooth' })}>›</button>
            </div>
          </div>

          <div className="pos-product-grid">
            {filteredProds.map((p) => {
              const out = p.stock <= 0 && !st.settings.allowNegativeStock;
              return (
                <button key={p.id} type="button" className="card card-hover pos-item-card" disabled={out} style={out ? { opacity: 0.55, cursor: 'not-allowed' } : undefined} onClick={() => addToCart(p)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <span className="muted" style={{ fontSize: 11 }}>{p.code}</span>
                    <span className={`badge ${p.stock <= 0 ? 'badge-danger' : (p.stock <= p.minStock ? 'badge-warning' : 'badge-success')}`} style={{ fontSize: 10.5 }}>{p.stock}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13.5, textAlign: 'left' }}>{p.name}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginTop: 'auto' }}>
                    <strong className="num" style={{ color: 'var(--blue-600)' }}>{formatINRCompact(p.sellingPrice)}</strong>
                    <span className="badge badge-info">+ Add</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className={`card pos-cart-panel ${mobileShowCart ? '' : 'mobile-hidden'}`}>
          <div className="card-header">
            <strong>Current Bill ({cart.length} items)</strong>
            <button type="button" className="btn btn-outline btn-sm mobile-menu-btn" onClick={() => setMobileShowCart(false)}>← Add More Items</button>
          </div>
          <div className="card-body">
            <div className="form-group" style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label">Customer</label>
                <button type="button" className="btn btn-ghost btn-sm" style={{ padding: '2px 6px' }} onClick={openQuickCust}>+ New Customer</button>
              </div>
              <CustomSelect value={customerId} options={custOpts} onChange={setCustomerId} />
            </div>

            {customerId === 'walkin' && (
              <div className="form-grid" style={{ marginBottom: 10 }}>
                <input className="input" placeholder="Walk-in Name" value={walkinName} onChange={(e) => setWalkinName(e.target.value)} />
                <input className="input" type="tel" inputMode="numeric" maxLength={10} placeholder="10-digit Mobile (Optional)" value={walkinMobile} onChange={(e) => setWalkinMobile(cleanDigits(e.target.value, 10))} />
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 310, overflowY: 'auto', marginBottom: 12 }}>
              {cart.length === 0 ? (
                <div className="muted" style={{ textAlign: 'center', padding: 18, border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                  Tap products to add them to the bill.
                </div>
              ) : cart.map((item, idx) => {
                const prod = st.products.find((p) => p.id === item.productId) || {};
                const belowMin = Number(item.unitPrice) < Number(prod.minSellingPrice || 0);
                return (
                  <div key={item.productId} className="card" style={{ padding: 9 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div><strong style={{ fontSize: 13 }}>{item.name}</strong><div className="muted" style={{ fontSize: 11 }}>{item.code}</div></div>
                      <button type="button" className="btn btn-ghost btn-sm" style={{ padding: '2px 6px' }} onClick={() => setCart((prev) => prev.filter((_, i) => i !== idx))}>✕</button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 6 }}>
                      <div>
                        <label className="muted" style={{ fontSize: 10.5 }}>Qty</label>
                        <input
                          className="input"
                          type="number"
                          min="1"
                          style={{ minHeight: 34, padding: '4px 8px' }}
                          value={item.qty}
                          onChange={(e) => {
                            let qVal = Math.max(1, Math.floor(Number(e.target.value) || 1));
                            if (!st.settings.allowNegativeStock && prod.stock != null && qVal > Number(prod.stock)) {
                              qVal = Math.max(1, Number(prod.stock));
                              toast(`Stock limit reached (${prod.stock} available).`, 'warning');
                            }
                            setCart((prev) => prev.map((c, i) => (i === idx ? { ...c, qty: qVal } : c)));
                          }}
                        />
                      </div>
                      <div>
                        <label className="muted" style={{ fontSize: 10.5 }}>Rate (₹)</label>
                        <input
                          className="input"
                          type="number"
                          step="0.01"
                          min="0"
                          style={{ minHeight: 34, padding: '4px 8px' }}
                          value={item.unitPrice}
                          onChange={(e) => setCart((prev) => prev.map((c, i) => (i === idx ? { ...c, unitPrice: e.target.value } : c)))}
                        />
                      </div>
                      <div>
                        <label className="muted" style={{ fontSize: 10.5 }}>Disc/Unit</label>
                        <input
                          className="input"
                          type="number"
                          step="0.01"
                          min="0"
                          style={{ minHeight: 34, padding: '4px 8px' }}
                          value={item.discount}
                          onChange={(e) => setCart((prev) => prev.map((c, i) => (i === idx ? { ...c, discount: e.target.value } : c)))}
                        />
                      </div>
                    </div>
                    <div className={`neg-helper ${belowMin ? 'below-min' : ''}`}>
                      Admin Ref → Supplier: <strong>{formatINRCompact(prod.supplierPrice)}</strong> | Min Sell: <strong>{formatINRCompact(prod.minSellingPrice)}</strong> | Listed: <strong>{formatINRCompact(prod.sellingPrice)}</strong>
                      {belowMin && ' ⚠ Below Min Selling Price!'}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 10 }}>
              <div className="form-group"><label className="form-label">Bill Disc (₹)</label><input className="input" type="number" min="0" value={billDiscount} onChange={(e) => setBillDiscount(e.target.value)} /></div>
              <div className="form-group"><label className="form-label">Extra (₹)</label><input className="input" type="number" min="0" value={extraCharges} onChange={(e) => setExtraCharges(e.target.value)} /></div>
              <div className="form-group"><label className="form-label">Labour (₹)</label><input className="input" type="number" min="0" value={labourCharges} onChange={(e) => setLabourCharges(e.target.value)} /></div>
            </div>

            <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
              <div className="form-group">
                <label className="form-label">Payment Method</label>
                <CustomSelect value={paymentMethod} options={['Cash', 'UPI', 'Bank Transfer', 'Other'].map((m) => ({ value: m, label: m }))} onChange={setPaymentMethod} />
              </div>
              <div className="form-group">
                <label className="form-label">Payment Mode</label>
                <CustomSelect
                  value={paymentMode}
                  options={['Full', 'Partial', 'Pending'].map((m) => ({ value: m, label: m }))}
                  onChange={(m) => {
                    setPaymentMode(m);
                    if (m === 'Partial') setPaidAmount(Math.round(grandTotal / 2));
                  }}
                />
              </div>
            </div>

            {paymentMode === 'Partial' && (
              <div className="form-group" style={{ marginBottom: 10 }}>
                <label className="form-label">Paid Amount (₹)</label>
                <input className="input" type="number" min="0" max={grandTotal} value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} />
              </div>
            )}

            <div style={{ padding: 10, borderRadius: 'var(--radius-sm)', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', marginBottom: 12, fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><strong className="num">{formatINR(subtotal)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, marginTop: 4, color: 'var(--blue-600)' }}><strong>Grand Total</strong><strong className="num">{formatINR(grandTotal)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginTop: 4 }} className="muted"><span>Paid: {formatINR(paid)}</span><span>Balance: {formatINR(balance)}</span></div>
            </div>
            <button type="button" disabled={submitting} className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={generateInvoice}>
              {submitting ? 'Generating...' : 'Generate Invoice'}
            </button>
          </div>
        </div>
      </div>

      {!mobileShowCart && cart.length > 0 && (
        <div className="mobile-cart-bar">
          <div><strong>{cart.length} Items</strong> &bull; <span className="num">{formatINRCompact(grandTotal)}</span></div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setMobileShowCart(true)}>Review Bill →</button>
        </div>
      )}
    </AdminLayout>
  );
}

export function InvoicePreviewPage() {
  const { id } = useParams();
  const { adminData, refreshAdmin, refreshPublic, toast } = useApp();
  const [pdfBusy, setPdfBusy] = useState(false);
  const sheetRef = useRef(null);
  useScrollReveal([Boolean(adminData), id]);
  if (!adminData) return <AdminLayout activeSection="sales"><div className="card card-body">Loading invoice...</div></AdminLayout>;

  const s = adminData.settings;
  const inv = adminData.invoices.find((i) => i.id === id);
  if (!inv) return <AdminLayout activeSection="sales"><div className="card card-body">Invoice not found. <Link to="/admin/sales" className="btn btn-primary btn-sm">Back</Link></div></AdminLayout>;

  const waLines = [
    `*${s.shopName} — Retail Bill*`,
    `Invoice: ${inv.id} | Date: ${inv.date}`,
    `Customer: ${inv.customerName}`,
    '',
    '*Items:*',
    ...inv.items.map((it, idx) => `${idx + 1}. ${it.name} × ${it.qty} = ${formatINRCompact(it.total)}`),
    '',
    `*Grand Total:* ${formatINR(inv.grandTotal)}`,
    `Paid: ${formatINR(inv.paidAmount)} | Balance: ${formatINR(inv.balance)}`,
    `UPI: ${s.upiId}`,
    `Thank you for shopping at ${s.shopName}!`
  ];
  const statusBadgeCls = inv.status === 'Cancelled' ? 'badge-danger' : (inv.paymentStatus === 'Paid' ? 'badge-success' : (inv.paymentStatus === 'Partially Paid' ? 'badge-warning' : 'badge-danger'));
  const statusLabel = inv.status === 'Cancelled' ? 'Cancelled' : inv.paymentStatus;

  const returnToStock = async (idx) => {
    try {
      await api.removeInvoiceItem(inv.id, idx);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      toast('Item returned to stock!', 'success');
    } catch (err) { toast(err.message, 'danger'); }
  };

  const cancelWholeInvoice = async () => {
    try {
      await api.cancelInvoice(inv.id);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      toast(`${inv.id} cancelled & items restored to stock!`, 'info');
    } catch (err) { toast(err.message, 'danger'); }
  };

  const handleDownloadPdf = async () => {
    setPdfBusy(true);
    try {
      await downloadInvoicePdf(sheetRef.current, `${inv.id}.pdf`, toast);
    } finally {
      setPdfBusy(false);
    }
  };

  const handleShareWhatsAppPdf = async () => {
    setPdfBusy(true);
    try {
      await shareInvoicePdfOnWhatsApp({
        element: sheetRef.current,
        filename: `${inv.id}.pdf`,
        phone: inv.customerMobile,
        fallbackText: waLines.join('\n'),
        shopWhatsapp: s.whatsapp,
        toast
      });
    } finally {
      setPdfBusy(false);
    }
  };

  return (
    <AdminLayout activeSection="sales">
      <div className="invoice-top-bar no-print">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Link to="/admin/sales" className="btn btn-outline btn-sm">← Sales History</Link>
          <span className="badge badge-neutral num">Paid: {formatINRCompact(inv.paidAmount)} | Balance: {formatINRCompact(inv.balance)}</span>
        </div>
        <div className="page-header-actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" disabled={pdfBusy} onClick={handleDownloadPdf} className="btn btn-outline btn-sm">
            {pdfBusy ? 'Generating PDF...' : 'Download PDF'}
          </button>
          <button type="button" onClick={() => window.print()} className="btn btn-primary btn-sm">Print Invoice</button>
          <button type="button" disabled={pdfBusy} onClick={handleShareWhatsAppPdf} className="btn btn-whatsapp btn-sm">
            Share PDF on WhatsApp
          </button>
          {inv.status !== 'Cancelled' && inv.balance > 0 && <Link to="/admin/payments" className="btn btn-navy btn-sm">Record Payment</Link>}
          {inv.status === 'Active' && (
            <button type="button" onClick={cancelWholeInvoice} className="btn btn-ghost btn-sm" style={{ color: 'var(--danger-text)' }}>
              Cancel &amp; Restock
            </button>
          )}
        </div>
      </div>

      <div ref={sheetRef} className="invoice-sheet">
        <div className="invoice-header-row">
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div style={{ width: 52, height: 38, flexShrink: 0, marginTop: 2 }}><BrandLogoSvg lightOnDark={false} /></div>
            <div>
              <h2 style={{ margin: 0, fontSize: 21, fontWeight: 800, color: '#0F1E36' }}>{s.shopName}</h2>
              <div style={{ fontSize: 12.5, color: '#4B5563', marginTop: 2 }}>Bicycles, Tricycles, Gas Stoves &amp; Repair Workshop</div>
              <div style={{ fontSize: 12.5, color: '#4B5563', marginTop: 6 }}>{s.address}</div>
              <div style={{ fontSize: 12.5, color: '#4B5563', marginTop: 2 }}>Phone: {s.phone} &bull; WhatsApp: {s.whatsapp} &bull; Email: {s.email}</div>
            </div>
          </div>
          <div style={{ textAlign: 'right', minWidth: 170 }}>
            <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '0.02em', color: '#0F1E36' }}>RETAIL INVOICE</div>
            <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 4 }}># {inv.id}</div>
            <div style={{ fontSize: 12.5, color: '#4B5563', marginTop: 2 }}>Date: {inv.date}</div>
            <div style={{ marginTop: 8 }}><span className={`badge ${statusBadgeCls}`}>{statusLabel}</span></div>
          </div>
        </div>

        <div className="invoice-meta-box">
          <div>
            <div className="invoice-meta-label">Bill To / Customer Details</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#0F1E36' }}>{inv.customerName}</div>
            {inv.customerId && <div style={{ color: '#4B5563' }}>Customer ID: {inv.customerId}</div>}
            <div style={{ color: '#374151', marginTop: 4 }}>Mobile: <strong>{inv.customerMobile || '-'}</strong></div>
            <div style={{ color: '#4B5563' }}>{inv.customerAddress || 'Counter Sale'}</div>
          </div>
          <div>
            <div className="invoice-meta-label">Payment &amp; Billing Details</div>
            <div style={{ color: '#111827' }}><strong>UPI ID:</strong> {s.upiId}</div>
            <div style={{ color: '#374151', marginTop: 4 }}>Method: <strong>{inv.paymentMethod}</strong> &bull; Status: <strong>{statusLabel}</strong></div>
            <div style={{ marginTop: 8 }}><span className="badge badge-warning">Retail Counter Bill &bull; Shop Copy / Customer Copy</span></div>
          </div>
        </div>

        <div className="invoice-items-box table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>S.NO</th><th>PRODUCT DESCRIPTION</th><th>CODE</th><th>QTY</th>
                <th className="text-right">UNIT PRICE</th><th className="text-right">DISC</th><th className="text-right">TOTAL AMOUNT</th>
                {inv.status === 'Active' && <th className="no-print text-right">ITEM ACTION</th>}
              </tr>
            </thead>
            <tbody>
              {inv.items.map((it, i) => (
                <tr key={i}>
                  <td className="num">{i + 1}</td>
                  <td><strong>{it.name}</strong></td>
                  <td>{it.code}</td>
                  <td className="num">{it.qty}</td>
                  <td className="text-right num">{formatINR(it.unitPrice)}</td>
                  <td className="text-right num">{formatINR(it.discount || 0)}</td>
                  <td className="text-right num"><strong>{formatINR(it.total)}</strong></td>
                  {inv.status === 'Active' && (
                    <td className="no-print text-right">
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => returnToStock(i)}>Return to Stock</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="invoice-summary-grid">
          <div>
            <div className="invoice-meta-label">Amount in Words</div>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: '#0F1E36', marginBottom: 14 }}>{amountInWords(inv.grandTotal)}</div>
            <div className="invoice-meta-label">Terms &amp; Conditions</div>
            <div style={{ fontSize: 12, color: '#4B5563', lineHeight: 1.55 }}>{s.invoiceTerms}</div>
          </div>
          <div className="invoice-totals-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}><span>Product Subtotal</span><span className="num">{formatINR(inv.subtotal)}</span></div>
            {inv.billDiscount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}><span>Bill Discount</span><span className="num">-{formatINR(inv.billDiscount)}</span></div>}
            {inv.extraCharges > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}><span>Additional Charges</span><span className="num">{formatINR(inv.extraCharges)}</span></div>}
            {inv.labourCharges > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}><span>Labour / Fitting Charges</span><span className="num">{formatINR(inv.labourCharges)}</span></div>}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0 6px', marginTop: 6, borderTop: '2px solid #0F1E36', fontSize: 17, fontWeight: 800, color: '#0F1E36' }}>
              <span>Grand Total</span><span className="num">{formatINR(inv.grandTotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}><span>Paid Amount</span><span className="num">{formatINR(inv.paidAmount)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontWeight: 700, color: inv.balance > 0 ? '#B91C1C' : '#15803D' }}>
              <span>Remaining Balance</span><span className="num">{formatINR(inv.balance)}</span>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export function SalesHistoryPage() {
  const { adminData, refreshAdmin, refreshPublic, toast } = useApp();
  const [tab, setTab] = useState('sales');
  const [salesPage, setSalesPage] = useState(1);
  const [returnsPage, setReturnsPage] = useState(1);
  useScrollReveal([Boolean(adminData), tab, salesPage, returnsPage]);
  if (!adminData) return <AdminLayout activeSection="sales"><div className="card card-body">Loading sales...</div></AdminLayout>;

  const pageSize = 8;
  const sMax = Math.max(1, Math.ceil(adminData.invoices.length / pageSize));
  const safeSP = Math.min(salesPage, sMax);
  const sSlice = adminData.invoices.slice((safeSP - 1) * pageSize, safeSP * pageSize);

  const rMax = Math.max(1, Math.ceil(adminData.salesReturns.length / pageSize));
  const safeRP = Math.min(returnsPage, rMax);
  const rSlice = adminData.salesReturns.slice((safeRP - 1) * pageSize, safeRP * pageSize);

  const cancelInv = async (id) => {
    try {
      await api.cancelInvoice(id);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      toast(`${id} cancelled, payments voided & stock restored.`, 'info');
    } catch (err) { toast(err.message, 'danger'); }
  };

  return (
    <AdminLayout activeSection="sales">
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales &amp; Returns History</h1>
          <p className="page-sub">All generated invoices &amp; sales return records (completed records preserved)</p>
        </div>
        <div className="page-header-actions"><Link to="/admin/pos" className="btn btn-primary">+ New POS Bill</Link></div>
      </div>

      <div className="tabs tabs-equal-2">
        <button type="button" className={`tab-btn ${tab === 'sales' ? 'active' : ''}`} onClick={() => setTab('sales')}>Sales History ({adminData.invoices.length})</button>
        <button type="button" className={`tab-btn ${tab === 'returns' ? 'active' : ''}`} onClick={() => setTab('returns')}>Returns History ({adminData.salesReturns.length})</button>
      </div>

      {tab === 'sales' ? (
        <>
          <div key="sales-table-card" className="card table-wrap">
            {sSlice.length > 0 ? (
              <table className="table table-responsive-cards">
                <thead><tr><th>Invoice</th><th>Date</th><th>Customer</th><th>Total</th><th>Paid</th><th>Balance</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {sSlice.map((inv) => {
                    const bCls = inv.status === 'Cancelled' ? 'badge-danger' : (inv.paymentStatus === 'Paid' ? 'badge-success' : (inv.paymentStatus === 'Partially Paid' ? 'badge-warning' : 'badge-danger'));
                    return (
                      <tr key={inv.id}>
                        <td data-label="Invoice"><strong>{inv.id}</strong></td>
                        <td data-label="Date">{inv.date}</td>
                        <td data-label="Customer">{inv.customerName}</td>
                        <td data-label="Total" className="num">{formatINRCompact(inv.grandTotal)}</td>
                        <td data-label="Paid" className="num">{formatINRCompact(inv.paidAmount)}</td>
                        <td data-label="Balance" className="num">{formatINRCompact(inv.balance)}</td>
                        <td data-label="Status"><span className={`badge ${bCls}`}>{inv.status === 'Cancelled' ? 'Cancelled' : inv.paymentStatus}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                            <Link to={`/admin/invoice/${encodeURIComponent(inv.id)}`} className="btn btn-outline btn-sm">Invoice</Link>
                            {inv.status !== 'Cancelled' && (
                              <>
                                <Link to={`/admin/return/${encodeURIComponent(inv.id)}`} className="btn btn-ghost btn-sm">Return</Link>
                                <button type="button" className="btn btn-ghost btn-sm" onClick={() => cancelInv(inv.id)}>Cancel</button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="muted" style={{ padding: 24, textAlign: 'center' }}>No invoices generated yet. Create a bill from POS Billing.</div>
            )}
          </div>
          <Pagination totalItems={adminData.invoices.length} pageSize={pageSize} currentPage={safeSP} onPageChange={setSalesPage} />
        </>
      ) : (
        <>
          <div key="returns-table-card" className="card card-body table-wrap">
            {rSlice.length > 0 ? (
              <table className="table table-responsive-cards">
                <thead><tr><th>Return ID</th><th>Invoice</th><th>Date</th><th>Item &amp; Qty</th><th>Condition</th><th>Refund</th><th>Reason</th></tr></thead>
                <tbody>
                  {rSlice.map((sr) => (
                    <tr key={sr.id}>
                      <td data-label="Return ID"><strong>{sr.id}</strong></td>
                      <td data-label="Invoice">{sr.invoiceId}</td>
                      <td data-label="Date">{sr.date}</td>
                      <td data-label="Item">{sr.productName} × {sr.qty}</td>
                      <td data-label="Condition"><span className={`badge ${sr.condition === 'Resalable' ? 'badge-success' : 'badge-warning'}`}>{sr.condition}</span></td>
                      <td data-label="Refund" className="num">{formatINRCompact(sr.refundAmount)}</td>
                      <td data-label="Reason">{sr.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="muted">No sales returns recorded yet.</div>
            )}
          </div>
          <Pagination totalItems={adminData.salesReturns.length} pageSize={pageSize} currentPage={safeRP} onPageChange={setReturnsPage} />
        </>
      )}
    </AdminLayout>
  );
}

export function SalesReturnPage() {
  const { id } = useParams();
  const { adminData, refreshAdmin, refreshPublic, toast } = useApp();
  const navigate = useNavigate();

  const inv = adminData?.invoices.find((i) => i.id === id);
  const [itemIndex, setItemIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [condition, setCondition] = useState('Resalable');
  const [reason, setReason] = useState('');

  if (!adminData) return <AdminLayout activeSection="sales"><div className="card card-body">Loading...</div></AdminLayout>;
  if (!inv) return <AdminLayout activeSection="sales"><div className="card card-body">Invoice not found.</div></AdminLayout>;

  const submit = async (e) => {
    e.preventDefault();
    if (!cleanText(reason)) { toast('Please enter a return reason.', 'danger'); return; }
    try {
      await api.createReturn({ invoiceId: inv.id, itemIndex: Number(itemIndex), qty: Number(qty), condition, reason: cleanText(reason) });
      await Promise.all([refreshAdmin(), refreshPublic()]);
      toast('Sales return recorded.', 'success');
      navigate('/admin/sales');
    } catch (err) { toast(err.message, 'danger'); }
  };

  return (
    <AdminLayout activeSection="sales">
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales Return — {inv.id}</h1>
          <p className="page-sub">Customer: {inv.customerName}</p>
        </div>
        <Link to="/admin/sales" className="btn btn-outline">← Back to Sales</Link>
      </div>
      <div className="card" style={{ padding: 14, marginBottom: 14, background: 'var(--info-bg)' }}>
        <strong>Return Policy:</strong> {adminData.settings.returnPolicy}
      </div>
      <form className="card card-body" onSubmit={submit}>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Select Product to Return</label>
            <CustomSelect
              value={String(itemIndex)}
              options={inv.items.map((it, idx) => ({ value: String(idx), label: `${it.name} (Billed Qty: ${it.qty} @ ${formatINRCompact(it.unitPrice)})` }))}
              onChange={(v) => setItemIndex(Number(v))}
            />
          </div>
          <div className="form-group"><label className="form-label">Return Quantity *</label><input className="input" type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} required /></div>
          <div className="form-group">
            <label className="form-label">Returned Item Condition *</label>
            <CustomSelect
              value={condition}
              options={[
                { value: 'Resalable', label: 'Resalable (Add back to stock)' },
                { value: 'Damaged', label: 'Damaged / Defective (Do not restock)' }
              ]}
              onChange={setCondition}
            />
          </div>
          <div className="form-group"><label className="form-label">Return Reason *</label><input className="input" value={reason} onChange={(e) => setReason(e.target.value)} required placeholder="e.g. Size mismatch / Defective part" /></div>
        </div>
        <div style={{ marginTop: 16 }}><button type="submit" className="btn btn-primary">Record Sales Return &amp; Refund</button></div>
      </form>
    </AdminLayout>
  );
}
