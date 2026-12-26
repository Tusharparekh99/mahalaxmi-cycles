import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import CustomSelect from '../../components/CustomSelect';
import Pagination from '../../components/Pagination';
import { BrandLogoSvg } from '../../components/SvgArt';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { amountInWords, buildWhatsAppUrl, cleanDigits, cleanText, formatINR, formatINRCompact, localDateISO, safeNonNegMoney } from '../../utils/format';
import { downloadInvoicePdf, shareInvoicePdfOnWhatsApp } from '../../utils/invoicePdf';
import { useScrollReveal } from '../../utils/scrollReveal';

const REPAIR_STATUSES = [
  'Received', 'Inspection Pending', 'Diagnosis Completed', 'Estimate Pending',
  'Customer Approval Pending', 'Repair In Progress', 'Waiting for Spare Parts',
  'Repair Completed', 'Ready for Delivery', 'Delivered', 'Cancelled'
];

export function RepairListPage() {
  const { adminData } = useApp();
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const tabsRef = useRef(null);

  useScrollReveal([Boolean(adminData)]);
  if (!adminData) return <AdminLayout activeSection="repairs"><div className="card card-body">Loading repairs...</div></AdminLayout>;

  const list = adminData.repairs.filter((r) => statusFilter === 'All' || r.status === statusFilter);
  const pageSize = 8;
  const maxP = Math.max(1, Math.ceil(list.length / pageSize));
  const safeP = Math.min(page, maxP);
  const slice = list.slice((safeP - 1) * pageSize, safeP * pageSize);

  return (
    <AdminLayout activeSection="repairs">
      <div className="page-header">
        <div>
          <h1 className="page-title">Repair &amp; Service Management</h1>
          <p className="page-sub">Bicycles, Tricycles &amp; Gas Stoves — track status, spares, optional advance &amp; billing</p>
        </div>
        <div className="page-header-actions"><Link to="/admin/repair-new" className="btn btn-primary">+ New Repair Job</Link></div>
      </div>

      <div className="tabs-bar-wrap">
        <button type="button" className="tabs-scroll-btn" onClick={() => tabsRef.current?.scrollBy({ left: -150, behavior: 'smooth' })}>‹</button>
        <div ref={tabsRef} className="tabs" style={{ border: 'none', paddingBottom: 4 }}>
          {['All', ...REPAIR_STATUSES].map((s) => (
            <button key={s} type="button" className={`tab-btn ${statusFilter === s ? 'active' : ''}`} onClick={() => { setStatusFilter(s); setPage(1); }}>
              {s}
            </button>
          ))}
        </div>
        <button type="button" className="tabs-scroll-btn" onClick={() => tabsRef.current?.scrollBy({ left: 150, behavior: 'smooth' })}>›</button>
      </div>

      <div className="card table-wrap">
        <table className="table table-responsive-cards">
          <thead><tr><th>Job ID</th><th>Customer</th><th>Product</th><th>Complaint</th><th>Status</th><th>Total / Bal</th><th>Actions</th></tr></thead>
          <tbody>
            {slice.map((r) => {
              const bCls = r.status === 'Delivered' || r.status === 'Repair Completed' ? 'badge-success' : (r.status === 'Cancelled' ? 'badge-danger' : 'badge-info');
              return (
                <tr key={r.id}>
                  <td data-label="Job ID"><strong>{r.id}</strong><div className="muted" style={{ fontSize: 11 }}>{r.dateReceived}</div></td>
                  <td data-label="Customer"><strong>{r.customerName}</strong><div className="muted" style={{ fontSize: 11.5 }}>{r.customerMobile}</div></td>
                  <td data-label="Product">{r.productType} · {r.brand} {r.model}</td>
                  <td data-label="Complaint">{(r.complaint || '').slice(0, 52)}</td>
                  <td data-label="Status"><span className={`badge ${bCls}`}>{r.status}</span></td>
                  <td data-label="Total / Bal" className="num">{formatINRCompact(r.totalCost)}<div className="muted" style={{ fontSize: 11 }}>Bal: {formatINRCompact(r.balance)}</div></td>
                  <td><Link to={`/admin/repair/${encodeURIComponent(r.id)}`} className="btn btn-primary btn-sm">Open Job</Link></td>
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

export function RepairNewPage() {
  const { customerId: preCust } = useParams();
  const { adminData, refreshAdmin, toast } = useApp();
  const navigate = useNavigate();

  const [customerId, setCustomerId] = useState(preCust || '');
  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [productType, setProductType] = useState('Bicycle');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [expectedDelivery, setExpectedDelivery] = useState(localDateISO());
  const [estimatedCharges, setEstimatedCharges] = useState(250);
  const [advancePaid, setAdvancePaid] = useState(0);
  const [advanceMethod, setAdvanceMethod] = useState('Cash');
  const [accessoriesReceived, setAccessoriesReceived] = useState('');
  const [condition, setCondition] = useState('');
  const [complaint, setComplaint] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');

  useEffect(() => {
    if (!adminData || !customerId) return;
    const c = adminData.customers.find((x) => x.id === customerId);
    if (c) {
      setCustomerName(c.name);
      setCustomerMobile(cleanDigits(c.mobile, 10));
    }
  }, [adminData, customerId]);

  if (!adminData) return <AdminLayout activeSection="repairs"><div className="card card-body">Loading...</div></AdminLayout>;

  const submit = async (e) => {
    e.preventDefault();
    const cname = cleanText(customerName);
    const cmob = cleanDigits(customerMobile, 10);
    const comp = cleanText(complaint);
    if (!cname || cmob.length !== 10 || !comp) {
      toast('Enter Customer Name, a valid 10-digit Mobile Number, and Problem/Complaint.', 'danger');
      return;
    }
    try {
      const res = await api.createRepair({
        customerId: customerId || null,
        customerName: cname,
        customerMobile: cmob,
        productType,
        brand: cleanText(brand) || '-',
        model: cleanText(model),
        expectedDelivery,
        estimatedCharges: safeNonNegMoney(estimatedCharges),
        advancePaid: safeNonNegMoney(advancePaid),
        advanceMethod,
        accessoriesReceived: cleanText(accessoriesReceived),
        condition: cleanText(condition),
        complaint: comp,
        customerNotes: cleanText(customerNotes)
      });
      await refreshAdmin();
      toast(`Repair Job ${res.data.id} registered!`, 'success');
      navigate(`/admin/repair/${encodeURIComponent(res.data.id)}`);
    } catch (err) { toast(err.message, 'danger'); }
  };

  return (
    <AdminLayout activeSection="repairs">
      <div className="page-header">
        <div><h1 className="page-title">New Repair Registration</h1><p className="page-sub">Job ID generated automatically · Advance payment is optional</p></div>
        <Link to="/admin/repairs" className="btn btn-outline">← Back to Repairs</Link>
      </div>
      <form className="card card-body" onSubmit={submit}>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Select Registered Customer</label>
            <CustomSelect
              value={customerId}
              options={[{ value: '', label: '-- Walk-in / New Below --' }, ...adminData.customers.map((c) => ({ value: c.id, label: `${c.name} (${c.mobile})` }))]}
              onChange={setCustomerId}
            />
          </div>
          <div className="form-group"><label className="form-label">Customer Name *</label><input className="input" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required /></div>
          <div className="form-group"><label className="form-label">Mobile Number (10 digits) *</label><input className="input" type="tel" inputMode="numeric" maxLength={10} value={customerMobile} onChange={(e) => setCustomerMobile(cleanDigits(e.target.value, 10))} required /></div>
          <div className="form-group">
            <label className="form-label">Product Type *</label>
            <CustomSelect value={productType} options={['Bicycle', 'Tricycle', 'Gas Stove', 'Other'].map((t) => ({ value: t, label: t }))} onChange={setProductType} />
          </div>
          <div className="form-group"><label className="form-label">Brand</label><input className="input" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. Hero, Prestige" /></div>
          <div className="form-group"><label className="form-label">Model</label><input className="input" value={model} onChange={(e) => setModel(e.target.value)} placeholder="e.g. 26T MTB / 2-Burner" /></div>
          <div className="form-group"><label className="form-label">Expected Delivery Date</label><input className="input" type="date" value={expectedDelivery} onChange={(e) => setExpectedDelivery(e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Estimated Charges (₹)</label><input className="input" type="number" min="0" value={estimatedCharges} onChange={(e) => setEstimatedCharges(e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Optional Advance Payment (₹)</label><input className="input" type="number" min="0" value={advancePaid} onChange={(e) => setAdvancePaid(e.target.value)} /></div>
          <div className="form-group">
            <label className="form-label">Advance Method</label>
            <CustomSelect value={advanceMethod} options={['Cash', 'UPI', 'Bank Transfer'].map((m) => ({ value: m, label: m }))} onChange={setAdvanceMethod} />
          </div>
          <div className="form-group"><label className="form-label">Accessories Received With Product</label><input className="input" value={accessoriesReceived} onChange={(e) => setAccessoriesReceived(e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Product Condition</label><input className="input" value={condition} onChange={(e) => setCondition(e.target.value)} /></div>
          <div className="form-group full"><label className="form-label">Problem / Complaint *</label><textarea className="textarea" value={complaint} onChange={(e) => setComplaint(e.target.value)} required placeholder="Describe the issue..." /></div>
          <div className="form-group full"><label className="form-label">Customer Notes</label><input className="input" value={customerNotes} onChange={(e) => setCustomerNotes(e.target.value)} /></div>
        </div>
        <div style={{ marginTop: 16 }}><button type="submit" className="btn btn-primary btn-lg">Register Repair Job</button></div>
      </form>
    </AdminLayout>
  );
}

export function RepairDetailsPage() {
  const { id } = useParams();
  const { adminData, refreshAdmin, refreshPublic, openModal, toast } = useApp();
  const r = adminData?.repairs.find((x) => x.id === id);

  const [form, setForm] = useState(null);
  const [spareProdId, setSpareProdId] = useState('');
  const [spareQty, setSpareQty] = useState(1);

  useEffect(() => {
    if (r) {
      setForm({
        status: r.status,
        expectedDelivery: r.expectedDelivery || '',
        diagnosis: r.diagnosis || '',
        workDetails: r.workDetails || '',
        inspectionCharges: r.inspectionCharges || 0,
        labourCharges: r.labourCharges || 0,
        additionalCharges: r.additionalCharges || 0,
        discount: r.discount || 0
      });
    }
    if (adminData?.products?.length && !spareProdId) {
      const first = adminData.products.find((p) => p.active);
      if (first) setSpareProdId(first.id);
    }
  }, [r, adminData, spareProdId]);

  useScrollReveal([Boolean(r)]);
  if (!adminData) return <AdminLayout activeSection="repairs"><div className="card card-body">Loading...</div></AdminLayout>;
  if (!r || !form) return <AdminLayout activeSection="repairs"><div className="card card-body">Repair job not found.</div></AdminLayout>;

  const waUrl = buildWhatsAppUrl(
    r.customerMobile,
    `Hello ${r.customerName}, your repair job ${r.id} (${r.productType} - ${r.brand}) at ${adminData.settings.shopName} is currently: ${r.status}. Total: ${formatINRCompact(r.totalCost)}, Balance Due: ${formatINRCompact(r.balance)}.`,
    adminData.settings.whatsapp
  );

  const saveUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.updateRepair(r.id, {
        ...form,
        inspectionCharges: safeNonNegMoney(form.inspectionCharges),
        labourCharges: safeNonNegMoney(form.labourCharges),
        additionalCharges: safeNonNegMoney(form.additionalCharges),
        discount: safeNonNegMoney(form.discount)
      });
      await Promise.all([refreshAdmin(), refreshPublic()]);
      toast(form.status === 'Cancelled' ? 'Repair cancelled & spare parts restored to stock.' : 'Repair job updated.', 'success');
    } catch (err) { toast(err.message, 'danger'); }
  };

  const addSpare = async (e) => {
    e.preventDefault();
    try {
      await api.addRepairSpare(r.id, { productId: spareProdId, qty: Math.max(1, Math.floor(Number(spareQty) || 1)), custom: false });
      await Promise.all([refreshAdmin(), refreshPublic()]);
      toast('Spare part added & stock updated.', 'success');
    } catch (err) { toast(err.message, 'danger'); }
  };

  const openCustomPart = () => {
    openModal('Add Custom Repair Item', (close) => {
      const Form = () => {
        const [name, setName] = useState('');
        const [qty, setQty] = useState(1);
        const [unitPrice, setUnitPrice] = useState(0);
        const submit = async (e) => {
          e.preventDefault();
          if (!cleanText(name)) { toast('Enter part name.', 'danger'); return; }
          try {
            await api.addRepairSpare(r.id, { name: cleanText(name), qty: Math.max(1, Math.floor(Number(qty) || 1)), unitPrice: safeNonNegMoney(unitPrice), custom: true });
            await refreshAdmin();
            close();
          } catch (err) { toast(err.message, 'danger'); }
        };
        return (
          <form onSubmit={submit}>
            <div className="form-grid">
              <div className="form-group full"><label className="form-label">Part / Item Name *</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} required /></div>
              <div className="form-group"><label className="form-label">Qty *</label><input className="input" type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} required /></div>
              <div className="form-group"><label className="form-label">Unit Price (₹) *</label><input className="input" type="number" min="0" step="0.01" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} required /></div>
            </div>
            <div style={{ marginTop: 12 }}><button type="submit" className="btn btn-primary">Add Item</button></div>
          </form>
        );
      };
      return <Form />;
    });
  };

  const removeSpare = async (idx) => {
    try {
      await api.removeRepairSpare(r.id, idx);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      toast('Spare part removed.', 'info');
    } catch (err) { toast(err.message, 'danger'); }
  };

  const openPayModal = () => {
    openModal(`Record Repair Payment — ${r.id}`, (close) => {
      const Form = () => {
        const [amount, setAmount] = useState(r.balance);
        const [method, setMethod] = useState('Cash');
        const [notes, setNotes] = useState('');
        const submit = async (e) => {
          e.preventDefault();
          try {
            await api.recordPayment({ targetType: 'Repair', targetId: r.id, amount: safeNonNegMoney(amount), method, notes: notes || 'Repair Payment' });
            await refreshAdmin();
            toast('Payment recorded!', 'success');
            close();
          } catch (err) { toast(err.message, 'danger'); }
        };
        return (
          <form onSubmit={submit}>
            <div className="form-grid">
              <div className="form-group"><label className="form-label">Amount (₹)</label><input className="input" type="number" min="1" step="0.01" max={r.balance} value={amount} onChange={(e) => setAmount(e.target.value)} required /></div>
              <div className="form-group"><label className="form-label">Method</label><CustomSelect value={method} options={['Cash', 'UPI', 'Bank Transfer'].map((m) => ({ value: m, label: m }))} onChange={setMethod} /></div>
              <div className="form-group full"><label className="form-label">Reference / Notes</label><input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
            </div>
            <div style={{ marginTop: 12 }}><button type="submit" className="btn btn-primary">Save Payment</button></div>
          </form>
        );
      };
      return <Form />;
    });
  };

  const openReceipt = () => {
    const s = adminData.settings;
    openModal(`Repair Receipt — ${r.id}`, () => (
      <>
        <div style={{ fontSize: 13.5, lineHeight: 1.6 }}>
          <strong>{s.shopName}</strong> (Call: {s.phone} | WA: {s.whatsapp})<br />
          <strong>Job ID:</strong> {r.id} | <strong>Date:</strong> {r.dateReceived}<br />
          <strong>Customer:</strong> {r.customerName} ({r.customerMobile})<br />
          <strong>Product:</strong> {r.productType} - {r.brand} {r.model}<br />
          <strong>Complaint:</strong> {r.complaint}<br />
          <strong>Expected Delivery:</strong> {r.expectedDelivery} | <strong>Estimated:</strong> {formatINRCompact(r.estimatedCharges)}<br />
          <strong>Advance Paid:</strong> {formatINRCompact(r.advancePaid)}
        </div>
        <div className="no-print" style={{ marginTop: 12 }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              document.body.classList.add('printing-modal');
              window.print();
              setTimeout(() => document.body.classList.remove('printing-modal'), 300);
            }}
          >
            Print Receipt
          </button>
        </div>
      </>
    ));
  };

  return (
    <AdminLayout activeSection="repairs">
      <div className="page-header no-print">
        <div>
          <h1 className="page-title">Repair Job {r.id}</h1>
          <p className="page-sub">{r.customerName} ({r.customerMobile}) · {r.productType} {r.brand}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link to="/admin/repairs" className="btn btn-outline btn-sm">← All Repairs</Link>
          <button type="button" className="btn btn-outline btn-sm" onClick={openReceipt}>Repair Receipt</button>
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm">WhatsApp Update</a>
          <Link to={`/admin/repair-invoice/${encodeURIComponent(r.id)}`} className="btn btn-primary btn-sm">Repair Invoice</Link>
        </div>
      </div>

      <div className="grid-2">
        <form className="card" onSubmit={saveUpdate}>
          <div className="card-header"><strong>Diagnosis, Status &amp; Charges</strong></div>
          <div className="card-body">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Repair Status</label>
                <CustomSelect value={form.status} options={REPAIR_STATUSES.map((s) => ({ value: s, label: s }))} onChange={(v) => setForm({ ...form, status: v })} />
              </div>
              <div className="form-group"><label className="form-label">Expected Delivery</label><input className="input" type="date" value={form.expectedDelivery} onChange={(e) => setForm({ ...form, expectedDelivery: e.target.value })} /></div>
              <div className="form-group full"><label className="form-label">Customer Complaint</label><input className="input" value={r.complaint} readOnly /></div>
              <div className="form-group full"><label className="form-label">Diagnosis</label><textarea className="textarea" value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} /></div>
              <div className="form-group full"><label className="form-label">Repair Work Details</label><textarea className="textarea" value={form.workDetails} onChange={(e) => setForm({ ...form, workDetails: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Inspection Charges (₹)</label><input className="input" type="number" min="0" step="0.01" value={form.inspectionCharges} onChange={(e) => setForm({ ...form, inspectionCharges: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Labour Charges (₹)</label><input className="input" type="number" min="0" step="0.01" value={form.labourCharges} onChange={(e) => setForm({ ...form, labourCharges: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Additional Charges (₹)</label><input className="input" type="number" min="0" step="0.01" value={form.additionalCharges} onChange={(e) => setForm({ ...form, additionalCharges: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Discount (₹)</label><input className="input" type="number" min="0" step="0.01" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} /></div>
            </div>
            <div style={{ marginTop: 14 }}><button type="submit" className="btn btn-primary">Save Diagnosis &amp; Charges</button></div>
          </div>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card">
            <div className="card-header"><strong>Spare Parts Consumed</strong></div>
            <div className="card-body">
              <form className="spare-add-grid" onSubmit={addSpare}>
                <CustomSelect
                  value={spareProdId}
                  options={adminData.products.filter((p) => p.active).map((p) => ({ value: p.id, label: `${p.name} (Stock: ${p.stock} · ${formatINRCompact(p.sellingPrice)})` }))}
                  onChange={setSpareProdId}
                />
                <input className="input" type="number" min="1" value={spareQty} onChange={(e) => setSpareQty(e.target.value)} />
                <button type="submit" className="btn btn-primary btn-sm">+ Add Part</button>
              </form>
              <button type="button" className="btn btn-outline btn-sm" style={{ marginBottom: 10 }} onClick={openCustomPart}>+ Add Custom Non-Catalogue Part</button>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Part</th><th>Qty</th><th className="text-right">Rate</th><th className="text-right">Total</th><th></th></tr></thead>
                  <tbody>
                    {r.spareParts.length === 0 ? (
                      <tr><td colSpan={5} className="muted">No spare parts added yet.</td></tr>
                    ) : r.spareParts.map((sp, idx) => (
                      <tr key={idx}>
                        <td>{sp.name} {sp.isCustom && <span className="badge badge-neutral">Custom</span>}</td>
                        <td className="num">{sp.qty}</td>
                        <td className="text-right num">{formatINRCompact(sp.unitPrice)}</td>
                        <td className="text-right num">{formatINRCompact(sp.qty * sp.unitPrice)}</td>
                        <td><button type="button" className="btn btn-ghost btn-sm" onClick={() => removeSpare(idx)}>✕</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <strong>Payment Summary</strong>
              {r.balance > 0 && r.status !== 'Cancelled' && (
                <button type="button" className="btn btn-primary btn-sm" onClick={openPayModal}>+ Record Payment</button>
              )}
            </div>
            <div className="card-body" style={{ fontSize: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Total Repair Bill</span><strong className="num">{formatINR(r.totalCost)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Paid (incl. Optional Advance)</span><strong className="num">{formatINR(r.paidAmount)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, color: r.balance > 0 ? 'var(--danger-text)' : 'var(--success-text)' }}>
                <strong>Remaining Balance</strong><strong className="num">{formatINR(r.balance)}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export function RepairInvoicePage() {
  const { id } = useParams();
  const { adminData, toast } = useApp();
  const [pdfBusy, setPdfBusy] = useState(false);
  const sheetRef = useRef(null);
  useScrollReveal([Boolean(adminData), id]);
  if (!adminData) return <AdminLayout activeSection="repairs"><div className="card card-body">Loading...</div></AdminLayout>;

  const s = adminData.settings;
  const r = adminData.repairs.find((x) => x.id === id);
  if (!r) return <AdminLayout activeSection="repairs"><div className="card card-body">Repair job not found.</div></AdminLayout>;

  const waText = `*${s.shopName} — Repair Bill*\nJob ID: ${r.id}\nProduct: ${r.productType} ${r.brand}\nTotal: ${formatINR(r.totalCost)}\nPaid: ${formatINR(r.paidAmount)}\nBalance: ${formatINR(r.balance)}`;

  const handleDownloadPdf = async () => {
    setPdfBusy(true);
    try {
      await downloadInvoicePdf(sheetRef.current, `${r.id}.pdf`, toast);
    } finally {
      setPdfBusy(false);
    }
  };

  const handleShareWhatsAppPdf = async () => {
    setPdfBusy(true);
    try {
      await shareInvoicePdfOnWhatsApp({
        element: sheetRef.current,
        filename: `${r.id}.pdf`,
        phone: r.customerMobile,
        fallbackText: waText,
        shopWhatsapp: s.whatsapp,
        toast
      });
    } finally {
      setPdfBusy(false);
    }
  };

  return (
    <AdminLayout activeSection="repairs">
      <div className="invoice-top-bar no-print">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Link to={`/admin/repair/${encodeURIComponent(r.id)}`} className="btn btn-outline btn-sm">← Back to Job</Link>
          <span className="badge badge-neutral num">Paid: {formatINRCompact(r.paidAmount)} | Balance: {formatINRCompact(r.balance)}</span>
        </div>
        <div className="page-header-actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" disabled={pdfBusy} onClick={handleDownloadPdf} className="btn btn-outline btn-sm">
            {pdfBusy ? 'Generating PDF...' : 'Download PDF'}
          </button>
          <button type="button" onClick={() => window.print()} className="btn btn-primary btn-sm">Print Invoice</button>
          <button type="button" disabled={pdfBusy} onClick={handleShareWhatsAppPdf} className="btn btn-whatsapp btn-sm">
            Share PDF on WhatsApp
          </button>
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
            <div style={{ fontSize: 22, fontWeight: 800, color: '#0F1E36' }}>REPAIR INVOICE</div>
            <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 4 }}># {r.id}</div>
            <div style={{ fontSize: 12.5, color: '#4B5563', marginTop: 2 }}>Received: {r.dateReceived}</div>
            <div style={{ marginTop: 8 }}><span className={`badge ${r.balance <= 0 ? 'badge-success' : 'badge-warning'}`}>{r.status}</span></div>
          </div>
        </div>

        <div className="invoice-meta-box">
          <div>
            <div className="invoice-meta-label">Customer &amp; Product Details</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#0F1E36' }}>{r.customerName}</div>
            <div style={{ color: '#374151' }}>Mobile: <strong>{r.customerMobile}</strong></div>
            <div style={{ color: '#4B5563', marginTop: 4 }}>{r.productType} — {r.brand} {r.model}</div>
          </div>
          <div>
            <div className="invoice-meta-label">Diagnosis &amp; UPI Details</div>
            <div style={{ color: '#111827' }}><strong>Diagnosis:</strong> {r.diagnosis || '-'}</div>
            {r.workDetails && <div style={{ color: '#374151' }}>Work: {r.workDetails}</div>}
            <div style={{ color: '#374151', marginTop: 4 }}><strong>UPI ID:</strong> {s.upiId}</div>
          </div>
        </div>

        <div className="invoice-items-box table-wrap">
          <table className="table">
            <thead><tr><th>ITEM / SERVICE</th><th>QTY</th><th className="text-right">RATE</th><th className="text-right">AMOUNT</th></tr></thead>
            <tbody>
              {r.spareParts.map((sp, i) => (
                <tr key={i}><td><strong>{sp.name}</strong></td><td className="num">{sp.qty}</td><td className="text-right num">{formatINR(sp.unitPrice)}</td><td className="text-right num"><strong>{formatINR(sp.qty * sp.unitPrice)}</strong></td></tr>
              ))}
              {r.inspectionCharges > 0 && <tr><td>Inspection Charges</td><td>1</td><td className="text-right num">{formatINR(r.inspectionCharges)}</td><td className="text-right num">{formatINR(r.inspectionCharges)}</td></tr>}
              <tr><td>Labour Charges</td><td>1</td><td className="text-right num">{formatINR(r.labourCharges)}</td><td className="text-right num">{formatINR(r.labourCharges)}</td></tr>
              {r.additionalCharges > 0 && <tr><td>Additional Charges</td><td>1</td><td className="text-right num">{formatINR(r.additionalCharges)}</td><td className="text-right num">{formatINR(r.additionalCharges)}</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="invoice-summary-grid">
          <div>
            <div className="invoice-meta-label">Amount in Words</div>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: '#0F1E36', marginBottom: 14 }}>{amountInWords(r.totalCost)}</div>
            <div className="invoice-meta-label">Terms &amp; Conditions</div>
            <div style={{ fontSize: 12, color: '#4B5563' }}>{s.invoiceTerms}</div>
          </div>
          <div className="invoice-totals-box">
            {r.discount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}><span>Discount</span><span className="num">-{formatINR(r.discount)}</span></div>}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 17, borderTop: '2px solid #0F1E36', padding: '8px 0 6px', color: '#0F1E36' }}>
              <span>Total Repair Bill</span><span className="num">{formatINR(r.totalCost)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}><span>Paid / Advance</span><span className="num">{formatINR(r.paidAmount)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontWeight: 700, color: r.balance > 0 ? '#B91C1C' : '#15803D' }}>
              <span>Remaining Balance</span><span className="num">{formatINR(r.balance)}</span>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
