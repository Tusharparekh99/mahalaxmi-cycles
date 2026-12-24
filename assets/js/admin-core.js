(function (global) {
  'use strict';

  var dashTab = 'sales';
  var chartRange = '7';
  var globalSearchDocBound = false;

  function renderLogin() {
    var s = global.MLCStore.getState().settings;
    var esc = global.MLCStore.escapeHtml;
    return (
      '<div class="login-page">' +
      '  <div class="card login-card">' +
      '    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">' +
      '      <a href="#/" class="btn btn-ghost btn-sm">← Public Site</a>' +
      '      <button type="button" class="theme-icon-btn" data-action="toggle-theme" aria-label="Toggle Theme" title="Dark / Light Mode">' +
      global.MLCArt.themeButtonIconSvg() +
      '      </button>' +
      '    </div>' +
      '    <div style="text-align:center;margin-bottom:18px;">' +
      '      <div style="width:68px;height:46px;margin:0 auto 10px;color:var(--text-primary);">' + global.MLCArt.brandLogoSvg('auto') + '</div>' +
      '      <h1 style="margin:0;font-size:21px;font-weight:800;">' + esc(s.shopName) + ' Admin</h1>' +
      '      <p class="muted" style="margin:4px 0 0;font-size:13px;">Admin-Only Retail &amp; Workshop Login</p>' +
      '    </div>' +
      '    <form id="admin-login-form">' +
      '      <div class="form-group" style="margin-bottom:12px;">' +
      '        <label class="form-label">Admin Mobile / Email</label>' +
      '        <input id="login-username" class="input" name="username" required placeholder="9537272718 or 9998597798" autocomplete="username" />' +
      '      </div>' +
      '      <div class="form-group" style="margin-bottom:12px;">' +
      '        <label class="form-label">Password</label>' +
      '        <div class="password-wrap">' +
      '          <input id="login-password" class="input" type="password" name="password" required placeholder="Enter password" autocomplete="current-password" style="padding-right:64px;" />' +
      '          <button type="button" id="toggle-pw-btn" class="password-toggle">Show</button>' +
      '        </div>' +
      '      </div>' +
      '      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;font-size:13px;">' +
      '        <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" name="remember" checked /> Remember me</label>' +
      '        <button type="button" id="forgot-pw-btn" class="btn btn-ghost btn-sm" style="padding:2px 6px;">Forgot Password?</button>' +
      '      </div>' +
      '      <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">Sign In as Admin</button>' +
      '    </form>' +
      '    <div style="margin-top:16px;padding:12px;border-radius:var(--radius-sm);background:var(--bg-subtle);border:1px solid var(--border-color);font-size:12px;">' +
      '      <div style="font-weight:700;margin-bottom:6px;">Stage 1 Prototype Admin Quick-Fill:</div>' +
      '      <div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '        <button type="button" class="btn btn-outline btn-sm" data-quick-login="1">Admin 1 (Tushar)</button>' +
      '        <button type="button" class="btn btn-outline btn-sm" data-quick-login="2">Admin 2 (Ashvin)</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderAdminShell(activeSection, pageHtml) {
    var st = global.MLCStore.getState();
    var admin = global.MLCStore.getActiveAdmin();
    var esc = global.MLCStore.escapeHtml;
    var lowStockCount = st.products.filter(function (p) { return p.active && p.stock <= p.minStock; }).length;
    var pendingRepairs = st.repairs.filter(function (r) { return r.status !== 'Delivered' && r.status !== 'Cancelled'; }).length;

    var sidebarGroups = [
      {
        label: 'Main',
        items: [
          { id: 'dashboard', label: 'Dashboard', href: '#/admin', icon: '📊' },
          { id: 'pos', label: 'POS Billing', href: '#/admin/pos', icon: '🧾' },
          { id: 'repairs', label: 'Repairs & Service', href: '#/admin/repairs', icon: '🔧', badge: pendingRepairs }
        ]
      },
      {
        label: 'Catalogue & Pricing',
        items: [
          { id: 'products', label: 'Products', href: '#/admin/products', icon: '🚲' },
          { id: 'categories', label: 'Categories', href: '#/admin/categories', icon: '🗂' },
          { id: 'pricing', label: 'Pricing (Negotiation)', href: '#/admin/pricing', icon: '🏷' },
          { id: 'inventory', label: 'Inventory & Stock', href: '#/admin/inventory', icon: '📦', badge: lowStockCount }
        ]
      },
      {
        label: 'Orders & Sales',
        items: [
          { id: 'orders', label: 'Supplier Orders (WA)', href: '#/admin/orders', icon: '📲' },
          { id: 'sales', label: 'Sales & Returns', href: '#/admin/sales', icon: '💳' }
        ]
      },
      {
        label: 'Customers & Accounts',
        items: [
          { id: 'customers', label: 'Customers (CRM)', href: '#/admin/customers', icon: '👥' },
          { id: 'enquiries', label: 'Customer Enquiries', href: '#/admin/enquiries', icon: '📩', badge: (st.enquiries || []).filter(function (e) { return e.status !== 'Resolved'; }).length },
          { id: 'payments', label: 'Payments', href: '#/admin/payments', icon: '💰' },
          { id: 'expenses', label: 'Expenses', href: '#/admin/expenses', icon: '📉' },
          { id: 'reports', label: 'Reports & Analytics', href: '#/admin/reports', icon: '📈' }
        ]
      },
      {
        label: 'Help & System',
        items: [
          { id: 'guide', label: 'Application Guide', href: '#/admin/guide', icon: '📘' },
          { id: 'settings', label: 'Business Settings', href: '#/admin/settings', icon: '⚙' }
        ]
      }
    ];

    return (
      '<div class="admin-shell">' +
      '  <aside class="admin-sidebar">' +
      '    <a href="#/" class="sidebar-brand" title="Go to Public Website">' +
      '      <span class="brand-logo-box" style="width:32px;height:32px;">' + global.MLCArt.brandLogoSvg(true) + '</span>' +
      '      <span>' + esc(st.settings.shopName) + '</span>' +
      '    </a>' +
      '    <nav class="sidebar-nav">' +
      sidebarGroups.map(function (grp) {
        return (
          '<div class="sidebar-section-label">' + grp.label + '</div>' +
          grp.items.map(function (it) {
            return (
              '<a href="' + it.href + '" class="sidebar-link ' + (activeSection === it.id ? 'active' : '') + '">' +
              '  <span>' + it.icon + '</span>' +
              '  <span style="flex:1;">' + it.label + '</span>' +
              (it.badge ? '<span class="badge badge-warning" style="padding:1px 6px;font-size:10.5px;">' + it.badge + '</span>' : '') +
              '</a>'
            );
          }).join('')
        );
      }).join('') +
      '      <div style="margin-top:12px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.1);display:flex;flex-direction:column;gap:4px;">' +
      '        <a href="#/" class="sidebar-link"><span>🌐</span><span>View Public Website</span></a>' +
      '        <button type="button" id="sidebar-logout-btn" class="sidebar-link" style="border:none;background:transparent;width:100%;text-align:left;cursor:pointer;"><span>🚪</span><span>Logout</span></button>' +
      '      </div>' +
      '    </nav>' +
      '  </aside>' +
      '  <div class="admin-main-wrap">' +
      '    <header class="admin-topbar">' +
      '      <div class="global-search-wrap">' +
      '        <input id="admin-global-search" class="input" placeholder="Search Invoices (INV-), Repairs (REP-), Products, Customers..." autocomplete="off" />' +
      '        <div id="global-search-results" class="global-search-results hidden"></div>' +
      '      </div>' +
      '      <div style="display:flex;align-items:center;gap:8px;">' +
      '        <a href="#/admin/pos" class="btn btn-primary btn-sm header-desktop-only">+ New Bill</a>' +
      '        <a href="#/admin/repair-new" class="btn btn-outline btn-sm header-desktop-only">+ New Repair</a>' +
      '        <a href="#/admin/inventory" class="icon-btn" title="Low Stock Alerts (' + lowStockCount + ')" style="position:relative;">🔔' +
      (lowStockCount ? '<span style="position:absolute;top:-4px;right:-4px;background:#B91C1C;color:#fff;border-radius:999px;font-size:10px;font-weight:700;padding:1px 5px;">' + lowStockCount + '</span>' : '') +
      '        </a>' +
      '        <a href="#/admin/guide" class="icon-btn" title="Application Guide">?</a>' +
      '        <button type="button" class="theme-icon-btn" data-action="toggle-theme" aria-label="Toggle Theme" title="Dark / Light Mode">' +
      global.MLCArt.themeButtonIconSvg() +
      '        </button>' +
      '        <span class="badge badge-info header-desktop-only" title="Logged in Admin">' + esc(admin ? admin.name : 'Admin') + '</span>' +
      '      </div>' +
      '    </header>' +
      '    <main class="admin-main">' + pageHtml + '</main>' +
      '  </div>' +
      '  <nav class="mobile-bottom-nav" aria-label="Mobile navigation">' +
      '    <a href="#/admin" class="bottom-nav-btn ' + (activeSection === 'dashboard' ? 'active' : '') + '"><span>📊</span><span>Home</span></a>' +
      '    <a href="#/admin/pos" class="bottom-nav-btn pos-highlight ' + (activeSection === 'pos' ? 'active' : '') + '"><span>🧾</span><span>POS Bill</span></a>' +
      '    <a href="#/admin/repairs" class="bottom-nav-btn ' + (activeSection === 'repairs' ? 'active' : '') + '"><span>🔧</span><span>Repairs</span></a>' +
      '    <a href="#/admin/inventory" class="bottom-nav-btn ' + (activeSection === 'inventory' || activeSection === 'products' ? 'active' : '') + '"><span>📦</span><span>Stock</span></a>' +
      '    <button type="button" id="mobile-more-btn" class="bottom-nav-btn"><span>☰</span><span>More</span></button>' +
      '  </nav>' +
      '</div>'
    );
  }

  function renderDashboard() {
    var st = global.MLCStore.getState();
    var today = global.MLCStore.todayISO();
    var monthPrefix = today.slice(0, 7);
    var esc = global.MLCStore.escapeHtml;

    var activeInvoices = st.invoices.filter(function (inv) { return inv.status !== 'Cancelled'; });
    var totalSalesVal = activeInvoices.reduce(function (s, i) { return s + Number(i.grandTotal || 0); }, 0);
    var todaySalesVal = activeInvoices.filter(function (i) { return i.date === today; }).reduce(function (s, i) { return s + Number(i.grandTotal || 0); }, 0);
    var monthlySalesVal = activeInvoices.filter(function (i) { return (i.date || '').indexOf(monthPrefix) === 0; }).reduce(function (s, i) { return s + Number(i.grandTotal || 0); }, 0);

    var receivedOrdersVal = st.supplierOrders.filter(function (o) { return o.status === 'Received'; }).reduce(function (sum, o) {
      return sum + o.items.reduce(function (isum, it) { return isum + Number(it.qty) * Number(it.unitCost || 0); }, 0);
    }, 0);

    var totalStockItems = st.products.reduce(function (s, p) { return s + Number(p.stock || 0); }, 0);
    var lowStockProds = st.products.filter(function (p) { return p.active && Number(p.stock) <= Number(p.minStock); });
    var pendingRepairs = st.repairs.filter(function (r) { return r.status !== 'Delivered' && r.status !== 'Cancelled'; });
    var completedRepairs = st.repairs.filter(function (r) { return r.status === 'Repair Completed' || r.status === 'Ready for Delivery' || r.status === 'Delivered'; });
    var outstandingInv = activeInvoices.reduce(function (s, i) { return s + Number(i.balance || 0); }, 0);
    var outstandingRep = st.repairs.filter(function (r) { return r.status !== 'Cancelled'; }).reduce(function (s, r) { return s + Number(r.balance || 0); }, 0);
    var totalOutstanding = outstandingInv + outstandingRep;
    var totalExpenses = st.expenses.reduce(function (s, e) { return s + Number(e.amount || 0); }, 0);

    // Chart data by recent days (local timezone matches todayISO)
    var days = Number(chartRange);
    var chartBars = [];
    for (var d = days - 1; d >= 0; d--) {
      var dt = new Date();
      dt.setDate(dt.getDate() - d);
      var iso = global.MLCStore.localDateISO(dt);
      var label = dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      var daySum = activeInvoices.filter(function (i) { return i.date === iso; }).reduce(function (s, i) { return s + Number(i.grandTotal || 0); }, 0);
      chartBars.push({ label: label, value: daySum });
    }
    var maxBar = Math.max.apply(null, chartBars.map(function (b) { return b.value; }).concat([1000]));

    function sortNewestFirst(arr, dateKey) {
      return arr.slice().sort(function (a, b) {
        var da = String(a[dateKey] || '');
        var db = String(b[dateKey] || '');
        if (da !== db) return db.localeCompare(da);
        return 0;
      });
    }

    var recentHtml = '';
    if (dashTab === 'sales') {
      recentHtml = '<table class="table table-responsive-cards"><thead><tr><th>Invoice</th><th>Date</th><th>Customer</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>' +
        sortNewestFirst(activeInvoices, 'date').slice(0, 3).map(function (inv) {
          var badge = inv.paymentStatus === 'Paid' ? 'badge-success' : (inv.paymentStatus === 'Partially Paid' ? 'badge-warning' : 'badge-danger');
          return '<tr><td data-label="Invoice"><strong>' + esc(inv.id) + '</strong></td><td data-label="Date">' + esc(inv.date) + '</td><td data-label="Customer">' + esc(inv.customerName) + '</td><td data-label="Total" class="num">' + global.MLCStore.formatINRCompact(inv.grandTotal) + '</td><td data-label="Status"><span class="badge ' + badge + '">' + esc(inv.paymentStatus) + '</span></td><td><a href="#/admin/invoice/' + encodeURIComponent(inv.id) + '" class="btn btn-outline btn-sm">View</a></td></tr>';
        }).join('') + '</tbody></table>';
    } else if (dashTab === 'repairs') {
      recentHtml = '<table class="table table-responsive-cards"><thead><tr><th>Job ID</th><th>Date</th><th>Customer</th><th>Product</th><th>Status</th><th>Balance</th><th></th></tr></thead><tbody>' +
        sortNewestFirst(st.repairs, 'dateReceived').slice(0, 3).map(function (r) {
          return '<tr><td data-label="Job ID"><strong>' + esc(r.id) + '</strong></td><td data-label="Date">' + esc(r.dateReceived) + '</td><td data-label="Customer">' + esc(r.customerName) + '</td><td data-label="Product">' + esc(r.productType + ' — ' + r.brand) + '</td><td data-label="Status"><span class="badge badge-info">' + esc(r.status) + '</span></td><td data-label="Balance" class="num">' + global.MLCStore.formatINRCompact(r.balance) + '</td><td><a href="#/admin/repair/' + encodeURIComponent(r.id) + '" class="btn btn-outline btn-sm">Open</a></td></tr>';
        }).join('') + '</tbody></table>';
    } else if (dashTab === 'orders') {
      recentHtml = '<table class="table table-responsive-cards"><thead><tr><th>Order</th><th>Date</th><th>Supplier</th><th>WhatsApp</th><th>Items</th><th>Status</th><th></th></tr></thead><tbody>' +
        sortNewestFirst(st.supplierOrders, 'date').slice(0, 3).map(function (o) {
          var bc = o.status === 'Received' ? 'badge-success' : (o.status === 'Ordered' ? 'badge-info' : 'badge-warning');
          return '<tr><td data-label="Order"><strong>' + esc(o.id) + '</strong></td><td data-label="Date">' + esc(o.date) + '</td><td data-label="Supplier">' + esc(o.supplierName) + '</td><td data-label="WhatsApp">' + esc(o.supplierWhatsapp) + '</td><td data-label="Items">' + o.items.length + ' items</td><td data-label="Status"><span class="badge ' + bc + '">' + esc(o.status) + '</span></td><td><a href="#/admin/orders" class="btn btn-outline btn-sm">Manage</a></td></tr>';
        }).join('') + '</tbody></table>';
    } else {
      recentHtml = '<table class="table table-responsive-cards"><thead><tr><th>Customer ID</th><th>Joined</th><th>Name</th><th>Mobile</th><th>City</th><th></th></tr></thead><tbody>' +
        sortNewestFirst(st.customers, 'createdAt').slice(0, 3).map(function (c) {
          return '<tr><td data-label="ID"><strong>' + esc(c.id) + '</strong></td><td data-label="Joined">' + esc(c.createdAt || '-') + '</td><td data-label="Name">' + esc(c.name) + '</td><td data-label="Mobile">' + esc(c.mobile) + '</td><td data-label="City">' + esc(c.city || '-') + '</td><td><a href="#/admin/customer/' + encodeURIComponent(c.id) + '" class="btn btn-outline btn-sm">Profile</a></td></tr>';
        }).join('') + '</tbody></table>';
    }

    return (
      '<div class="page-header">' +
      '  <div><h1 class="page-title">Dashboard Overview</h1><p class="page-sub">Live retail store, workshop &amp; stock summary for ' + esc(st.settings.shopName) + '</p></div>' +
      '  <div class="page-header-actions" style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '    <a href="#/admin/pos" class="btn btn-primary">+ New POS Bill</a>' +
      '    <a href="#/admin/repair-new" class="btn btn-outline">+ Register Repair</a>' +
      '    <a href="#/admin/order-new" class="btn btn-whatsapp">+ WhatsApp Order</a>' +
      '  </div>' +
      '</div>' +
      '<div class="kpi-grid">' +
      '  <a href="#/admin/sales" class="card kpi-card kpi-card-link"><div class="kpi-label">Today\'s Sales <span>→</span></div><div class="kpi-value num">' + global.MLCStore.formatINRCompact(todaySalesVal) + '</div></a>' +
      '  <a href="#/admin/reports" class="card kpi-card kpi-card-link"><div class="kpi-label">Monthly Sales <span>→</span></div><div class="kpi-value num">' + global.MLCStore.formatINRCompact(monthlySalesVal) + '</div></a>' +
      '  <a href="#/admin/repairs" class="card kpi-card kpi-card-link"><div class="kpi-label">Pending Repairs <span>→</span></div><div class="kpi-value num" style="color:var(--warning-text);">' + pendingRepairs.length + '</div></a>' +
      '  <a href="#/admin/payments" class="card kpi-card kpi-card-link"><div class="kpi-label">Outstanding Balances <span>→</span></div><div class="kpi-value num" style="color:var(--danger-text);">' + global.MLCStore.formatINRCompact(totalOutstanding) + '</div></a>' +
      '</div>' +
      '<div class="kpi-strip">' +
      '  <a href="#/admin/products" class="card kpi-mini kpi-card-link"><div class="muted" style="font-size:11.5px;">Products</div><div class="kpi-mini-val num">' + st.products.length + '</div></a>' +
      '  <a href="#/admin/categories" class="card kpi-mini kpi-card-link"><div class="muted" style="font-size:11.5px;">Categories</div><div class="kpi-mini-val num">' + st.categories.length + '</div></a>' +
      '  <a href="#/admin/customers" class="card kpi-mini kpi-card-link"><div class="muted" style="font-size:11.5px;">Customers</div><div class="kpi-mini-val num">' + st.customers.length + '</div></a>' +
      '  <a href="#/admin/inventory" class="card kpi-mini kpi-card-link"><div class="muted" style="font-size:11.5px;">Total Stock Units</div><div class="kpi-mini-val num">' + totalStockItems + '</div></a>' +
      '  <a href="#/admin/sales" class="card kpi-mini kpi-card-link"><div class="muted" style="font-size:11.5px;">Total Sales (All)</div><div class="kpi-mini-val num">' + global.MLCStore.formatINRCompact(totalSalesVal) + '</div></a>' +
      '  <a href="#/admin/orders" class="card kpi-mini kpi-card-link"><div class="muted" style="font-size:11.5px;">Received Purchases</div><div class="kpi-mini-val num">' + global.MLCStore.formatINRCompact(receivedOrdersVal) + '</div></a>' +
      '  <a href="#/admin/inventory-low" class="card kpi-mini kpi-card-link"><div class="muted" style="font-size:11.5px;">Low Stock Items</div><div class="kpi-mini-val num" style="color:var(--warning-text);">' + lowStockProds.length + '</div></a>' +
      '  <a href="#/admin/repairs" class="card kpi-mini kpi-card-link"><div class="muted" style="font-size:11.5px;">Completed Repairs</div><div class="kpi-mini-val num" style="color:var(--success-text);">' + completedRepairs.length + '</div></a>' +
      '  <a href="#/admin/expenses" class="card kpi-mini kpi-card-link"><div class="muted" style="font-size:11.5px;">Total Expenses</div><div class="kpi-mini-val num">' + global.MLCStore.formatINRCompact(totalExpenses) + '</div></a>' +
      '</div>' +
      '<div class="card" style="margin-bottom:16px;">' +
      '  <div class="card-header"><strong>Sales Overview</strong><div style="display:flex;gap:6px;"><button type="button" class="btn btn-sm ' + (chartRange === '7' ? 'btn-primary' : 'btn-outline') + '" data-chart-range="7">7 Days</button><button type="button" class="btn btn-sm ' + (chartRange === '14' ? 'btn-primary' : 'btn-outline') + '" data-chart-range="14">14 Days</button></div></div>' +
      '  <div class="card-body">' +
      '    <div class="bar-chart">' +
      chartBars.map(function (b) {
        var h = Math.max(4, Math.round((b.value / maxBar) * 125));
        return '<div class="bar-col" title="' + b.label + ': ' + global.MLCStore.formatINRCompact(b.value) + '"><div class="bar-fill" style="height:' + h + 'px;"></div><span class="bar-label">' + b.label.split(' ')[0] + '</span></div>';
      }).join('') +
      '    </div>' +
      '  </div>' +
      '</div>' +
      '<div class="card">' +
      '  <div class="card-header">' +
      '    <div class="tabs-bar-wrap">' +
      '      <button type="button" class="tabs-scroll-btn" data-tabs-scroll="-1" aria-label="Previous tabs">‹</button>' +
      '      <div class="tabs" style="border:none;margin:0;padding:0;">' +
      '        <button type="button" class="tab-btn ' + (dashTab === 'sales' ? 'active' : '') + '" data-dash-tab="sales">Recent Sales</button>' +
      '        <button type="button" class="tab-btn ' + (dashTab === 'repairs' ? 'active' : '') + '" data-dash-tab="repairs">Recent Repairs</button>' +
      '        <button type="button" class="tab-btn ' + (dashTab === 'orders' ? 'active' : '') + '" data-dash-tab="orders">Supplier Orders</button>' +
      '        <button type="button" class="tab-btn ' + (dashTab === 'customers' ? 'active' : '') + '" data-dash-tab="customers">Recent Customers</button>' +
      '      </div>' +
      '      <button type="button" class="tabs-scroll-btn" data-tabs-scroll="1" aria-label="More tabs">›</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="card-body table-wrap">' + recentHtml + '</div>' +
      '</div>'
    );
  }

  function renderEnquiries() {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var list = st.enquiries || [];
    return (
      '<div class="page-header"><div><h1 class="page-title">Customer Enquiries</h1><p class="page-sub">Website enquiries submitted from Contact Us — reply directly via WhatsApp or Email</p></div></div>' +
      '<div class="card card-body table-wrap">' +
      (list.length
        ? '<table class="table table-responsive-cards"><thead><tr><th>ID</th><th>Date</th><th>Customer</th><th>Topic &amp; Message</th><th>Status</th><th>Actions</th></tr></thead><tbody>' +
          list.map(function (eq) {
            var wa = global.MLCStore.buildWhatsAppUrl(eq.mobile, 'Hello ' + eq.name + ', thank you for contacting ' + st.settings.shopName + ' regarding "' + eq.topic + '".');
            var resolved = eq.status === 'Resolved';
            return (
              '<tr>' +
              '  <td data-label="ID"><strong>' + esc(eq.id) + '</strong></td>' +
              '  <td data-label="Date">' + esc(eq.date) + '</td>' +
              '  <td data-label="Customer"><strong>' + esc(eq.name) + '</strong><div class="muted" style="font-size:11.5px;">' + esc(eq.mobile) + (eq.email ? ' · ' + esc(eq.email) : '') + '</div></td>' +
              '  <td data-label="Enquiry"><strong>' + esc(eq.topic) + '</strong><div class="muted" style="font-size:12px;">' + esc(eq.message) + '</div></td>' +
              '  <td data-label="Status"><span class="badge ' + (resolved ? 'badge-success' : 'badge-warning') + '">' + (resolved ? 'Resolved' : 'New') + '</span></td>' +
              '  <td><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">' +
              '    <a href="' + wa + '" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">WhatsApp</a>' +
              (eq.email ? '<a href="mailto:' + esc(eq.email) + '?subject=' + encodeURIComponent('Re: ' + eq.topic + ' — ' + st.settings.shopName) + '" class="btn btn-outline btn-sm">Email</a>' : '') +
              (!resolved ? '<button type="button" class="btn btn-primary btn-sm" data-resolve-enq="' + esc(eq.id) + '">Resolve</button>' : '') +
              '    <button type="button" class="btn btn-ghost btn-sm" data-del-enq="' + esc(eq.id) + '">Delete</button>' +
              '  </div></td>' +
              '</tr>'
            );
          }).join('') +
          '</tbody></table>'
        : '<div class="muted" style="text-align:center;padding:24px;">No website enquiries yet. Enquiries sent from the public Contact Us form appear here automatically.</div>') +
      '</div>'
    );
  }

  function renderGuide() {
    var guides = [
      { title: '1. POS Billing & Customer Negotiation', steps: 'Go to POS Billing -> tap products to add to cart -> select Walk-in or Existing Customer. Inside each cart line, Admin sees Supplier Cost and Min Selling Price so you can confidently negotiate any price in between without selling at a loss. Choose Cash/UPI/Bank and Full or Partial payment, then Generate Non-GST Invoice or Share on WhatsApp.' },
      { title: '2. Dedicated Pricing Section', steps: 'Open Pricing (Negotiation) in the sidebar to review or update every item\'s Actual Supplier Price, Minimum Selling Price, and Standard Listed Price in one view with automatic margin previews.' },
      { title: '3. WhatsApp Supplier Orders & Public Website Stock', steps: 'Open Supplier Orders -> click + New Supplier Order -> enter Supplier Name & WhatsApp Number -> add products & quantities -> click Send Order on WhatsApp (sets status to Ordered). When items arrive at the shop, click Mark Received: stock automatically increases and arrived items appear on the Public Website!' },
      { title: '4. Repair & Service Workflow', steps: 'Go to Repairs & Service -> + New Repair -> pick Customer, Product Type (Bicycle/Tricycle/Gas Stove), complaint, and optional Advance Payment. Update diagnosis, attach spare parts from inventory (auto-deducts stock) or custom parts, adjust Labour/Inspection charges, mark Completed, and generate the unified Repair Invoice.' },
      { title: '5. Sales Returns & Temporary Policy', steps: 'From Sales & Returns -> click Return on any invoice -> select returned qty, reason, and Condition (Resalable restocks inventory; Damaged logs without restocking). Edit the return policy anytime in Business Settings.' },
      { title: '6. Installing as Mobile App (Android & iOS PWA)', steps: 'On Android Chrome: tap Menu (⋮) -> "Add to Home Screen" / "Install App". On iPhone Safari: tap Share (□↑) -> "Add to Home Screen". The app uses a bottom navigation bar on mobile for one-thumb POS and Repair access.' }
    ];
    return (
      '<div class="page-header"><div><h1 class="page-title">Application Guide</h1><p class="page-sub">Step-by-step daily operation manual for MahaLaxmi Cycles Admins</p></div></div>' +
      '<div class="grid-2">' +
      guides.map(function (g) {
        return '<div class="card card-hover"><div class="card-body"><h3 style="margin:0 0 8px;font-size:16px;color:var(--blue-600);">' + g.title + '</h3><p style="margin:0;font-size:13.5px;line-height:1.6;">' + g.steps + '</p></div></div>';
      }).join('') +
      '</div>'
    );
  }

  function renderSettings() {
    var st = global.MLCStore.getState();
    var s = st.settings;
    var esc = global.MLCStore.escapeHtml;
    return (
      '<div class="page-header"><div><h1 class="page-title">Business Settings</h1><p class="page-sub">Configure MahaLaxmi Cycles profile, Non-GST invoice defaults, return policy &amp; Admin passwords</p></div>' +
      '<button type="button" id="reset-demo-btn" class="btn btn-outline btn-sm">Reset Prototype Demo Data</button></div>' +
      '<form id="settings-form" class="card">' +
      '  <div class="card-body">' +
      '    <h3 style="margin:0 0 12px;">Shop &amp; Contact Information</h3>' +
      '    <div class="form-grid">' +
      '      <div class="form-group"><label class="form-label">Business Name *</label><input class="input" name="shopName" value="' + esc(s.shopName) + '" required/></div>' +
      '      <div class="form-group"><label class="form-label">Call Phone Number *</label><input class="input" type="tel" inputmode="numeric" maxlength="10" name="phone" value="' + esc(s.phone) + '" required/></div>' +
      '      <div class="form-group"><label class="form-label">WhatsApp Number *</label><input class="input" type="tel" inputmode="numeric" maxlength="10" name="whatsapp" value="' + esc(s.whatsapp) + '" required/></div>' +
      '      <div class="form-group"><label class="form-label">Email Address *</label><input class="input" type="email" name="email" value="' + esc(s.email) + '" required/></div>' +
      '      <div class="form-group full"><label class="form-label">Shop Address *</label><input class="input" name="address" value="' + esc(s.address) + '" required/></div>' +
      '      <div class="form-group"><label class="form-label">Business Hours</label><input class="input" name="hours" value="' + esc(s.hours) + '"/></div>' +
      '      <div class="form-group"><label class="form-label">UPI ID (for Invoices)</label><input class="input" name="upiId" value="' + esc(s.upiId) + '"/></div>' +
      '      <div class="form-group full"><label class="form-label">Google Maps Search Query / Location</label><input class="input" name="mapsQuery" value="' + esc(s.mapsQuery || s.address) + '"/></div>' +
      '    </div>' +
      '    <hr style="border:none;border-top:1px solid var(--border-color);margin:18px 0;"/>' +
      '    <h3 style="margin:0 0 12px;">Billing, Prefixes, Repairs &amp; Policies (Non-GST)</h3>' +
      '    <div class="form-grid">' +
      '      <div class="form-group"><label class="form-label">Invoice Prefix</label><input class="input" name="invoicePrefix" value="' + esc(s.invoicePrefix) + '"/></div>' +
      '      <div class="form-group"><label class="form-label">Repair Prefix</label><input class="input" name="repairPrefix" value="' + esc(s.repairPrefix) + '"/></div>' +
      '      <div class="form-group"><label class="form-label">Supplier Order Prefix</label><input class="input" name="orderPrefix" value="' + esc(s.orderPrefix || 'ORD-') + '"/></div>' +
      '      <div class="form-group"><label class="form-label">Customer Prefix</label><input class="input" name="customerPrefix" value="' + esc(s.customerPrefix || 'CUST-') + '"/></div>' +
      '      <div class="form-group"><label class="form-label">SKU Prefix</label><input class="input" name="skuPrefix" value="' + esc(s.skuPrefix || 'SKU-') + '"/></div>' +
      '      <div class="form-group"><label class="form-label">Default Repair Labour (₹)</label><input class="input" type="number" min="0" step="1" name="defaultLabourCharge" value="' + esc(s.defaultLabourCharge) + '"/></div>' +
      '      <div class="form-group"><label class="form-label">Default Inspection Charge (₹)</label><input class="input" type="number" min="0" step="1" name="defaultInspectionCharge" value="' + esc(s.defaultInspectionCharge) + '"/></div>' +
      '      <div class="form-group full"><label class="form-label">Invoice Terms &amp; Conditions</label><textarea class="textarea" name="invoiceTerms">' + esc(s.invoiceTerms) + '</textarea></div>' +
      '      <div class="form-group full"><label class="form-label">Temporary Sales Return Policy (Editable)</label><textarea class="textarea" name="returnPolicy">' + esc(s.returnPolicy) + '</textarea></div>' +
      '      <div class="form-group"><label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" name="allowNegativeStock" ' + (s.allowNegativeStock ? 'checked' : '') + '/> Allow Negative Stock Override</label></div>' +
      '      <div class="form-group"><label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" name="notifyLowStock" ' + (s.notifyLowStock ? 'checked' : '') + '/> Low Stock Alerts</label></div>' +
      '      <div class="form-group"><label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" name="notifyRepairDone" ' + (s.notifyRepairDone ? 'checked' : '') + '/> Repair Completion Notifications</label></div>' +
      '    </div>' +
      '    <div style="margin-top:16px;display:flex;gap:10px;"><button type="submit" class="btn btn-primary">Save Settings</button></div>' +
      '  </div>' +
      '</form>' +
      '<div class="card" style="margin-top:16px;">' +
      '  <div class="card-header"><strong>Admin Accounts (2 Full Admins)</strong></div>' +
      '  <div class="card-body">' +
      '    <div class="grid-2">' +
      st.admins.map(function (a) {
        return '<div class="card" style="padding:14px;"><strong>' + esc(a.name) + '</strong><div class="muted" style="font-size:12.5px;margin:4px 0 10px;">Usernames: ' + esc(a.usernames.join(' / ')) + '</div>' +
          '<button type="button" class="btn btn-outline btn-sm" data-change-pw="' + esc(a.id) + '">Update Password</button></div>';
      }).join('') +
      '    </div>' +
      '  </div>' +
      '</div>'
    );
  }

  function openMobileMoreDrawer() {
    var modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    var items = [
      { label: 'Products', href: '#/admin/products', icon: '🚲' },
      { label: 'Categories', href: '#/admin/categories', icon: '🗂' },
      { label: 'Pricing', href: '#/admin/pricing', icon: '🏷' },
      { label: 'Supplier Orders', href: '#/admin/orders', icon: '📲' },
      { label: 'Sales & Returns', href: '#/admin/sales', icon: '💳' },
      { label: 'Customers', href: '#/admin/customers', icon: '👥' },
      { label: 'Enquiries', href: '#/admin/enquiries', icon: '📩' },
      { label: 'Payments', href: '#/admin/payments', icon: '💰' },
      { label: 'Expenses', href: '#/admin/expenses', icon: '📉' },
      { label: 'Reports', href: '#/admin/reports', icon: '📈' },
      { label: 'App Guide', href: '#/admin/guide', icon: '📘' },
      { label: 'Settings', href: '#/admin/settings', icon: '⚙' },
      { label: 'Public Site', href: '#/', icon: '🌐' }
    ];
    modalRoot.innerHTML =
      '<div class="drawer-sheet" id="more-drawer-backdrop">' +
      '  <div class="drawer-content">' +
      '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
      '      <strong>All Admin Modules</strong>' +
      '      <button type="button" class="btn btn-ghost btn-sm" data-close-modal="1">Close ✕</button>' +
      '    </div>' +
      '    <div class="drawer-grid">' +
      items.map(function (it) {
        return '<a href="' + it.href + '" class="drawer-tile" data-close-modal="1"><span style="font-size:20px;">' + it.icon + '</span><span>' + it.label + '</span></a>';
      }).join('') +
      '    </div>' +
      '    <button type="button" id="mobile-logout-btn" class="btn btn-danger" style="width:100%;margin-top:14px;">Logout Admin</button>' +
      '  </div>' +
      '</div>';
    modalRoot.classList.remove('hidden');
    var logoutBtn = document.getElementById('mobile-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        global.MLCStore.logoutAdmin();
        global.MLCApp.closeModal();
        global.location.hash = '#/admin/login';
      });
    }
  }

  function bindEvents(section, rerender) {
    // Login form
    var loginForm = document.getElementById('admin-login-form');
    if (loginForm) {
      var pwInput = document.getElementById('login-password');
      var togglePw = document.getElementById('toggle-pw-btn');
      if (togglePw && pwInput) {
        togglePw.addEventListener('click', function () {
          var isPw = pwInput.type === 'password';
          pwInput.type = isPw ? 'text' : 'password';
          togglePw.textContent = isPw ? 'Hide' : 'Show';
        });
      }
      document.querySelectorAll('[data-quick-login]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = btn.getAttribute('data-quick-login');
          document.getElementById('login-username').value = idx === '1' ? '9537272718' : '9998597798';
          document.getElementById('login-password').value = idx === '1' ? 'DemoAdmin@1' : 'DemoAdmin@2';
        });
      });
      var forgotBtn = document.getElementById('forgot-pw-btn');
      if (forgotBtn) {
        forgotBtn.addEventListener('click', function () {
          global.MLCApp.openModal('Password Recovery (Stage 1 Prototype)', '<p>In Stage 2 Production, this triggers a Brevo password reset email to <strong>tusharparekh222@gmail.com</strong>.</p><p>In this local prototype, use the quick-fill buttons on the login card or update passwords in Business Settings.</p>');
        });
      }
      loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(loginForm);
        var admin = global.MLCStore.loginAdmin(fd.get('username'), fd.get('password'), fd.get('remember'));
        if (!admin) {
          global.MLCApp.toast('Invalid Admin credentials. Please check username & password.', 'danger');
          return;
        }
        global.MLCApp.toast('Welcome back, ' + admin.name + '!', 'success');
        if (global.location.hash === '#/admin') {
          rerender();
        } else {
          global.location.hash = '#/admin';
        }
      });
      return;
    }

    // Shell Logout & Mobile More
    var sLogout = document.getElementById('sidebar-logout-btn');
    if (sLogout) {
      sLogout.addEventListener('click', function () {
        global.MLCStore.logoutAdmin();
        global.location.hash = '#/admin/login';
      });
    }
    var moreBtn = document.getElementById('mobile-more-btn');
    if (moreBtn) {
      moreBtn.addEventListener('click', openMobileMoreDrawer);
    }

    // Global Search
    var gSearch = document.getElementById('admin-global-search');
    var gResults = document.getElementById('global-search-results');
    if (gSearch && gResults) {
      gSearch.addEventListener('input', function () {
        var q = gSearch.value.trim().toLowerCase();
        if (!q) {
          gResults.classList.add('hidden');
          return;
        }
        var st = global.MLCStore.getState();
        var esc = global.MLCStore.escapeHtml;
        var hits = [];
        st.invoices.forEach(function (i) {
          if (i.id.toLowerCase().indexOf(q) > -1 || i.customerName.toLowerCase().indexOf(q) > -1) {
            hits.push({ label: i.id + ' — ' + i.customerName, sub: 'Invoice · ' + global.MLCStore.formatINRCompact(i.grandTotal), href: '#/admin/invoice/' + encodeURIComponent(i.id) });
          }
        });
        st.repairs.forEach(function (r) {
          if (r.id.toLowerCase().indexOf(q) > -1 || r.customerName.toLowerCase().indexOf(q) > -1 || r.brand.toLowerCase().indexOf(q) > -1) {
            hits.push({ label: r.id + ' — ' + r.customerName, sub: 'Repair · ' + r.productType + ' (' + r.status + ')', href: '#/admin/repair/' + encodeURIComponent(r.id) });
          }
        });
        st.products.forEach(function (p) {
          if (p.name.toLowerCase().indexOf(q) > -1 || p.code.toLowerCase().indexOf(q) > -1) {
            hits.push({ label: p.code + ' — ' + p.name, sub: 'Product · Stock: ' + p.stock + ' · ' + global.MLCStore.formatINRCompact(p.sellingPrice), href: '#/admin/product-edit/' + encodeURIComponent(p.id) });
          }
        });
        st.customers.forEach(function (c) {
          if (c.name.toLowerCase().indexOf(q) > -1 || c.mobile.indexOf(q) > -1 || c.id.toLowerCase().indexOf(q) > -1) {
            hits.push({ label: c.id + ' — ' + c.name, sub: 'Customer · ' + c.mobile, href: '#/admin/customer/' + encodeURIComponent(c.id) });
          }
        });
        st.supplierOrders.forEach(function (o) {
          if (o.id.toLowerCase().indexOf(q) > -1 || o.supplierName.toLowerCase().indexOf(q) > -1) {
            hits.push({ label: o.id + ' — ' + o.supplierName, sub: 'Supplier Order · ' + o.status, href: '#/admin/orders' });
          }
        });
        if (!hits.length) {
          gResults.innerHTML = '<div style="padding:12px;" class="muted">No matching records found.</div>';
        } else {
          gResults.innerHTML = hits.slice(0, 10).map(function (h) {
            return '<a href="' + h.href + '" class="search-hit"><div><strong>' + esc(h.label) + '</strong><div class="muted" style="font-size:11.5px;">' + esc(h.sub) + '</div></div><span>→</span></a>';
          }).join('');
        }
        gResults.classList.remove('hidden');
      });
    }
    if (!globalSearchDocBound) {
      globalSearchDocBound = true;
      document.addEventListener('click', function (ev) {
        var gs = document.getElementById('admin-global-search');
        var gr = document.getElementById('global-search-results');
        if (gs && gr && !gs.contains(ev.target) && !gr.contains(ev.target)) {
          gr.classList.add('hidden');
        }
      });
    }

    if (section === 'enquiries') {
      document.querySelectorAll('[data-resolve-enq]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-resolve-enq');
          var eq = (global.MLCStore.getState().enquiries || []).find(function (x) { return x.id === id; });
          if (eq) {
            eq.status = 'Resolved';
            global.MLCStore.saveState();
            global.MLCApp.toast('Enquiry ' + id + ' marked Resolved.', 'success');
            rerender();
          }
        });
      });
      document.querySelectorAll('[data-del-enq]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-del-enq');
          var st = global.MLCStore.getState();
          st.enquiries = (st.enquiries || []).filter(function (x) { return x.id !== id; });
          global.MLCStore.saveState();
          global.MLCApp.toast('Enquiry removed.', 'info');
          rerender();
        });
      });
    }

    // Dashboard controls
    if (section === 'dashboard') {
      document.querySelectorAll('[data-dash-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          dashTab = btn.getAttribute('data-dash-tab');
          rerender();
        });
      });
      document.querySelectorAll('[data-chart-range]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          chartRange = btn.getAttribute('data-chart-range');
          rerender();
        });
      });
    }

    // Settings
    if (section === 'settings') {
      var sForm = document.getElementById('settings-form');
      if (sForm) {
        sForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var fd = new FormData(sForm);
          var cleanText = global.MLCStore.cleanText;
          var shopName = cleanText(fd.get('shopName'));
          var phone = global.MLCStore.cleanDigits(fd.get('phone'), 10);
          var whatsapp = global.MLCStore.cleanDigits(fd.get('whatsapp'), 10);
          var email = cleanText(fd.get('email'));
          var address = cleanText(fd.get('address'));
          if (!shopName || !address) {
            global.MLCApp.toast('Business Name and Shop Address cannot be blank.', 'danger');
            return;
          }
          if (phone.length !== 10 || whatsapp.length !== 10) {
            global.MLCApp.toast('Call Phone and WhatsApp numbers must both be valid 10-digit numbers.', 'danger');
            return;
          }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            global.MLCApp.toast('Please enter a valid email address.', 'danger');
            return;
          }
          var s = global.MLCStore.getState().settings;
          s.shopName = shopName;
          s.phone = phone;
          s.whatsapp = whatsapp;
          s.email = email;
          s.address = address;
          s.mapsQuery = cleanText(fd.get('mapsQuery')) || address;
          s.hours = cleanText(fd.get('hours')) || s.hours;
          s.upiId = cleanText(fd.get('upiId'));
          s.invoicePrefix = cleanText(fd.get('invoicePrefix')) || 'INV-';
          s.repairPrefix = cleanText(fd.get('repairPrefix')) || 'REP-';
          s.orderPrefix = cleanText(fd.get('orderPrefix')) || 'ORD-';
          s.customerPrefix = cleanText(fd.get('customerPrefix')) || 'CUST-';
          s.skuPrefix = cleanText(fd.get('skuPrefix')) || 'SKU-';
          s.defaultLabourCharge = global.MLCStore.safeNonNegMoney(fd.get('defaultLabourCharge'));
          s.defaultInspectionCharge = global.MLCStore.safeNonNegMoney(fd.get('defaultInspectionCharge'));
          s.invoiceTerms = cleanText(fd.get('invoiceTerms'));
          s.returnPolicy = cleanText(fd.get('returnPolicy'));
          s.allowNegativeStock = !!fd.get('allowNegativeStock');
          s.notifyLowStock = !!fd.get('notifyLowStock');
          s.notifyRepairDone = !!fd.get('notifyRepairDone');
          global.MLCStore.saveState();
          global.MLCApp.toast('Business settings saved!', 'success');
          rerender();
        });
      }
      var resetBtn = document.getElementById('reset-demo-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          global.MLCStore.resetDemoData();
          global.MLCApp.toast('Prototype demo data reset to defaults.', 'info');
          rerender();
        });
      }
      document.querySelectorAll('[data-change-pw]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var admId = btn.getAttribute('data-change-pw');
          var adm = global.MLCStore.getState().admins.find(function (a) { return a.id === admId; });
          if (!adm) return;
          global.MLCApp.openModal('Update Password — ' + adm.name,
            '<form id="pw-update-form"><div class="form-group"><label class="form-label">New Password</label><input class="input" name="pw" type="password" required minlength="6" /></div><div style="margin-top:12px;"><button type="submit" class="btn btn-primary">Save Password</button></div></form>'
          );
          var pf = document.getElementById('pw-update-form');
          if (pf) {
            pf.addEventListener('submit', function (e) {
              e.preventDefault();
              adm.password = new FormData(pf).get('pw');
              global.MLCStore.saveState();
              global.MLCApp.closeModal();
              global.MLCApp.toast('Admin password updated.', 'success');
            });
          }
        });
      });
    }
  }

  global.MLCAdminCore = {
    renderLogin: renderLogin,
    renderAdminShell: renderAdminShell,
    renderDashboard: renderDashboard,
    renderEnquiries: renderEnquiries,
    renderGuide: renderGuide,
    renderSettings: renderSettings,
    bindEvents: bindEvents
  };
})(window);
