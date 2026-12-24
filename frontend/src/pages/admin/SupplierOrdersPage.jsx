import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import CustomSelect from '../../components/CustomSelect';
import Pagination from '../../components/Pagination';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { buildWhatsAppUrl, cleanDigits, cleanText, safeNonNegMoney } from '../../utils/format';
import { useScrollReveal } from '../../utils/scrollReveal';

export function SupplierOrdersPage() {
  const { adminData, refreshAdmin, refreshPublic, toast } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const tabsRef = useRef(null);

  useScrollReveal([Boolean(adminData)]);
  if (!adminData) return <AdminLayout activeSection="orders"><div className="card card-body">Loading orders...</div></AdminLayout>;

  const q = search.trim().toLowerCase();
  const list = adminData.supplierOrders.filter((o) => {
    if (statusFilter !== 'All' && o.status !== statusFilter) return false;
    if (q && !o.id.toLowerCase().includes(q) && !o.supplierName.toLowerCase().includes(q) && !String(o.supplierWhatsapp || '').includes(q)) return false;
    return true;
  });
  const pageSize = 8;
  const maxP = Math.max(1, Math.ceil(list.length / pageSize));
  const safeP = Math.min(page, maxP);
  const slice = list.slice((safeP - 1) * pageSize, safeP * pageSize);

  const openWhatsApp = async (ord) => {
    const lines = [
      `*Order from ${adminData.settings.shopName}*`,
      `Order ID: ${ord.id}`,
      `Date: ${ord.date}`,
      '',
      '*Items Required:*',
      ...ord.items.map((it, i) => `${i + 1}. ${it.name} — Qty: ${it.qty}`),
      ...(ord.notes ? ['', `Note: ${ord.notes}`] : []),
      '',
      'Please confirm availability & dispatch.'
    ];
    window.open(buildWhatsAppUrl(ord.supplierWhatsapp, lines.join('\n')), '_blank', 'noopener,noreferrer');
    if (ord.status === 'Draft') {
      try {
        await api.markOrderSent(ord.id);
        await refreshAdmin();
        toast('WhatsApp message prepared & Order marked as Ordered.', 'success');
      } catch (err) { toast(err.message, 'danger'); }
    }
  };

  const receiveOrder = async (id) => {
    try {
      await api.receiveOrder(id);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      toast(`${id} marked Received! Inventory updated & items now visible on Public Website.`, 'success');
    } catch (err) { toast(err.message, 'danger'); }
  };

  const cancelOrder = async (id) => {
    try {
      await api.cancelOrder(id);
      await refreshAdmin();
      toast(`${id} cancelled.`, 'info');
    } catch (err) { toast(err.message, 'danger'); }
  };

  return (
    <AdminLayout activeSection="orders">
      <div className="page-header">
        <div>
          <h1 className="page-title">Supplier Orders (WhatsApp)</h1>
          <p className="page-sub">Add Supplier Name &amp; WhatsApp, choose products &amp; qty, send via WhatsApp, and mark Received to update stock &amp; Public Website</p>
        </div>
        <div className="page-header-actions">
          <Link to="/admin/order-new" className="btn btn-whatsapp">+ Create Supplier Order</Link>
        </div>
      </div>

      <div className="card" style={{ padding: 12, marginBottom: 12 }}>
        <input className="input" placeholder="Search order ID, supplier name or WhatsApp..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </div>

      <div className="tabs-bar-wrap">
        <button type="button" className="tabs-scroll-btn" onClick={() => tabsRef.current?.scrollBy({ left: -150, behavior: 'smooth' })}>‹</button>
        <div ref={tabsRef} className="tabs" style={{ border: 'none', paddingBottom: 4 }}>
          {['All', 'Draft', 'Ordered', 'Received', 'Cancelled'].map((s) => (
            <button key={s} type="button" className={`tab-btn ${statusFilter === s ? 'active' : ''}`} onClick={() => { setStatusFilter(s); setPage(1); }}>
              {s}
            </button>
          ))}
        </div>
        <button type="button" className="tabs-scroll-btn" onClick={() => tabsRef.current?.scrollBy({ left: 150, behavior: 'smooth' })}>›</button>
      </div>

      <div className="card table-wrap">
        <table className="table table-responsive-cards">
          <thead><tr><th>Order ID</th><th>Date</th><th>Supplier &amp; WhatsApp</th><th>Products &amp; Qty</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {slice.length === 0 ? (
              <tr><td colSpan={6} className="muted" style={{ textAlign: 'center', padding: 24 }}>No supplier orders match your filter.</td></tr>
            ) : slice.map((o) => {
              const bCls = o.status === 'Received' ? 'badge-success' : (o.status === 'Ordered' ? 'badge-info' : (o.status === 'Cancelled' ? 'badge-danger' : 'badge-warning'));
              return (
                <tr key={o.id}>
                  <td data-label="Order ID"><strong>{o.id}</strong></td>
                  <td data-label="Date">{o.date}</td>
                  <td data-label="Supplier"><strong>{o.supplierName}</strong><div className="muted" style={{ fontSize: 12 }}>WA: {o.supplierWhatsapp}</div></td>
                  <td data-label="Items">{o.items.map((it, idx) => <div key={idx}>{it.name} × {it.qty}</div>)}</td>
                  <td data-label="Status"><span className={`badge ${bCls}`}>{o.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      {o.status !== 'Cancelled' && <button type="button" className="btn btn-whatsapp btn-sm" onClick={() => openWhatsApp(o)}>Send WhatsApp</button>}
                      {(o.status === 'Draft' || o.status === 'Ordered') && (
                        <>
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => receiveOrder(o.id)}>Mark Received</button>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => cancelOrder(o.id)}>Cancel</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Pagination totalItems={list.length} pageSize={pageSize} currentPage={safeP} onPageChange={setPage} />
    </AdminLayout>
  );
}

export function OrderNewPage() {
  const { adminData, refreshAdmin, toast } = useApp();
  const navigate = useNavigate();

  const [supplierName, setSupplierName] = useState('');
  const [supplierWhatsapp, setSupplierWhatsapp] = useState('');
  const [notes, setNotes] = useState('');
  const [rows, setRows] = useState(() => [{
    productId: adminData?.products[0]?.id || '',
    qty: 5,
    unitCost: adminData?.products[0]?.supplierPrice || 0
  }]);

  useScrollReveal([Boolean(adminData)]);
  if (!adminData) return <AdminLayout activeSection="orders"><div className="card card-body">Loading...</div></AdminLayout>;

  const recentSuppliers = Array.from(new Set(adminData.supplierOrders.map((o) => `${o.supplierName}|${o.supplierWhatsapp}`)));
  const prodOpts = adminData.products.map((p) => ({ value: p.id, label: `${p.code} — ${p.name} (Stock: ${p.stock})` }));

  const submitOrder = async (mode) => {
    const sName = cleanText(supplierName);
    const sWa = cleanDigits(supplierWhatsapp, 10);
    if (!sName || sWa.length !== 10) {
      toast('Enter Supplier Name and a valid 10-digit WhatsApp number.', 'danger');
      return;
    }
    const items = rows.filter((r) => r.productId && Number(r.qty) >= 1).map((r) => ({
      productId: r.productId,
      qty: Math.floor(Number(r.qty)),
      unitCost: safeNonNegMoney(r.unitCost)
    }));
    if (!items.length) {
      toast('Add at least one product with quantity >= 1.', 'warning');
      return;
    }
    try {
      const res = await api.createOrder({ supplierName: sName, supplierWhatsapp: sWa, status: mode, notes: cleanText(notes), items });
      const ord = res.data;
      await refreshAdmin();
      if (mode === 'Ordered') {
        const lines = [
          `*Order from ${adminData.settings.shopName}*`,
          `Order ID: ${ord.id}`,
          `Date: ${ord.date}`,
          '',
          '*Items Required:*',
          ...ord.items.map((it, i) => `${i + 1}. ${it.name} — Qty: ${it.qty}`)
        ];
        window.open(buildWhatsAppUrl(ord.supplierWhatsapp, lines.join('\n')), '_blank', 'noopener,noreferrer');
      }
      toast(mode === 'Ordered' ? 'WhatsApp order created & opened.' : `${ord.id} saved as Draft.`, 'success');
      navigate('/admin/orders');
    } catch (err) { toast(err.message, 'danger'); }
  };

  return (
    <AdminLayout activeSection="orders">
      <div className="page-header">
        <div>
          <h1 className="page-title">Create Supplier Order</h1>
          <p className="page-sub">No Supplier ID required — send item list straight to Supplier WhatsApp</p>
        </div>
        <Link to="/admin/orders" className="btn btn-outline">← Back to Orders</Link>
      </div>
      <div className="card card-body">
        {recentSuppliers.length > 0 && (
          <div style={{ marginBottom: 12, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="muted" style={{ fontSize: 12 }}>Quick-pick supplier:</span>
            {recentSuppliers.map((rs) => {
              const [n, w] = rs.split('|');
              return (
                <button key={rs} type="button" className="btn btn-outline btn-sm" onClick={() => { setSupplierName(n || ''); setSupplierWhatsapp(cleanDigits(w, 10)); }}>
                  {n}
                </button>
              );
            })}
          </div>
        )}
        <div className="form-grid" style={{ marginBottom: 16 }}>
          <div className="form-group"><label className="form-label">Supplier Name *</label><input className="input" value={supplierName} onChange={(e) => setSupplierName(e.target.value)} required placeholder="e.g. Patel Cycle Distributors" /></div>
          <div className="form-group"><label className="form-label">Supplier WhatsApp Number *</label><input className="input" type="tel" inputMode="numeric" maxLength={10} value={supplierWhatsapp} onChange={(e) => setSupplierWhatsapp(cleanDigits(e.target.value, 10))} required placeholder="10-digit WhatsApp number" /></div>
          <div className="form-group full"><label className="form-label">Order Notes</label><input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Urgent delivery / transport note" /></div>
        </div>
        <h3 style={{ margin: '0 0 10px' }}>Products &amp; Quantities</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
          {rows.map((r, idx) => (
            <div key={idx} className="card ord-row-grid">
              <CustomSelect
                value={r.productId}
                options={prodOpts}
                onChange={(pid) => {
                  const p = adminData.products.find((x) => x.id === pid);
                  setRows((prev) => prev.map((it, i) => (i === idx ? { ...it, productId: pid, unitCost: p?.supplierPrice || 0 } : it)));
                }}
              />
              <input className="input" type="number" min="1" value={r.qty} onChange={(e) => setRows((prev) => prev.map((it, i) => (i === idx ? { ...it, qty: e.target.value } : it)))} />
              <input className="input" type="number" step="0.01" min="0" value={r.unitCost} onChange={(e) => setRows((prev) => prev.map((it, i) => (i === idx ? { ...it, unitCost: e.target.value } : it)))} />
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => rows.length > 1 && setRows((prev) => prev.filter((_, i) => i !== idx))}>✕</button>
            </div>
          ))}
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setRows((prev) => [...prev, { productId: adminData.products[0]?.id || '', qty: 5, unitCost: adminData.products[0]?.supplierPrice || 0 }])}>
          + Add Another Product
        </button>
        <div style={{ marginTop: 18, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline" onClick={() => submitOrder('Draft')}>Save as Draft</button>
          <button type="button" className="btn btn-whatsapp" onClick={() => submitOrder('Ordered')}>📲 Save &amp; Send on WhatsApp</button>
        </div>
      </div>
    </AdminLayout>
  );
}
