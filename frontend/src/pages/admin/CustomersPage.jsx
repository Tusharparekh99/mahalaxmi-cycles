import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import Pagination from '../../components/Pagination';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { cleanDigits, cleanText, formatINRCompact } from '../../utils/format';
import { useScrollReveal } from '../../utils/scrollReveal';

export function CustomersPage() {
  const { adminData, refreshAdmin, openModal, toast } = useApp();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useScrollReveal([Boolean(adminData)]);
  if (!adminData) return <AdminLayout activeSection="customers"><div className="card card-body">Loading customers...</div></AdminLayout>;

  const q = search.trim().toLowerCase();
  const list = adminData.customers.filter((c) => !q || c.name.toLowerCase().includes(q) || (c.mobile || '').includes(q) || c.id.toLowerCase().includes(q));
  const pageSize = 8;
  const maxP = Math.max(1, Math.ceil(list.length / pageSize));
  const safeP = Math.min(page, maxP);
  const slice = list.slice((safeP - 1) * pageSize, safeP * pageSize);

  const openCustModal = (existing) => {
    openModal(existing ? `Edit Customer — ${existing.id}` : 'Register Customer', (close) => {
      const Form = () => {
        const [name, setName] = useState(existing?.name || '');
        const [mobile, setMobile] = useState(existing?.mobile || '');
        const [whatsapp, setWhatsapp] = useState(existing?.whatsapp || '');
        const [email, setEmail] = useState(existing?.email || '');
        const [city, setCity] = useState(existing?.city || '');
        const [address, setAddress] = useState(existing?.address || '');
        const save = async (e) => {
          e.preventDefault();
          const cname = cleanText(name);
          const cmob = cleanDigits(mobile, 10);
          const cwa = cleanDigits(whatsapp, 10);
          if (!cname || cmob.length !== 10 || (cwa && cwa.length !== 10)) {
            toast('Enter Customer Name and valid 10-digit Mobile/WhatsApp number.', 'danger');
            return;
          }
          try {
            const payload = { name: cname, mobile: cmob, whatsapp: cwa || cmob, email: cleanText(email), city: cleanText(city), address: cleanText(address) };
            if (existing) await api.updateCustomer(existing.id, payload);
            else await api.createCustomer(payload);
            await refreshAdmin();
            toast(existing ? 'Customer updated.' : 'Customer registered!', 'success');
            close();
          } catch (err) { toast(err.message, 'danger'); }
        };
        return (
          <form onSubmit={save}>
            <div className="form-grid">
              <div className="form-group"><label className="form-label">Customer Name *</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} required /></div>
              <div className="form-group"><label className="form-label">Mobile (10 digits) *</label><input className="input" type="tel" inputMode="numeric" maxLength={10} value={mobile} onChange={(e) => setMobile(cleanDigits(e.target.value, 10))} required /></div>
              <div className="form-group"><label className="form-label">WhatsApp Number</label><input className="input" type="tel" inputMode="numeric" maxLength={10} value={whatsapp} onChange={(e) => setWhatsapp(cleanDigits(e.target.value, 10))} /></div>
              <div className="form-group"><label className="form-label">Email (Optional)</label><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
              <div className="form-group"><label className="form-label">City</label><input className="input" value={city} onChange={(e) => setCity(e.target.value)} /></div>
              <div className="form-group full"><label className="form-label">Address</label><input className="input" value={address} onChange={(e) => setAddress(e.target.value)} /></div>
            </div>
            <div style={{ marginTop: 12 }}><button type="submit" className="btn btn-primary">{existing ? 'Save Changes' : 'Save Customer'}</button></div>
          </form>
        );
      };
      return <Form />;
    });
  };

  const toggleActive = async (id) => {
    try {
      await api.toggleCustomer(id);
      await refreshAdmin();
      toast('Customer status updated.', 'info');
    } catch (err) { toast(err.message, 'danger'); }
  };

  return (
    <AdminLayout activeSection="customers">
      <div className="page-header">
        <div><h1 className="page-title">Customer Management (CRM)</h1><p className="page-sub">Search by Name, Mobile or Customer ID · Duplicate mobile numbers prevented</p></div>
        <div className="page-header-actions"><button type="button" className="btn btn-primary" onClick={() => openCustModal(null)}>+ Register Customer</button></div>
      </div>

      <div className="card" style={{ padding: 12, marginBottom: 14 }}>
        <input className="input" placeholder="Search customer name, mobile, or CUST- ID..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </div>

      <div className="card table-wrap">
        <table className="table table-responsive-cards">
          <thead><tr><th>ID</th><th>Name</th><th>Mobile</th><th>City</th><th>Orders / Repairs</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {slice.length === 0 ? (
              <tr><td colSpan={7} className="muted" style={{ textAlign: 'center', padding: 24 }}>No customers match your search.</td></tr>
            ) : slice.map((c) => {
              const invCount = adminData.invoices.filter((i) => i.customerId === c.id && i.status !== 'Cancelled').length;
              const repCount = adminData.repairs.filter((r) => r.customerId === c.id && r.status !== 'Cancelled').length;
              return (
                <tr key={c.id}>
                  <td data-label="ID"><strong>{c.id}</strong></td>
                  <td data-label="Name"><strong>{c.name}</strong></td>
                  <td data-label="Mobile">{c.mobile}</td>
                  <td data-label="City">{c.city || '-'}</td>
                  <td data-label="History">{invCount} bills &bull; {repCount} repairs</td>
                  <td data-label="Status"><span className={`badge ${c.active ? 'badge-success' : 'badge-danger'}`}>{c.active ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      <Link to={`/admin/customer/${encodeURIComponent(c.id)}`} className="btn btn-primary btn-sm">Profile</Link>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => openCustModal(c)}>Edit</button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => toggleActive(c.id)}>{c.active ? 'Deactivate' : 'Activate'}</button>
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

export function CustomerProfilePage() {
  const { id } = useParams();
  const { adminData, refreshAdmin, toast } = useApp();
  const [tab, setTab] = useState('overview');
  const [notes, setNotes] = useState(null);
  useScrollReveal([Boolean(adminData), id]);

  if (!adminData) return <AdminLayout activeSection="customers"><div className="card card-body">Loading...</div></AdminLayout>;
  const c = adminData.customers.find((x) => x.id === id);
  if (!c) return <AdminLayout activeSection="customers"><div className="card card-body">Customer not found.</div></AdminLayout>;

  const invs = adminData.invoices.filter((i) => i.customerId === c.id);
  const activeInvs = invs.filter((i) => i.status !== 'Cancelled');
  const reps = adminData.repairs.filter((r) => r.customerId === c.id);
  const activeReps = reps.filter((r) => r.status !== 'Cancelled');
  const pays = adminData.payments.filter((p) => p.customerId === c.id && p.status !== 'Voided');

  const totalBuy = activeInvs.reduce((s, i) => s + Number(i.grandTotal), 0);
  const totalRep = activeReps.reduce((s, r) => s + Number(r.totalCost), 0);
  const totalPaid = pays.reduce((s, p) => s + Number(p.amount), 0);
  const outBal = activeInvs.reduce((s, i) => s + Number(i.balance), 0) + activeReps.reduce((s, r) => s + Number(r.balance), 0);

  const saveNotes = async (e) => {
    e.preventDefault();
    try {
      await api.updateCustomerNotes(c.id, notes ?? c.notes ?? '');
      await refreshAdmin();
      toast('Customer notes saved.', 'success');
    } catch (err) { toast(err.message, 'danger'); }
  };

  return (
    <AdminLayout activeSection="customers">
      <div className="page-header">
        <div><h1 className="page-title">{c.name} ({c.id})</h1><p className="page-sub">Mobile: {c.mobile}</p></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link to="/admin/customers" className="btn btn-outline btn-sm">← All Customers</Link>
          <Link to={`/admin/pos/${encodeURIComponent(c.id)}`} className="btn btn-primary btn-sm">+ New Bill</Link>
          <Link to={`/admin/repair-new/${encodeURIComponent(c.id)}`} className="btn btn-outline btn-sm">+ New Repair</Link>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="card kpi-card"><div className="kpi-label">Total Purchases</div><div className="kpi-value num">{formatINRCompact(totalBuy)}</div></div>
        <div className="card kpi-card"><div className="kpi-label">Total Repairs</div><div className="kpi-value num">{formatINRCompact(totalRep)}</div></div>
        <div className="card kpi-card"><div className="kpi-label">Total Paid</div><div className="kpi-value num">{formatINRCompact(totalPaid)}</div></div>
        <div className="card kpi-card"><div className="kpi-label">Outstanding</div><div className="kpi-value num" style={{ color: outBal > 0 ? 'var(--danger-text)' : 'var(--success-text)' }}>{formatINRCompact(outBal)}</div></div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="tabs" style={{ border: 'none', margin: 0, padding: 0 }}>
            {['overview', 'purchases', 'invoices', 'repairs', 'payments', 'notes'].map((t) => (
              <button key={t} type="button" className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div className="card-body table-wrap">
          {tab === 'overview' && (
            <>
              <p><strong>Address:</strong> {[c.address, c.city, c.state, c.pin].filter(Boolean).join(', ') || '-'}</p>
              <p><strong>WhatsApp:</strong> {c.whatsapp || c.mobile}</p>
              <p><strong>Registered:</strong> {c.createdAt}</p>
              <p><strong>Notes:</strong> {c.notes || 'None'}</p>
            </>
          )}
          {(tab === 'purchases' || tab === 'invoices') && (
            invs.length ? (
              <table className="table">
                <thead><tr><th>Invoice</th><th>Date</th><th>Total</th><th>Balance</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {invs.map((i) => (
                    <tr key={i.id}><td><strong>{i.id}</strong></td><td>{i.date}</td><td className="num">{formatINRCompact(i.grandTotal)}</td><td className="num">{formatINRCompact(i.balance)}</td><td>{i.status === 'Cancelled' ? 'Cancelled' : i.paymentStatus}</td><td><Link to={`/admin/invoice/${encodeURIComponent(i.id)}`} className="btn btn-outline btn-sm">View</Link></td></tr>
                  ))}
                </tbody>
              </table>
            ) : <div className="muted">No invoices yet.</div>
          )}
          {tab === 'repairs' && (
            reps.length ? (
              <table className="table">
                <thead><tr><th>Job ID</th><th>Date</th><th>Product</th><th>Status</th><th>Total</th><th></th></tr></thead>
                <tbody>
                  {reps.map((r) => (
                    <tr key={r.id}><td><strong>{r.id}</strong></td><td>{r.dateReceived}</td><td>{r.productType} {r.brand}</td><td>{r.status}</td><td className="num">{formatINRCompact(r.totalCost)}</td><td><Link to={`/admin/repair/${encodeURIComponent(r.id)}`} className="btn btn-outline btn-sm">Open</Link></td></tr>
                  ))}
                </tbody>
              </table>
            ) : <div className="muted">No repair jobs yet.</div>
          )}
          {tab === 'payments' && (
            pays.length ? (
              <table className="table">
                <thead><tr><th>Payment ID</th><th>Date</th><th>For</th><th>Method</th><th>Amount</th></tr></thead>
                <tbody>
                  {pays.map((p) => (
                    <tr key={p.id}><td><strong>{p.id}</strong></td><td>{p.date}</td><td>{p.targetType} {p.targetId}</td><td>{p.method}</td><td className="num">{formatINRCompact(p.amount)}</td></tr>
                  ))}
                </tbody>
              </table>
            ) : <div className="muted">No payments recorded.</div>
          )}
          {tab === 'notes' && (
            <form onSubmit={saveNotes}>
              <textarea className="textarea" value={notes ?? c.notes ?? ''} onChange={(e) => setNotes(e.target.value)} />
              <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: 10 }}>Save Notes</button>
            </form>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
