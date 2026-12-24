import React, { useEffect, useRef, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import CustomSelect from '../../components/CustomSelect';
import Pagination from '../../components/Pagination';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { buildWhatsAppUrl, cleanDigits, cleanText, formatINR, formatINRCompact, localDateISO, roundMoney, safeNonNegMoney } from '../../utils/format';
import { useScrollReveal } from '../../utils/scrollReveal';

export function PaymentsPage() {
  const { adminData, refreshAdmin, openModal, toast } = useApp();
  const [page, setPage] = useState(1);
  useScrollReveal([Boolean(adminData)]);
  if (!adminData) return <AdminLayout activeSection="payments"><div className="card card-body">Loading payments...</div></AdminLayout>;

  const dueInvoices = adminData.invoices.filter((i) => i.status !== 'Cancelled' && Number(i.balance) > 0);
  const dueRepairs = adminData.repairs.filter((r) => r.status !== 'Cancelled' && Number(r.balance) > 0);
  const pageSize = 8;
  const maxP = Math.max(1, Math.ceil(adminData.payments.length / pageSize));
  const safeP = Math.min(page, maxP);
  const slice = adminData.payments.slice((safeP - 1) * pageSize, safeP * pageSize);

  const openPayModal = (preType, preId) => {
    const targets = [
      ...dueInvoices.map((i) => ({ val: `Invoice|${i.id}`, label: `${i.id} — ${i.customerName} (Due: ${formatINRCompact(i.balance)})`, bal: i.balance })),
      ...dueRepairs.map((r) => ({ val: `Repair|${r.id}`, label: `${r.id} — ${r.customerName} (Due: ${formatINRCompact(r.balance)})`, bal: r.balance }))
    ];
    if (!targets.length) { toast('No outstanding balances found!', 'info'); return; }
    const defVal = preType && preId ? `${preType}|${preId}` : targets[0].val;
    const defBal = targets.find((t) => t.val === defVal)?.bal ?? targets[0].bal;

    openModal('Record Payment', (close) => {
      const Form = () => {
        const [target, setTarget] = useState(defVal);
        const [amount, setAmount] = useState(defBal);
        const [method, setMethod] = useState('Cash');
        const [notes, setNotes] = useState('');
        const save = async (e) => {
          e.preventDefault();
          const [targetType, targetId] = target.split('|');
          try {
            await api.recordPayment({ targetType, targetId, amount: safeNonNegMoney(amount), method, notes: cleanText(notes) });
            await refreshAdmin();
            toast('Payment recorded!', 'success');
            close();
          } catch (err) { toast(err.message, 'danger'); }
        };
        return (
          <form onSubmit={save}>
            <div className="form-grid">
              <div className="form-group full">
                <label className="form-label">Select Invoice / Repair Job</label>
                <CustomSelect
                  value={target}
                  options={targets.map((t) => ({ value: t.val, label: t.label }))}
                  onChange={(v) => {
                    setTarget(v);
                    const found = targets.find((t) => t.val === v);
                    if (found) setAmount(found.bal);
                  }}
                />
              </div>
              <div className="form-group"><label className="form-label">Amount (₹)</label><input className="input" type="number" step="0.01" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} required /></div>
              <div className="form-group"><label className="form-label">Method</label><CustomSelect value={method} options={['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Other'].map((m) => ({ value: m, label: m }))} onChange={setMethod} /></div>
              <div className="form-group full"><label className="form-label">Transaction Ref / Notes</label><input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
            </div>
            <div style={{ marginTop: 12 }}><button type="submit" className="btn btn-primary">Save Payment</button></div>
          </form>
        );
      };
      return <Form />;
    });
  };

  return (
    <AdminLayout activeSection="payments">
      <div className="page-header">
        <div><h1 className="page-title">Payment Management</h1><p className="page-sub">Track collections &amp; clear pending invoice or repair balances</p></div>
        <div className="page-header-actions"><button type="button" className="btn btn-primary" onClick={() => openPayModal()}>+ Record New Payment</button></div>
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-header"><strong>Pending Invoice Balances ({dueInvoices.length})</strong></div>
          <div className="card-body">
            {dueInvoices.length ? dueInvoices.map((i) => (
              <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
                <div><strong>{i.id} · {i.customerName}</strong><div className="muted" style={{ fontSize: 12 }}>Balance: {formatINRCompact(i.balance)}</div></div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => openPayModal('Invoice', i.id)}>Collect</button>
              </div>
            )) : <div className="muted">No pending invoice balances!</div>}
          </div>
        </div>
        <div className="card">
          <div className="card-header"><strong>Pending Repair Balances ({dueRepairs.length})</strong></div>
          <div className="card-body">
            {dueRepairs.length ? dueRepairs.map((r) => (
              <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
                <div><strong>{r.id} · {r.customerName}</strong><div className="muted" style={{ fontSize: 12 }}>Balance: {formatINRCompact(r.balance)}</div></div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => openPayModal('Repair', r.id)}>Collect</button>
              </div>
            )) : <div className="muted">No pending repair balances!</div>}
          </div>
        </div>
      </div>

      <div className="card table-wrap">
        <table className="table table-responsive-cards">
          <thead><tr><th>Pay ID</th><th>Date</th><th>Customer</th><th>Target</th><th>Method</th><th>Amount</th><th>Notes</th></tr></thead>
          <tbody>
            {slice.map((p) => (
              <tr key={p.id}>
                <td data-label="Pay ID"><strong>{p.id}</strong> {p.status === 'Voided' && <span className="badge badge-danger">Voided</span>}</td>
                <td data-label="Date">{p.date}</td>
                <td data-label="Customer">{p.customerName}</td>
                <td data-label="Target">{p.targetType} {p.targetId}</td>
                <td data-label="Method">{p.method}</td>
                <td data-label="Amount" className="num"><strong>{formatINRCompact(p.amount)}</strong></td>
                <td data-label="Notes">{p.notes || p.reference || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination totalItems={adminData.payments.length} pageSize={pageSize} currentPage={safeP} onPageChange={setPage} />
    </AdminLayout>
  );
}

export function ExpensesPage() {
  const { adminData, refreshAdmin, openModal, toast } = useApp();
  const [catFilter, setCatFilter] = useState('all');
  const [page, setPage] = useState(1);
  useScrollReveal([Boolean(adminData)]);
  if (!adminData) return <AdminLayout activeSection="expenses"><div className="card card-body">Loading expenses...</div></AdminLayout>;

  const list = adminData.expenses.filter((e) => catFilter === 'all' || e.category === catFilter);
  const totalExp = list.reduce((s, e) => s + Number(e.amount), 0);
  const pageSize = 8;
  const maxP = Math.max(1, Math.ceil(list.length / pageSize));
  const safeP = Math.min(page, maxP);
  const slice = list.slice((safeP - 1) * pageSize, safeP * pageSize);

  const openAddExpense = () => {
    openModal('Add Shop Expense', (close) => {
      const Form = () => {
        const [category, setCategory] = useState(adminData.expenseCategories[0] || 'Other Expenses');
        const [amount, setAmount] = useState('');
        const [method, setMethod] = useState('Cash');
        const [date, setDate] = useState(localDateISO());
        const [description, setDescription] = useState('');
        const save = async (e) => {
          e.preventDefault();
          const desc = cleanText(description);
          const amt = safeNonNegMoney(amount);
          if (!desc || amt <= 0) { toast('Enter expense description and amount > ₹0.', 'danger'); return; }
          try {
            await api.addExpense({ category, amount: amt, method, date, description: desc });
            await refreshAdmin();
            toast('Expense added.', 'success');
            close();
          } catch (err) { toast(err.message, 'danger'); }
        };
        return (
          <form onSubmit={save}>
            <div className="form-grid">
              <div className="form-group"><label className="form-label">Category</label><CustomSelect value={category} options={adminData.expenseCategories.map((c) => ({ value: c, label: c }))} onChange={setCategory} /></div>
              <div className="form-group"><label className="form-label">Amount (₹) *</label><input className="input" type="number" min="1" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required /></div>
              <div className="form-group"><label className="form-label">Method</label><CustomSelect value={method} options={['Cash', 'UPI', 'Bank Transfer'].map((m) => ({ value: m, label: m }))} onChange={setMethod} /></div>
              <div className="form-group"><label className="form-label">Date</label><input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
              <div className="form-group full"><label className="form-label">Description *</label><input className="input" value={description} onChange={(e) => setDescription(e.target.value)} required /></div>
            </div>
            <div style={{ marginTop: 12 }}><button type="submit" className="btn btn-primary">Save Expense</button></div>
          </form>
        );
      };
      return <Form />;
    });
  };

  const openAddCat = () => {
    openModal('New Expense Category', (close) => {
      const Form = () => {
        const [name, setName] = useState('');
        const save = async (e) => {
          e.preventDefault();
          if (!cleanText(name)) return;
          try {
            await api.addExpenseCategory(cleanText(name));
            await refreshAdmin();
            toast('Expense category added.', 'success');
            close();
          } catch (err) { toast(err.message, 'danger'); }
        };
        return (
          <form onSubmit={save}>
            <div className="form-group"><label className="form-label">Category Name *</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <div style={{ marginTop: 12 }}><button type="submit" className="btn btn-primary">Add Category</button></div>
          </form>
        );
      };
      return <Form />;
    });
  };

  return (
    <AdminLayout activeSection="expenses">
      <div className="page-header">
        <div><h1 className="page-title">Expense Management</h1><p className="page-sub">Total Shown: <strong className="num">{formatINR(totalExp)}</strong></p></div>
        <div className="page-header-actions" style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={openAddCat}>+ Expense Category</button>
          <button type="button" className="btn btn-primary" onClick={openAddExpense}>+ Add Expense</button>
        </div>
      </div>

      <div className="card exp-cat-wrap" style={{ padding: 12, marginBottom: 14 }}>
        <CustomSelect
          style={{ maxWidth: 260 }}
          value={catFilter}
          options={[{ value: 'all', label: 'All Categories' }, ...adminData.expenseCategories.map((c) => ({ value: c, label: c }))]}
          onChange={(v) => { setCatFilter(v); setPage(1); }}
        />
      </div>

      <div className="card table-wrap">
        <table className="table table-responsive-cards">
          <thead><tr><th>ID</th><th>Date</th><th>Category</th><th>Description</th><th>Method</th><th>Amount</th><th></th></tr></thead>
          <tbody>
            {slice.map((e) => (
              <tr key={e.id}>
                <td data-label="ID"><strong>{e.id}</strong></td>
                <td data-label="Date">{e.date}</td>
                <td data-label="Category">{e.category}</td>
                <td data-label="Description">{e.description}</td>
                <td data-label="Method">{e.method}</td>
                <td data-label="Amount" className="num"><strong>{formatINRCompact(e.amount)}</strong></td>
                <td>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await api.deleteExpense(e.id); await refreshAdmin(); }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination totalItems={list.length} pageSize={pageSize} currentPage={safeP} onPageChange={setPage} />
    </AdminLayout>
  );
}

export function ReportsPage() {
  const { adminData, toast } = useApp();
  const [tab, setTab] = useState('sales');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const tabsRef = useRef(null);

  useScrollReveal([Boolean(adminData)]);
  if (!adminData) return <AdminLayout activeSection="reports"><div className="card card-body">Loading reports...</div></AdminLayout>;

  const inRange = (d) => (!from || d >= from) && (!to || d <= to);
  const invalidRange = Boolean(from && to && from > to);

  const invs = adminData.invoices.filter((i) => i.status !== 'Cancelled' && inRange(i.date));
  const reps = adminData.repairs.filter((r) => r.status !== 'Cancelled' && inRange(r.dateReceived));
  const exps = adminData.expenses.filter((e) => inRange(e.date));
  const pays = adminData.payments.filter((p) => p.status !== 'Voided' && inRange(p.date));
  const rets = adminData.salesReturns.filter((sr) => inRange(sr.date));

  const salesRev = invs.reduce((s, i) => s + Number(i.grandTotal), 0);
  const totalReturns = rets.reduce((s, sr) => s + Number(sr.refundAmount || 0), 0);
  const netSales = roundMoney(Math.max(0, salesRev - totalReturns));
  const cogs = invs.reduce((s, i) => s + i.items.reduce((isum, it) => isum + Number(it.supplierPrice || 0) * Number(it.qty), 0), 0);
  const repairRev = reps.reduce((s, r) => s + Number(r.totalCost), 0);
  const totalCollected = pays.reduce((s, p) => s + Number(p.amount), 0);
  const totalExp = exps.reduce((s, e) => s + Number(e.amount), 0);
  const estGrossProfit = roundMoney(salesRev - cogs);

  const pageSize = 8;
  const activeCount = tab === 'sales' ? invs.length : (tab === 'inventory' ? adminData.products.length : (tab === 'repairs' ? reps.length : 0));
  const maxP = Math.max(1, Math.ceil(activeCount / pageSize));
  const safeP = Math.min(page, maxP);

  const exportCsv = () => {
    const csvCell = (val) => {
      let s = String(val == null ? '' : val).replace(/"/g, '""');
      if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
      return `"${s}"`;
    };
    const rows = [];
    if (tab === 'sales') {
      rows.push(['Invoice', 'Date', 'Customer', 'Total', 'Paid', 'Balance', 'Status'].join(','));
      invs.forEach((i) => rows.push([csvCell(i.id), csvCell(i.date), csvCell(i.customerName), i.grandTotal, i.paidAmount, i.balance, csvCell(i.paymentStatus)].join(',')));
    } else if (tab === 'inventory') {
      rows.push(['SKU', 'Product', 'Stock', 'Supplier Cost', 'Stock Value'].join(','));
      adminData.products.forEach((p) => rows.push([csvCell(p.code), csvCell(p.name), p.stock, p.supplierPrice, roundMoney(p.stock * p.supplierPrice)].join(',')));
    } else if (tab === 'repairs') {
      rows.push(['Job ID', 'Date', 'Customer', 'Product', 'Status', 'Total', 'Paid', 'Balance'].join(','));
      reps.forEach((r) => rows.push([csvCell(r.id), csvCell(r.dateReceived), csvCell(r.customerName), csvCell(`${r.productType} ${r.brand}`), csvCell(r.status), r.totalCost, r.paidAmount, r.balance].join(',')));
    } else {
      rows.push(['Metric', 'Amount (INR)'].join(','));
      rows.push(['Gross Sales Revenue', salesRev].join(','));
      rows.push(['Sales Returns', totalReturns].join(','));
      rows.push(['Net Sales Revenue', netSales].join(','));
      rows.push(['Estimated Gross Profit', estGrossProfit].join(','));
      rows.push(['Repair Revenue', repairRev].join(','));
      rows.push(['Collected Payments', totalCollected].join(','));
      rows.push(['Recorded Expenses', totalExp].join(','));
    }
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mahalaxmi-${tab}-report.csv`;
    a.click();
    toast(`CSV report downloaded (${tab}).`, 'success');
  };

  return (
    <AdminLayout activeSection="reports">
      <div className="page-header no-print">
        <div><h1 className="page-title">Reports &amp; Business Analytics</h1><p className="page-sub">Revenue, Gross Profit, Collections &amp; Expenses reported separately</p></div>
        <div className="page-header-actions" style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={exportCsv}>Export CSV</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>Print Report</button>
        </div>
      </div>

      <div className="card report-filter-bar no-print">
        <div className="form-group"><label className="form-label">From Date</label><input className="input" type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} /></div>
        <div className="form-group"><label className="form-label">To Date</label><input className="input" type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} /></div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => { setFrom(''); setTo(''); setPage(1); }}>All Dates</button>
      </div>

      <div className="tabs-bar-wrap no-print">
        <button type="button" className="tabs-scroll-btn" onClick={() => tabsRef.current?.scrollBy({ left: -150, behavior: 'smooth' })}>‹</button>
        <div ref={tabsRef} className="tabs">
          {[
            { id: 'sales', label: 'Sales Report' },
            { id: 'inventory', label: 'Inventory Valuation' },
            { id: 'repairs', label: 'Repair Report' },
            { id: 'financial', label: 'Financial Summary' }
          ].map((t) => (
            <button key={t.id} type="button" className={`tab-btn ${tab === t.id ? 'active' : ''}`} onClick={() => { setTab(t.id); setPage(1); }}>
              {t.label}
            </button>
          ))}
        </div>
        <button type="button" className="tabs-scroll-btn" onClick={() => tabsRef.current?.scrollBy({ left: 150, behavior: 'smooth' })}>›</button>
      </div>

      <div className="card card-body table-wrap">
        {invalidRange ? (
          <div className="muted" style={{ textAlign: 'center', padding: 24 }}>Invalid date range: &quot;From Date&quot; cannot be after &quot;To Date&quot;.</div>
        ) : tab === 'sales' ? (
          <table className="table table-responsive-cards">
            <thead><tr><th>Invoice</th><th>Date</th><th>Customer</th><th>Total</th><th>Est. Gross Profit</th></tr></thead>
            <tbody>
              {invs.slice((safeP - 1) * pageSize, safeP * pageSize).map((i) => {
                const icost = i.items.reduce((s, it) => s + Number(it.supplierPrice || 0) * Number(it.qty), 0);
                return (
                  <tr key={i.id}><td data-label="Invoice"><strong>{i.id}</strong></td><td data-label="Date">{i.date}</td><td data-label="Customer">{i.customerName}</td><td data-label="Total" className="num">{formatINRCompact(i.grandTotal)}</td><td data-label="Est. Profit" className="num">{formatINRCompact(i.grandTotal - icost)}</td></tr>
                );
              })}
            </tbody>
          </table>
        ) : tab === 'inventory' ? (
          <table className="table table-responsive-cards">
            <thead><tr><th>SKU</th><th>Product</th><th>Stock</th><th>Supplier Cost</th><th>Stock Value (Cost)</th></tr></thead>
            <tbody>
              {adminData.products.slice((safeP - 1) * pageSize, safeP * pageSize).map((p) => (
                <tr key={p.id}><td data-label="SKU">{p.code}</td><td data-label="Product">{p.name}</td><td data-label="Stock" className="num">{p.stock}</td><td data-label="Supplier Cost" className="num">{formatINRCompact(p.supplierPrice)}</td><td data-label="Stock Value" className="num">{formatINRCompact(p.stock * p.supplierPrice)}</td></tr>
              ))}
            </tbody>
          </table>
        ) : tab === 'repairs' ? (
          <table className="table table-responsive-cards">
            <thead><tr><th>Job ID</th><th>Date</th><th>Product</th><th>Status</th><th>Total</th><th>Paid</th></tr></thead>
            <tbody>
              {reps.slice((safeP - 1) * pageSize, safeP * pageSize).map((r) => (
                <tr key={r.id}><td data-label="Job ID">{r.id}</td><td data-label="Date">{r.dateReceived}</td><td data-label="Product">{r.productType} {r.brand}</td><td data-label="Status">{r.status}</td><td data-label="Total" className="num">{formatINRCompact(r.totalCost)}</td><td data-label="Paid" className="num">{formatINRCompact(r.paidAmount)}</td></tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="grid-2">
            <div className="card" style={{ padding: 16 }}>
              <h3 style={{ margin: '0 0 10px' }}>Financial Breakdown (Honest Metrics)</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-color)' }}><span>Gross Sales Revenue</span><strong className="num">{formatINR(salesRev)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-color)' }}><span>Sales Returns / Refunds</span><strong className="num" style={{ color: 'var(--warning-text)' }}>-{formatINR(totalReturns)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-color)' }}><span>Net Sales Revenue</span><strong className="num">{formatINR(netSales)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-color)' }}><span>Estimated Gross Profit on Sales</span><strong className="num">{formatINR(estGrossProfit)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-color)' }}><span>Repair Billed Revenue</span><strong className="num">{formatINR(repairRev)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-color)' }}><span>Cash / UPI Collected</span><strong className="num">{formatINR(totalCollected)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}><span>Recorded Shop Expenses</span><strong className="num" style={{ color: 'var(--danger-text)' }}>{formatINR(totalExp)}</strong></div>
            </div>
            <div className="card" style={{ padding: 16 }}>
              <h3 style={{ margin: '0 0 10px' }}>Visual Comparison</h3>
              <div className="bar-chart">
                {[{ l: 'Sales', v: salesRev }, { l: 'Gross Profit', v: estGrossProfit }, { l: 'Repairs', v: repairRev }, { l: 'Collected', v: totalCollected }, { l: 'Expenses', v: totalExp }].map((b) => {
                  const maxV = Math.max(salesRev, totalCollected, totalExp, 1000);
                  const h = Math.max(6, Math.round((b.v / maxV) * 125));
                  return <div key={b.l} className="bar-col"><div className="bar-fill" style={{ height: h }} /><span className="bar-label">{b.l}</span></div>;
                })}
              </div>
            </div>
          </div>
        )}
      </div>
      {!invalidRange && tab !== 'financial' && <Pagination totalItems={activeCount} pageSize={pageSize} currentPage={safeP} onPageChange={setPage} />}
    </AdminLayout>
  );
}

export function EnquiriesPage() {
  const { adminData, refreshAdmin, toast } = useApp();
  useScrollReveal([Boolean(adminData)]);
  if (!adminData) return <AdminLayout activeSection="enquiries"><div className="card card-body">Loading enquiries...</div></AdminLayout>;

  const list = adminData.enquiries || [];
  return (
    <AdminLayout activeSection="enquiries">
      <div className="page-header"><div><h1 className="page-title">Customer Enquiries</h1><p className="page-sub">Website enquiries submitted from Contact Us — reply directly via WhatsApp or Email</p></div></div>
      <div className="card card-body table-wrap">
        {list.length > 0 ? (
          <table className="table table-responsive-cards">
            <thead><tr><th>ID</th><th>Date</th><th>Customer</th><th>Topic &amp; Message</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {list.map((eq) => {
                const wa = buildWhatsAppUrl(eq.mobile, `Hello ${eq.name}, thank you for contacting ${adminData.settings.shopName} regarding "${eq.topic}".`, adminData.settings.whatsapp);
                const resolved = eq.status === 'Resolved';
                return (
                  <tr key={eq.id}>
                    <td data-label="ID"><strong>{eq.id}</strong></td>
                    <td data-label="Date">{eq.date}</td>
                    <td data-label="Customer"><strong>{eq.name}</strong><div className="muted" style={{ fontSize: 11.5 }}>{eq.mobile}{eq.email ? ` · ${eq.email}` : ''}</div></td>
                    <td data-label="Enquiry"><strong>{eq.topic}</strong><div className="muted" style={{ fontSize: 12 }}>{eq.message}</div></td>
                    <td data-label="Status"><span className={`badge ${resolved ? 'badge-success' : 'badge-warning'}`}>{resolved ? 'Resolved' : 'New'}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm">WhatsApp</a>
                        {eq.email && <a href={`mailto:${eq.email}?subject=${encodeURIComponent(`Re: ${eq.topic} — ${adminData.settings.shopName}`)}`} className="btn btn-outline btn-sm">Email</a>}
                        {!resolved && <button type="button" className="btn btn-primary btn-sm" onClick={async () => { await api.resolveEnquiry(eq.id); await refreshAdmin(); toast(`Enquiry ${eq.id} marked Resolved.`, 'success'); }}>Resolve</button>}
                        <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await api.deleteEnquiry(eq.id); await refreshAdmin(); toast('Enquiry removed.', 'info'); }}>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : <div className="muted" style={{ textAlign: 'center', padding: 24 }}>No website enquiries yet. Enquiries sent from Contact Us appear here automatically.</div>}
      </div>
    </AdminLayout>
  );
}

export function GuidePage() {
  useScrollReveal([]);
  const guides = [
    { title: '1. POS Billing & Customer Negotiation', steps: 'Go to POS Billing -> tap products to add to cart -> select Walk-in or Existing Customer. Inside each cart line, Admin sees Supplier Cost and Min Selling Price so you can confidently negotiate any price in between without selling at a loss.' },
    { title: '2. Dedicated Pricing Section', steps: 'Open Pricing (Negotiation) in the sidebar to review or update Supplier Price, Minimum Selling Price, and Standard Listed Price in one table.' },
    { title: '3. WhatsApp Supplier Orders & Public Website Stock', steps: 'Open Supplier Orders -> Create Supplier Order -> enter Supplier Name & WhatsApp Number -> add products -> send on WhatsApp. Click Mark Received when stock arrives to update inventory and show arrived items on the Public Website.' },
    { title: '4. Repair & Service Workflow', steps: 'Go to Repairs & Service -> + New Repair -> record complaint and optional Advance Payment. Attach spare parts from inventory (auto-deducts stock) or custom parts, adjust charges, and print the Repair Invoice.' },
    { title: '5. Sales Returns & Temporary Policy', steps: 'From Sales & Returns -> click Return on an invoice -> select qty and Condition (Resalable restocks inventory; Damaged logs without restocking). Edit policy anytime in Business Settings.' },
    { title: '6. Installing as Mobile App (Android & iOS PWA)', steps: 'On Android Chrome tap Install App / Add to Home Screen. On iPhone Safari tap Share -> Add to Home Screen.' }
  ];
  return (
    <AdminLayout activeSection="guide">
      <div className="page-header"><div><h1 className="page-title">Application Guide</h1><p className="page-sub">Step-by-step daily operation manual for MahaLaxmi Cycles Admins</p></div></div>
      <div className="grid-2">
        {guides.map((g) => (
          <div key={g.title} className="card card-hover"><div className="card-body"><h3 style={{ margin: '0 0 8px', fontSize: 16, color: 'var(--blue-600)' }}>{g.title}</h3><p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6 }}>{g.steps}</p></div></div>
        ))}
      </div>
    </AdminLayout>
  );
}

export function SettingsPage() {
  const { adminData, refreshAdmin, refreshPublic, openModal, toast } = useApp();
  const [form, setForm] = useState(null);

  useEffect(() => {
    if (adminData?.settings) setForm({ ...adminData.settings });
  }, [adminData]);

  useScrollReveal([Boolean(adminData)]);
  if (!adminData || !form) return <AdminLayout activeSection="settings"><div className="card card-body">Loading settings...</div></AdminLayout>;

  const saveSettings = async (e) => {
    e.preventDefault();
    const shopName = cleanText(form.shopName);
    const phone = cleanDigits(form.phone, 10);
    const whatsapp = cleanDigits(form.whatsapp, 10);
    const email = cleanText(form.email);
    const address = cleanText(form.address);
    if (!shopName || !address) { toast('Business Name and Shop Address cannot be blank.', 'danger'); return; }
    if (phone.length !== 10 || whatsapp.length !== 10) { toast('Call Phone and WhatsApp must both be 10 digits.', 'danger'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast('Please enter a valid email address.', 'danger'); return; }

    try {
      await api.updateSettings({
        ...form,
        shopName,
        phone,
        whatsapp,
        email,
        address,
        mapsQuery: cleanText(form.mapsQuery) || address,
        defaultLabourCharge: safeNonNegMoney(form.defaultLabourCharge),
        defaultInspectionCharge: safeNonNegMoney(form.defaultInspectionCharge)
      });
      await Promise.all([refreshAdmin(), refreshPublic()]);
      toast('Business settings saved!', 'success');
    } catch (err) { toast(err.message, 'danger'); }
  };

  const openPwModal = (adm) => {
    openModal(`Update Password — ${adm.name}`, (close) => {
      const Form = () => {
        const [pw, setPw] = useState('');
        const submit = async (ev) => {
          ev.preventDefault();
          try {
            await api.updateAdminPassword(adm.id, pw);
            toast('Admin password updated.', 'success');
            close();
          } catch (err) { toast(err.message, 'danger'); }
        };
        return (
          <form onSubmit={submit}>
            <div className="form-group"><label className="form-label">New Password (min 6 chars)</label><input className="input" type="password" minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} required /></div>
            <div style={{ marginTop: 12 }}><button type="submit" className="btn btn-primary">Save Password</button></div>
          </form>
        );
      };
      return <Form />;
    });
  };

  return (
    <AdminLayout activeSection="settings">
      <div className="page-header"><div><h1 className="page-title">Business Settings</h1><p className="page-sub">Configure MahaLaxmi Cycles profile, Non-GST invoice defaults, return policy &amp; Admin passwords</p></div></div>
      <form className="card card-body" onSubmit={saveSettings}>
        <h3 style={{ margin: '0 0 12px' }}>Shop &amp; Contact Information</h3>
        <div className="form-grid">
          <div className="form-group"><label className="form-label">Business Name *</label><input className="input" value={form.shopName} onChange={(e) => setForm({ ...form, shopName: e.target.value })} required /></div>
          <div className="form-group"><label className="form-label">Call Phone Number *</label><input className="input" type="tel" inputMode="numeric" maxLength={10} value={form.phone} onChange={(e) => setForm({ ...form, phone: cleanDigits(e.target.value, 10) })} required /></div>
          <div className="form-group"><label className="form-label">WhatsApp Number *</label><input className="input" type="tel" inputMode="numeric" maxLength={10} value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: cleanDigits(e.target.value, 10) })} required /></div>
          <div className="form-group"><label className="form-label">Email Address *</label><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
          <div className="form-group full"><label className="form-label">Shop Address *</label><input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required /></div>
          <div className="form-group"><label className="form-label">Business Hours</label><input className="input" value={form.hours || ''} onChange={(e) => setForm({ ...form, hours: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">UPI ID (for Invoices)</label><input className="input" value={form.upiId || ''} onChange={(e) => setForm({ ...form, upiId: e.target.value })} /></div>
          <div className="form-group full"><label className="form-label">Google Maps Location Query</label><input className="input" value={form.mapsQuery || ''} onChange={(e) => setForm({ ...form, mapsQuery: e.target.value })} /></div>
        </div>
        <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '18px 0' }} />
        <h3 style={{ margin: '0 0 12px' }}>Billing, Prefixes, Repairs &amp; Policies (Non-GST)</h3>
        <div className="form-grid">
          <div className="form-group"><label className="form-label">Invoice Prefix</label><input className="input" value={form.invoicePrefix || ''} onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Repair Prefix</label><input className="input" value={form.repairPrefix || ''} onChange={(e) => setForm({ ...form, repairPrefix: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Supplier Order Prefix</label><input className="input" value={form.orderPrefix || ''} onChange={(e) => setForm({ ...form, orderPrefix: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Customer Prefix</label><input className="input" value={form.customerPrefix || ''} onChange={(e) => setForm({ ...form, customerPrefix: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">SKU Prefix</label><input className="input" value={form.skuPrefix || ''} onChange={(e) => setForm({ ...form, skuPrefix: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Default Repair Labour (₹)</label><input className="input" type="number" min="0" value={form.defaultLabourCharge} onChange={(e) => setForm({ ...form, defaultLabourCharge: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Default Inspection Charge (₹)</label><input className="input" type="number" min="0" value={form.defaultInspectionCharge} onChange={(e) => setForm({ ...form, defaultInspectionCharge: e.target.value })} /></div>
          <div className="form-group full"><label className="form-label">Invoice Terms &amp; Conditions</label><textarea className="textarea" value={form.invoiceTerms || ''} onChange={(e) => setForm({ ...form, invoiceTerms: e.target.value })} /></div>
          <div className="form-group full"><label className="form-label">Temporary Sales Return Policy (Editable)</label><textarea className="textarea" value={form.returnPolicy || ''} onChange={(e) => setForm({ ...form, returnPolicy: e.target.value })} /></div>
          <div className="form-group"><label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}><input type="checkbox" checked={Boolean(form.allowNegativeStock)} onChange={(e) => setForm({ ...form, allowNegativeStock: e.target.checked })} /> Allow Negative Stock Override</label></div>
          <div className="form-group"><label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}><input type="checkbox" checked={Boolean(form.emailNotificationsEnabled)} onChange={(e) => setForm({ ...form, emailNotificationsEnabled: e.target.checked })} /> Brevo Email Notifications</label></div>
        </div>
        <div style={{ marginTop: 16 }}><button type="submit" className="btn btn-primary">Save Settings</button></div>
      </form>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-header"><strong>Admin Accounts (2 Full Admins)</strong></div>
        <div className="card-body">
          <div className="grid-2">
            {adminData.admins.map((a) => (
              <div key={a.id} className="card" style={{ padding: 14 }}>
                <strong>{a.name}</strong>
                <div className="muted" style={{ fontSize: 12.5, margin: '4px 0 10px' }}>Usernames: {(a.usernames || []).join(' / ')}</div>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => openPwModal(a)}>Update Password</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
