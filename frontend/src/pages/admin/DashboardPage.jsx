import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { useApp } from '../../context/AppContext';
import { formatINRCompact, localDateISO } from '../../utils/format';
import { useScrollReveal } from '../../utils/scrollReveal';

export default function DashboardPage() {
  const { adminData } = useApp();
  const [dashTab, setDashTab] = useState('sales');
  const [chartRange, setChartRange] = useState('7');
  const tabsRef = useRef(null);

  useScrollReveal([Boolean(adminData)]);
  if (!adminData) return <AdminLayout activeSection="dashboard"><div className="card card-body">Loading dashboard...</div></AdminLayout>;

  const st = adminData;
  const today = localDateISO();
  const monthPrefix = today.slice(0, 7);

  const activeInvoices = st.invoices.filter((inv) => inv.status !== 'Cancelled');
  const totalSalesVal = activeInvoices.reduce((s, i) => s + Number(i.grandTotal || 0), 0);
  const todaySalesVal = activeInvoices.filter((i) => i.date === today).reduce((s, i) => s + Number(i.grandTotal || 0), 0);
  const monthlySalesVal = activeInvoices.filter((i) => (i.date || '').startsWith(monthPrefix)).reduce((s, i) => s + Number(i.grandTotal || 0), 0);

  const receivedOrdersVal = st.supplierOrders.filter((o) => o.status === 'Received').reduce((sum, o) => (
    sum + o.items.reduce((isum, it) => isum + Number(it.qty) * Number(it.unitCost || 0), 0)
  ), 0);

  const totalStockItems = st.products.reduce((s, p) => s + Number(p.stock || 0), 0);
  const lowStockProds = st.products.filter((p) => p.active && Number(p.stock) <= Number(p.minStock));
  const pendingRepairs = st.repairs.filter((r) => r.status !== 'Delivered' && r.status !== 'Cancelled');
  const completedRepairs = st.repairs.filter((r) => ['Repair Completed', 'Ready for Delivery', 'Delivered'].includes(r.status));
  const outstandingInv = activeInvoices.reduce((s, i) => s + Number(i.balance || 0), 0);
  const outstandingRep = st.repairs.filter((r) => r.status !== 'Cancelled').reduce((s, r) => s + Number(r.balance || 0), 0);
  const totalOutstanding = outstandingInv + outstandingRep;
  const totalExpenses = st.expenses.reduce((s, e) => s + Number(e.amount || 0), 0);

  const days = Number(chartRange);
  const chartBars = [];
  for (let d = days - 1; d >= 0; d--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - d);
    const iso = localDateISO(dt);
    const label = dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    const daySum = activeInvoices.filter((i) => i.date === iso).reduce((s, i) => s + Number(i.grandTotal || 0), 0);
    chartBars.push({ label, value: daySum });
  }
  const maxBar = Math.max(...chartBars.map((b) => b.value), 1000);

  const sortNewest = (arr, dateKey) => [...arr].sort((a, b) => String(b[dateKey] || '').localeCompare(String(a[dateKey] || '')));

  return (
    <AdminLayout activeSection="dashboard">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="page-sub">Live retail store, workshop &amp; stock summary for {st.settings.shopName}</p>
        </div>
        <div className="page-header-actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link to="/admin/pos" className="btn btn-primary">+ New POS Bill</Link>
          <Link to="/admin/repair-new" className="btn btn-outline">+ Register Repair</Link>
          <Link to="/admin/order-new" className="btn btn-whatsapp">+ WhatsApp Order</Link>
        </div>
      </div>

      <div className="kpi-grid">
        <Link to="/admin/sales" className="card kpi-card kpi-card-link">
          <div className="kpi-label">Today&apos;s Sales <span>→</span></div>
          <div className="kpi-value num">{formatINRCompact(todaySalesVal)}</div>
        </Link>
        <Link to="/admin/reports" className="card kpi-card kpi-card-link">
          <div className="kpi-label">Monthly Sales <span>→</span></div>
          <div className="kpi-value num">{formatINRCompact(monthlySalesVal)}</div>
        </Link>
        <Link to="/admin/repairs" className="card kpi-card kpi-card-link">
          <div className="kpi-label">Pending Repairs <span>→</span></div>
          <div className="kpi-value num" style={{ color: 'var(--warning-text)' }}>{pendingRepairs.length}</div>
        </Link>
        <Link to="/admin/payments" className="card kpi-card kpi-card-link">
          <div className="kpi-label">Outstanding Balances <span>→</span></div>
          <div className="kpi-value num" style={{ color: 'var(--danger-text)' }}>{formatINRCompact(totalOutstanding)}</div>
        </Link>
      </div>

      <div className="kpi-strip">
        <Link to="/admin/products" className="card kpi-mini kpi-card-link"><div className="muted" style={{ fontSize: 11.5 }}>Products</div><div className="kpi-mini-val num">{st.products.length}</div></Link>
        <Link to="/admin/categories" className="card kpi-mini kpi-card-link"><div className="muted" style={{ fontSize: 11.5 }}>Categories</div><div className="kpi-mini-val num">{st.categories.length}</div></Link>
        <Link to="/admin/customers" className="card kpi-mini kpi-card-link"><div className="muted" style={{ fontSize: 11.5 }}>Customers</div><div className="kpi-mini-val num">{st.customers.length}</div></Link>
        <Link to="/admin/inventory" className="card kpi-mini kpi-card-link"><div className="muted" style={{ fontSize: 11.5 }}>Total Stock Units</div><div className="kpi-mini-val num">{totalStockItems}</div></Link>
        <Link to="/admin/sales" className="card kpi-mini kpi-card-link"><div className="muted" style={{ fontSize: 11.5 }}>Total Sales (All)</div><div className="kpi-mini-val num">{formatINRCompact(totalSalesVal)}</div></Link>
        <Link to="/admin/orders" className="card kpi-mini kpi-card-link"><div className="muted" style={{ fontSize: 11.5 }}>Received Purchases</div><div className="kpi-mini-val num">{formatINRCompact(receivedOrdersVal)}</div></Link>
        <Link to="/admin/inventory-low" className="card kpi-mini kpi-card-link"><div className="muted" style={{ fontSize: 11.5 }}>Low Stock Items</div><div className="kpi-mini-val num" style={{ color: 'var(--warning-text)' }}>{lowStockProds.length}</div></Link>
        <Link to="/admin/repairs" className="card kpi-mini kpi-card-link"><div className="muted" style={{ fontSize: 11.5 }}>Completed Repairs</div><div className="kpi-mini-val num" style={{ color: 'var(--success-text)' }}>{completedRepairs.length}</div></Link>
        <Link to="/admin/expenses" className="card kpi-mini kpi-card-link"><div className="muted" style={{ fontSize: 11.5 }}>Total Expenses</div><div className="kpi-mini-val num">{formatINRCompact(totalExpenses)}</div></Link>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <strong>Sales Overview</strong>
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className={`btn btn-sm ${chartRange === '7' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setChartRange('7')}>7 Days</button>
            <button type="button" className={`btn btn-sm ${chartRange === '14' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setChartRange('14')}>14 Days</button>
          </div>
        </div>
        <div className="card-body">
          <div className="bar-chart">
            {chartBars.map((b, i) => {
              const h = Math.max(4, Math.round((b.value / maxBar) * 125));
              return (
                <div key={i} className="bar-col" title={`${b.label}: ${formatINRCompact(b.value)}`}>
                  <div className="bar-fill" style={{ height: h }} />
                  <span className="bar-label">{b.label.split(' ')[0]}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="tabs-bar-wrap">
            <button type="button" className="tabs-scroll-btn" aria-label="Previous tabs" onClick={() => tabsRef.current?.scrollBy({ left: -150, behavior: 'smooth' })}>‹</button>
            <div ref={tabsRef} className="tabs" style={{ border: 'none', margin: 0, padding: 0 }}>
              {[
                { id: 'sales', label: 'Recent Sales' },
                { id: 'repairs', label: 'Recent Repairs' },
                { id: 'orders', label: 'Supplier Orders' },
                { id: 'customers', label: 'Recent Customers' }
              ].map((t) => (
                <button key={t.id} type="button" className={`tab-btn ${dashTab === t.id ? 'active' : ''}`} onClick={() => setDashTab(t.id)}>
                  {t.label}
                </button>
              ))}
            </div>
            <button type="button" className="tabs-scroll-btn" aria-label="More tabs" onClick={() => tabsRef.current?.scrollBy({ left: 150, behavior: 'smooth' })}>›</button>
          </div>
        </div>
        <div className="card-body table-wrap">
          {dashTab === 'sales' && (
            <table className="table table-responsive-cards">
              <thead><tr><th>Invoice</th><th>Date</th><th>Customer</th><th>Total</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {sortNewest(activeInvoices, 'date').slice(0, 3).map((inv) => {
                  const badge = inv.paymentStatus === 'Paid' ? 'badge-success' : (inv.paymentStatus === 'Partially Paid' ? 'badge-warning' : 'badge-danger');
                  return (
                    <tr key={inv.id}>
                      <td data-label="Invoice"><strong>{inv.id}</strong></td>
                      <td data-label="Date">{inv.date}</td>
                      <td data-label="Customer">{inv.customerName}</td>
                      <td data-label="Total" className="num">{formatINRCompact(inv.grandTotal)}</td>
                      <td data-label="Status"><span className={`badge ${badge}`}>{inv.paymentStatus}</span></td>
                      <td><Link to={`/admin/invoice/${encodeURIComponent(inv.id)}`} className="btn btn-outline btn-sm">View</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {dashTab === 'repairs' && (
            <table className="table table-responsive-cards">
              <thead><tr><th>Job ID</th><th>Date</th><th>Customer</th><th>Product</th><th>Status</th><th>Balance</th><th></th></tr></thead>
              <tbody>
                {sortNewest(st.repairs, 'dateReceived').slice(0, 3).map((r) => (
                  <tr key={r.id}>
                    <td data-label="Job ID"><strong>{r.id}</strong></td>
                    <td data-label="Date">{r.dateReceived}</td>
                    <td data-label="Customer">{r.customerName}</td>
                    <td data-label="Product">{r.productType} — {r.brand}</td>
                    <td data-label="Status"><span className="badge badge-info">{r.status}</span></td>
                    <td data-label="Balance" className="num">{formatINRCompact(r.balance)}</td>
                    <td><Link to={`/admin/repair/${encodeURIComponent(r.id)}`} className="btn btn-outline btn-sm">Open</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {dashTab === 'orders' && (
            <table className="table table-responsive-cards">
              <thead><tr><th>Order</th><th>Date</th><th>Supplier</th><th>WhatsApp</th><th>Items</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {sortNewest(st.supplierOrders, 'date').slice(0, 3).map((o) => {
                  const bc = o.status === 'Received' ? 'badge-success' : (o.status === 'Ordered' ? 'badge-info' : 'badge-warning');
                  return (
                    <tr key={o.id}>
                      <td data-label="Order"><strong>{o.id}</strong></td>
                      <td data-label="Date">{o.date}</td>
                      <td data-label="Supplier">{o.supplierName}</td>
                      <td data-label="WhatsApp">{o.supplierWhatsapp}</td>
                      <td data-label="Items">{o.items.length} items</td>
                      <td data-label="Status"><span className={`badge ${bc}`}>{o.status}</span></td>
                      <td><Link to="/admin/orders" className="btn btn-outline btn-sm">Manage</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {dashTab === 'customers' && (
            <table className="table table-responsive-cards">
              <thead><tr><th>Customer ID</th><th>Joined</th><th>Name</th><th>Mobile</th><th>City</th><th></th></tr></thead>
              <tbody>
                {sortNewest(st.customers, 'createdAt').slice(0, 3).map((c) => (
                  <tr key={c.id}>
                    <td data-label="ID"><strong>{c.id}</strong></td>
                    <td data-label="Joined">{c.createdAt || '-'}</td>
                    <td data-label="Name">{c.name}</td>
                    <td data-label="Mobile">{c.mobile}</td>
                    <td data-label="City">{c.city || '-'}</td>
                    <td><Link to={`/admin/customer/${encodeURIComponent(c.id)}`} className="btn btn-outline btn-sm">Profile</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
