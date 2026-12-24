import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import Pagination from '../../components/Pagination';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { cleanText, formatINRCompact, roundMoney } from '../../utils/format';
import { useScrollReveal } from '../../utils/scrollReveal';

export function PricingPage() {
  const { adminData, refreshAdmin, refreshPublic, toast } = useApp();
  const [edits, setEdits] = useState({});
  useScrollReveal([Boolean(adminData)]);
  if (!adminData) return <AdminLayout activeSection="pricing"><div className="card card-body">Loading pricing...</div></AdminLayout>;

  const getVal = (p, key) => (edits[p.id]?.[key] !== undefined ? edits[p.id][key] : p[key]);
  const setVal = (id, key, val) => setEdits((prev) => ({ ...prev, [id]: { ...(prev[id] || {}), [key]: val } }));

  const savePrice = async (p) => {
    const sup = roundMoney(getVal(p, 'supplierPrice'));
    const minP = roundMoney(getVal(p, 'minSellingPrice'));
    const sell = roundMoney(getVal(p, 'sellingPrice'));
    if (sup < 0 || minP < 0 || sell < 0) { toast('Prices cannot be negative.', 'danger'); return; }
    if (minP < sup) { toast('Min Selling Price cannot be lower than Supplier Cost.', 'warning'); return; }
    if (sell < minP) { toast('Listed Price cannot be lower than Min Selling Price.', 'warning'); return; }
    try {
      await api.updatePricing(p.id, { supplierPrice: sup, minSellingPrice: minP, sellingPrice: sell });
      await Promise.all([refreshAdmin(), refreshPublic()]);
      toast(`Pricing updated for ${p.name}`, 'success');
    } catch (err) { toast(err.message, 'danger'); }
  };

  return (
    <AdminLayout activeSection="pricing">
      <div className="page-header">
        <div>
          <h1 className="page-title">Pricing Management (Negotiation Control)</h1>
          <p className="page-sub">Maintain Actual Supplier Price, Minimum Floor Price, and Listed Selling Price for smart customer bargaining</p>
        </div>
      </div>
      <div className="card table-wrap">
        <table className="table table-responsive-cards">
          <thead><tr><th>Product</th><th>Supplier Cost (₹)</th><th>Min Selling Price (₹)</th><th>Listed Price (₹)</th><th>Min Margin</th><th>Action</th></tr></thead>
          <tbody>
            {adminData.products.map((p) => {
              const sup = roundMoney(getVal(p, 'supplierPrice'));
              const minP = roundMoney(getVal(p, 'minSellingPrice'));
              const minMargin = roundMoney(minP - sup);
              return (
                <tr key={p.id}>
                  <td data-label="Product"><strong>{p.name}</strong><div className="muted" style={{ fontSize: 11.5 }}>{p.code}</div></td>
                  <td data-label="Supplier Cost"><input className="input" type="number" step="0.01" style={{ maxWidth: 120 }} value={getVal(p, 'supplierPrice')} onChange={(e) => setVal(p.id, 'supplierPrice', e.target.value)} /></td>
                  <td data-label="Min Price"><input className="input" type="number" step="0.01" style={{ maxWidth: 120 }} value={getVal(p, 'minSellingPrice')} onChange={(e) => setVal(p.id, 'minSellingPrice', e.target.value)} /></td>
                  <td data-label="Listed Price"><input className="input" type="number" step="0.01" style={{ maxWidth: 120 }} value={getVal(p, 'sellingPrice')} onChange={(e) => setVal(p.id, 'sellingPrice', e.target.value)} /></td>
                  <td data-label="Min Margin"><span className={`badge ${minMargin >= 0 ? 'badge-success' : 'badge-danger'} num`}>{formatINRCompact(minMargin)}</span></td>
                  <td><button type="button" className="btn btn-primary btn-sm" onClick={() => savePrice(p)}>Save</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}

export function InventoryPage({ initialTab = 'all' }) {
  const { adminData, refreshAdmin, refreshPublic, openModal, toast } = useApp();
  const [invTab, setInvTab] = useState(initialTab);
  const [page, setPage] = useState(1);

  useScrollReveal([Boolean(adminData)]);
  if (!adminData) return <AdminLayout activeSection="inventory"><div className="card card-body">Loading inventory...</div></AdminLayout>;

  const st = adminData;
  const costVal = st.products.reduce((s, p) => s + Number(p.stock) * Number(p.supplierPrice), 0);
  const sellVal = st.products.reduce((s, p) => s + Number(p.stock) * Number(p.sellingPrice), 0);

  const filtered = st.products.filter((p) => {
    if (invTab === 'low') return p.stock > 0 && p.stock <= p.minStock;
    if (invTab === 'out') return p.stock <= 0;
    return true;
  });
  const pageSize = 8;
  const maxP = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safeP = Math.min(page, maxP);
  const slice = filtered.slice((safeP - 1) * pageSize, safeP * pageSize);

  const openAdjust = (prod, sign) => {
    openModal(`${sign > 0 ? 'Add Stock' : 'Reduce Stock'} — ${prod.name}`, (close) => {
      const Form = () => {
        const [qty, setQty] = useState('1');
        const [remarks, setRemarks] = useState('');
        const submit = async (e) => {
          e.preventDefault();
          const n = Number(qty);
          if (!Number.isFinite(n) || n <= 0) { toast('Quantity must be a positive number.', 'danger'); return; }
          if (!cleanText(remarks)) { toast('Please enter a reason or remark.', 'danger'); return; }
          try {
            await api.adjustStock({ productId: prod.id, delta: sign * n, remarks: cleanText(remarks) });
            await Promise.all([refreshAdmin(), refreshPublic()]);
            toast('Stock updated.', 'success');
            close();
          } catch (err) { toast(err.message, 'danger'); }
        };
        return (
          <form onSubmit={submit}>
            <div className="form-group" style={{ marginBottom: 10 }}><label className="form-label">Quantity</label><input className="input" type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} required /></div>
            <div className="form-group" style={{ marginBottom: 12 }}><label className="form-label">Reason / Remarks</label><input className="input" value={remarks} onChange={(e) => setRemarks(e.target.value)} required placeholder="e.g. Physical stock count / Damage" /></div>
            <button type="submit" className="btn btn-primary">Confirm Adjustment</button>
          </form>
        );
      };
      return <Form />;
    });
  };

  return (
    <AdminLayout activeSection="inventory">
      <div className="page-header">
        <div>
          <h1 className="page-title">Inventory &amp; Stock Management</h1>
          <p className="page-sub">Live stock levels, valuation, adjustments &amp; movement history</p>
        </div>
        <div className="page-header-actions" style={{ display: 'flex', gap: 8 }}>
          <Link to="/admin/stock-history" className="btn btn-outline">Movement Ledger</Link>
          <Link to="/admin/order-new" className="btn btn-whatsapp">+ Order Stock</Link>
        </div>
      </div>

      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))' }}>
        <div className="card kpi-card"><div className="kpi-label">Stock Valuation (Cost)</div><div className="kpi-value num">{formatINRCompact(costVal)}</div></div>
        <div className="card kpi-card"><div className="kpi-label">Stock Valuation (Retail)</div><div className="kpi-value num">{formatINRCompact(sellVal)}</div></div>
        <div className="card kpi-card"><div className="kpi-label">Low Stock Alerts</div><div className="kpi-value num" style={{ color: 'var(--warning-text)' }}>{st.products.filter((p) => p.stock > 0 && p.stock <= p.minStock).length}</div></div>
        <div className="card kpi-card"><div className="kpi-label">Out of Stock</div><div className="kpi-value num" style={{ color: 'var(--danger-text)' }}>{st.products.filter((p) => p.stock <= 0).length}</div></div>
      </div>

      <div className="tabs">
        {[
          { id: 'all', label: `All Stock (${st.products.length})` },
          { id: 'low', label: 'Low Stock' },
          { id: 'out', label: 'Out of Stock' }
        ].map((t) => (
          <button key={t.id} type="button" className={`tab-btn ${invTab === t.id ? 'active' : ''}`} onClick={() => { setInvTab(t.id); setPage(1); }}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="card table-wrap">
        <table className="table table-responsive-cards">
          <thead><tr><th>SKU</th><th>Product</th><th>Available</th><th>Min Level</th><th>Cost Value</th><th>Adjust Stock</th></tr></thead>
          <tbody>
            {slice.map((p) => {
              const bCls = p.stock <= 0 ? 'badge-danger' : (p.stock <= p.minStock ? 'badge-warning' : 'badge-success');
              return (
                <tr key={p.id}>
                  <td data-label="SKU"><strong>{p.code}</strong></td>
                  <td data-label="Product"><strong>{p.name}</strong></td>
                  <td data-label="Available"><span className={`badge ${bCls}`}>{p.stock} {p.unit}</span></td>
                  <td data-label="Min Level" className="num">{p.minStock}</td>
                  <td data-label="Cost Value" className="num">{formatINRCompact(p.stock * p.supplierPrice)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => openAdjust(p, 1)}>+ Add</button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => openAdjust(p, -1)}>- Reduce</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Pagination totalItems={filtered.length} pageSize={pageSize} currentPage={safeP} onPageChange={setPage} />
    </AdminLayout>
  );
}

export function StockHistoryPage() {
  const { adminData } = useApp();
  const [page, setPage] = useState(1);
  useScrollReveal([Boolean(adminData)]);
  if (!adminData) return <AdminLayout activeSection="inventory"><div className="card card-body">Loading ledger...</div></AdminLayout>;

  const ledger = adminData.stockLedger;
  const pageSize = 8;
  const maxP = Math.max(1, Math.ceil(ledger.length / pageSize));
  const safeP = Math.min(page, maxP);
  const slice = ledger.slice((safeP - 1) * pageSize, safeP * pageSize);

  return (
    <AdminLayout activeSection="inventory">
      <div className="page-header">
        <div>
          <h1 className="page-title">Stock Movement History</h1>
          <p className="page-sub">Immutable audit ledger of every stock change</p>
        </div>
        <Link to="/admin/inventory" className="btn btn-outline">← Back to Inventory</Link>
      </div>
      <div className="card table-wrap">
        <table className="table table-responsive-cards">
          <thead><tr><th>Date</th><th>Product</th><th>Type</th><th>Prev</th><th>Change</th><th>New</th><th>Ref</th><th>Admin / Remarks</th></tr></thead>
          <tbody>
            {slice.map((l) => (
              <tr key={l.id}>
                <td data-label="Date">{l.date}</td>
                <td data-label="Product"><strong>{l.productName}</strong></td>
                <td data-label="Type">{l.type}</td>
                <td data-label="Prev" className="num">{l.prevQty}</td>
                <td data-label="Change"><span className={`badge ${l.delta >= 0 ? 'badge-success' : 'badge-danger'} num`}>{l.delta > 0 ? `+${l.delta}` : l.delta}</span></td>
                <td data-label="New" className="num"><strong>{l.newQty}</strong></td>
                <td data-label="Ref">{l.ref}</td>
                <td data-label="Remarks">{l.user}{l.remarks ? ` — ${l.remarks}` : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination totalItems={ledger.length} pageSize={pageSize} currentPage={safeP} onPageChange={setPage} />
    </AdminLayout>
  );
}
