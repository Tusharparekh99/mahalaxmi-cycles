(function (global) {
  'use strict';

  var custSearch = '';
  var custPage = 1;
  var custTab = 'overview';
  var payPage = 1;
  var expCatFilter = 'all';
  var expPage = 1;
  var reportTab = 'sales';
  var reportPage = 1;
  var reportFrom = '';
  var reportTo = '';

  function getFilteredCustomers() {
    var st = global.MLCStore.getState();
    var q = custSearch.trim().toLowerCase();
    return st.customers.filter(function (c) {
      return !q || c.name.toLowerCase().indexOf(q) > -1 || c.mobile.indexOf(q) > -1 || c.id.toLowerCase().indexOf(q) > -1;
    });
  }

  function renderCustomerRowsHtml(slice) {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    if (!slice.length) {
      return '<tr><td colspan="7" class="muted" style="text-align:center;padding:24px;">No customers match your search.</td></tr>';
    }
    return slice.map(function (c) {
      var invCount = st.invoices.filter(function (i) { return i.customerId === c.id && i.status !== 'Cancelled'; }).length;
      var repCount = st.repairs.filter(function (r) { return r.customerId === c.id && r.status !== 'Cancelled'; }).length;
      return (
        '<tr>' +
        '  <td data-label="ID"><strong>' + esc(c.id) + '</strong></td>' +
        '  <td data-label="Name"><strong>' + esc(c.name) + '</strong></td>' +
        '  <td data-label="Mobile">' + esc(c.mobile) + '</td>' +
        '  <td data-label="City">' + esc(c.city || '-') + '</td>' +
        '  <td data-label="History">' + invCount + ' bills &bull; ' + repCount + ' repairs</td>' +
        '  <td data-label="Status"><span class="badge ' + (c.active ? 'badge-success' : 'badge-danger') + '">' + (c.active ? 'Active' : 'Inactive') + '</span></td>' +
        '  <td><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">' +
        '    <a href="#/admin/customer/' + encodeURIComponent(c.id) + '" class="btn btn-primary btn-sm">Profile</a>' +
        '    <button type="button" class="btn btn-outline btn-sm" data-edit-cust="' + esc(c.id) + '">Edit</button>' +
        '    <button type="button" class="btn btn-ghost btn-sm" data-toggle-cust="' + esc(c.id) + '">' + (c.active ? 'Deactivate' : 'Activate') + '</button>' +
        '  </div></td>' +
        '</tr>'
      );
    }).join('');
  }

  function renderCustomers() {
    var esc = global.MLCStore.escapeHtml;
    var list = getFilteredCustomers();
    var pageSize = 8;
    var maxP = Math.max(1, Math.ceil(list.length / pageSize));
    if (custPage > maxP) custPage = maxP;
    var slice = list.slice((custPage - 1) * pageSize, custPage * pageSize);

    return (
      '<div class="page-header"><div><h1 class="page-title">Customer Management (CRM)</h1><p class="page-sub">Search by Name, Mobile or Customer ID · Duplicate mobile numbers prevented</p></div>' +
      '<div class="page-header-actions"><button type="button" id="add-cust-btn" class="btn btn-primary">+ Register Customer</button></div></div>' +
      '<div class="card" style="padding:12px;margin-bottom:14px;"><input id="cust-search-inp" class="input" placeholder="Search customer name, mobile, or CUST- ID..." value="' + esc(custSearch) + '"/></div>' +
      '<div class="card table-wrap">' +
      '  <table class="table table-responsive-cards">' +
      '    <thead><tr><th>ID</th><th>Name</th><th>Mobile</th><th>City</th><th>Orders / Repairs</th><th>Status</th><th>Actions</th></tr></thead>' +
      '    <tbody id="cust-search-tbody">' + renderCustomerRowsHtml(slice) + '</tbody>' +
      '  </table>' +
      '</div>' +
      '<div id="cust-search-pag">' + global.MLCStore.renderPagination(list.length, pageSize, custPage, 'data-cust-page') + '</div>'
    );
  }

  function renderCustomerProfile(custId) {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var c = st.customers.find(function (x) { return x.id === custId; });
    if (!c) return '<div class="card card-body">Customer not found.</div>';

    var invs = st.invoices.filter(function (i) { return i.customerId === c.id; });
    var activeInvs = invs.filter(function (i) { return i.status !== 'Cancelled'; });
    var reps = st.repairs.filter(function (r) { return r.customerId === c.id; });
    var activeReps = reps.filter(function (r) { return r.status !== 'Cancelled'; });
    var pays = st.payments.filter(function (p) { return p.customerId === c.id && p.status !== 'Voided'; });
    var totalBuy = activeInvs.reduce(function (s, i) { return s + Number(i.grandTotal); }, 0);
    var totalRep = activeReps.reduce(function (s, r) { return s + Number(r.totalCost); }, 0);
    var totalPaid = pays.reduce(function (s, p) { return s + Number(p.amount); }, 0);
    var outBal = activeInvs.reduce(function (s, i) { return s + Number(i.balance); }, 0) + activeReps.reduce(function (s, r) { return s + Number(r.balance); }, 0);

    var tabContent = '';
    if (custTab === 'overview') {
      tabContent = '<p><strong>Address:</strong> ' + esc([c.address, c.city, c.state, c.pin].filter(Boolean).join(', ') || '-') + '</p><p><strong>WhatsApp:</strong> ' + esc(c.whatsapp || c.mobile) + '</p><p><strong>Registered:</strong> ' + esc(c.createdAt) + '</p><p><strong>Notes:</strong> ' + esc(c.notes || 'None') + '</p>';
    } else if (custTab === 'purchases' || custTab === 'invoices') {
      tabContent = invs.length
        ? '<table class="table"><thead><tr><th>Invoice</th><th>Date</th><th>Total</th><th>Balance</th><th>Status</th><th></th></tr></thead><tbody>' +
          invs.map(function (i) { return '<tr><td><strong>' + esc(i.id) + '</strong></td><td>' + esc(i.date) + '</td><td class="num">' + global.MLCStore.formatINRCompact(i.grandTotal) + '</td><td class="num">' + global.MLCStore.formatINRCompact(i.balance) + '</td><td>' + esc(i.paymentStatus) + '</td><td><a href="#/admin/invoice/' + encodeURIComponent(i.id) + '" class="btn btn-outline btn-sm">View</a></td></tr>'; }).join('') +
          '</tbody></table>'
        : '<div class="muted">No invoices yet.</div>';
    } else if (custTab === 'repairs') {
      tabContent = reps.length
        ? '<table class="table"><thead><tr><th>Job ID</th><th>Date</th><th>Product</th><th>Status</th><th>Total</th><th></th></tr></thead><tbody>' +
          reps.map(function (r) { return '<tr><td><strong>' + esc(r.id) + '</strong></td><td>' + esc(r.dateReceived) + '</td><td>' + esc(r.productType + ' ' + r.brand) + '</td><td>' + esc(r.status) + '</td><td class="num">' + global.MLCStore.formatINRCompact(r.totalCost) + '</td><td><a href="#/admin/repair/' + encodeURIComponent(r.id) + '" class="btn btn-outline btn-sm">Open</a></td></tr>'; }).join('') +
          '</tbody></table>'
        : '<div class="muted">No repair jobs yet.</div>';
    } else if (custTab === 'payments') {
      tabContent = pays.length
        ? '<table class="table"><thead><tr><th>Payment ID</th><th>Date</th><th>For</th><th>Method</th><th>Amount</th></tr></thead><tbody>' +
          pays.map(function (p) { return '<tr><td><strong>' + esc(p.id) + '</strong></td><td>' + esc(p.date) + '</td><td>' + esc(p.targetType + ' ' + p.targetId) + '</td><td>' + esc(p.method) + '</td><td class="num">' + global.MLCStore.formatINRCompact(p.amount) + '</td></tr>'; }).join('') +
          '</tbody></table>'
        : '<div class="muted">No payments recorded.</div>';
    } else {
      tabContent = '<form id="cust-notes-form" data-cid="' + esc(c.id) + '"><textarea class="textarea" name="notes">' + esc(c.notes || '') + '</textarea><button type="submit" class="btn btn-primary btn-sm" style="margin-top:10px;">Save Notes</button></form>';
    }

    return (
      '<div class="page-header"><div><h1 class="page-title">' + esc(c.name) + ' (' + esc(c.id) + ')</h1><p class="page-sub">Mobile: ' + esc(c.mobile) + '</p></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;"><a href="#/admin/customers" class="btn btn-outline btn-sm">← All Customers</a><a href="#/admin/pos/' + encodeURIComponent(c.id) + '" class="btn btn-primary btn-sm">+ New Bill</a><a href="#/admin/repair-new/' + encodeURIComponent(c.id) + '" class="btn btn-outline btn-sm">+ New Repair</a></div></div>' +
      '<div class="kpi-grid">' +
      '  <div class="card kpi-card"><div class="kpi-label">Total Purchases</div><div class="kpi-value num">' + global.MLCStore.formatINRCompact(totalBuy) + '</div></div>' +
      '  <div class="card kpi-card"><div class="kpi-label">Total Repairs</div><div class="kpi-value num">' + global.MLCStore.formatINRCompact(totalRep) + '</div></div>' +
      '  <div class="card kpi-card"><div class="kpi-label">Total Paid</div><div class="kpi-value num">' + global.MLCStore.formatINRCompact(totalPaid) + '</div></div>' +
      '  <div class="card kpi-card"><div class="kpi-label">Outstanding</div><div class="kpi-value num" style="color:' + (outBal > 0 ? 'var(--danger-text)' : 'var(--success-text)') + ';">' + global.MLCStore.formatINRCompact(outBal) + '</div></div>' +
      '</div>' +
      '<div class="card"><div class="card-header"><div class="tabs" style="border:none;margin:0;padding:0;">' +
      ['overview', 'purchases', 'invoices', 'repairs', 'payments', 'notes'].map(function (t) {
        return '<button type="button" class="tab-btn ' + (custTab === t ? 'active' : '') + '" data-cust-tab="' + t + '">' + t.charAt(0).toUpperCase() + t.slice(1) + '</button>';
      }).join('') +
      '</div></div><div class="card-body table-wrap">' + tabContent + '</div></div>'
    );
  }

  function renderPayments() {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var dueInvoices = st.invoices.filter(function (i) { return i.status !== 'Cancelled' && i.balance > 0; });
    var dueRepairs = st.repairs.filter(function (r) { return r.status !== 'Cancelled' && r.balance > 0; });
    var pageSize = 8;
    var maxP = Math.max(1, Math.ceil(st.payments.length / pageSize));
    if (payPage > maxP) payPage = maxP;
    var paySlice = st.payments.slice((payPage - 1) * pageSize, payPage * pageSize);

    return (
      '<div class="page-header"><div><h1 class="page-title">Payment Management</h1><p class="page-sub">Track collections &amp; clear pending invoice or repair balances</p></div>' +
      '<div class="page-header-actions"><button type="button" id="record-pay-btn" class="btn btn-primary">+ Record New Payment</button></div></div>' +
      '<div class="grid-2" style="margin-bottom:16px;">' +
      '  <div class="card"><div class="card-header"><strong>Pending Invoice Balances (' + dueInvoices.length + ')</strong></div><div class="card-body">' +
      (dueInvoices.length ? dueInvoices.map(function (i) {
        return '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border-color);"><div><strong>' + esc(i.id + ' · ' + i.customerName) + '</strong><div class="muted" style="font-size:12px;">Balance: ' + global.MLCStore.formatINRCompact(i.balance) + '</div></div><button type="button" class="btn btn-primary btn-sm" data-quick-pay="Invoice|' + esc(i.id) + '">Collect</button></div>';
      }).join('') : '<div class="muted">No pending invoice balances!</div>') +
      '  </div></div>' +
      '  <div class="card"><div class="card-header"><strong>Pending Repair Balances (' + dueRepairs.length + ')</strong></div><div class="card-body">' +
      (dueRepairs.length ? dueRepairs.map(function (r) {
        return '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border-color);"><div><strong>' + esc(r.id + ' · ' + r.customerName) + '</strong><div class="muted" style="font-size:12px;">Balance: ' + global.MLCStore.formatINRCompact(r.balance) + '</div></div><button type="button" class="btn btn-primary btn-sm" data-quick-pay="Repair|' + esc(r.id) + '">Collect</button></div>';
      }).join('') : '<div class="muted">No pending repair balances!</div>') +
      '  </div></div>' +
      '</div>' +
      '<div class="card table-wrap"><table class="table table-responsive-cards"><thead><tr><th>Pay ID</th><th>Date</th><th>Customer</th><th>Target</th><th>Method</th><th>Amount</th><th>Notes</th></tr></thead><tbody>' +
      paySlice.map(function (p) {
        var voidTag = p.status === 'Voided' ? ' <span class="badge badge-danger">Voided</span>' : '';
        return '<tr><td data-label="Pay ID"><strong>' + esc(p.id) + '</strong>' + voidTag + '</td><td data-label="Date">' + esc(p.date) + '</td><td data-label="Customer">' + esc(p.customerName) + '</td><td data-label="Target">' + esc(p.targetType + ' ' + p.targetId) + '</td><td data-label="Method">' + esc(p.method) + '</td><td data-label="Amount" class="num"><strong>' + global.MLCStore.formatINRCompact(p.amount) + '</strong></td><td data-label="Notes">' + esc(p.notes || p.reference || '-') + '</td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      global.MLCStore.renderPagination(st.payments.length, pageSize, payPage, 'data-pay-page')
    );
  }

  function renderExpenses() {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var list = st.expenses.filter(function (e) { return expCatFilter === 'all' || e.category === expCatFilter; });
    var totalExp = list.reduce(function (s, e) { return s + Number(e.amount); }, 0);
    var pageSize = 8;
    var maxP = Math.max(1, Math.ceil(list.length / pageSize));
    if (expPage > maxP) expPage = maxP;
    var expSlice = list.slice((expPage - 1) * pageSize, expPage * pageSize);

    return (
      '<div class="page-header"><div><h1 class="page-title">Expense Management</h1><p class="page-sub">Total Shown: <strong class="num">' + global.MLCStore.formatINR(totalExp) + '</strong></p></div>' +
      '<div class="page-header-actions" style="display:flex;gap:8px;"><button type="button" id="add-exp-cat-btn" class="btn btn-outline btn-sm">+ Expense Category</button><button type="button" id="add-exp-btn" class="btn btn-primary">+ Add Expense</button></div></div>' +
      '<div class="card exp-cat-wrap" style="padding:12px;margin-bottom:14px;"><select id="exp-cat-filter" class="select" style="max-width:260px;"><option value="all">All Categories</option>' +
      st.expenseCategories.map(function (ec) { return '<option value="' + esc(ec) + '" ' + (expCatFilter === ec ? 'selected' : '') + '>' + esc(ec) + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="card table-wrap"><table class="table table-responsive-cards"><thead><tr><th>ID</th><th>Date</th><th>Category</th><th>Description</th><th>Method</th><th>Amount</th><th></th></tr></thead><tbody>' +
      expSlice.map(function (e) {
        return '<tr><td data-label="ID"><strong>' + esc(e.id) + '</strong></td><td data-label="Date">' + esc(e.date) + '</td><td data-label="Category">' + esc(e.category) + '</td><td data-label="Description">' + esc(e.description) + '</td><td data-label="Method">' + esc(e.method) + '</td><td data-label="Amount" class="num"><strong>' + global.MLCStore.formatINRCompact(e.amount) + '</strong></td><td><button type="button" class="btn btn-ghost btn-sm" data-del-exp="' + esc(e.id) + '">Delete</button></td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      global.MLCStore.renderPagination(list.length, pageSize, expPage, 'data-exp-page')
    );
  }

  function renderReports() {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    function inRange(dateStr) {
      if (reportFrom && dateStr < reportFrom) return false;
      if (reportTo && dateStr > reportTo) return false;
      return true;
    }

    var invs = st.invoices.filter(function (i) { return i.status !== 'Cancelled' && inRange(i.date); });
    var reps = st.repairs.filter(function (r) { return r.status !== 'Cancelled' && inRange(r.dateReceived); });
    var exps = st.expenses.filter(function (e) { return inRange(e.date); });
    var pays = st.payments.filter(function (p) { return p.status !== 'Voided' && inRange(p.date); });
    var rets = (st.salesReturns || []).filter(function (sr) { return inRange(sr.date); });

    var salesRev = invs.reduce(function (s, i) { return s + Number(i.grandTotal); }, 0);
    var totalReturns = rets.reduce(function (s, sr) { return s + Number(sr.refundAmount || 0); }, 0);
    var netSalesRev = global.MLCStore.roundMoney(Math.max(0, salesRev - totalReturns));
    var cogs = invs.reduce(function (s, i) {
      return s + i.items.reduce(function (isum, it) { return isum + Number(it.supplierPrice || 0) * Number(it.qty); }, 0);
    }, 0);
    var repairRev = reps.reduce(function (s, r) { return s + Number(r.totalCost); }, 0);
    var totalCollected = pays.reduce(function (s, p) { return s + Number(p.amount); }, 0);
    var totalExp = exps.reduce(function (s, e) { return s + Number(e.amount); }, 0);
    var estGrossProfit = global.MLCStore.roundMoney(salesRev - cogs);

    var pageSize = 8;
    var bodyHtml = '';
    var pagerHtml = '';
    var invalidRange = !!(reportFrom && reportTo && reportFrom > reportTo);
    if (invalidRange) {
      bodyHtml = '<div class="muted" style="text-align:center;padding:24px;">Invalid date range: "From Date" cannot be after "To Date".</div>';
    } else if (reportTab === 'sales') {
      var maxSP = Math.max(1, Math.ceil(invs.length / pageSize));
      if (reportPage > maxSP) reportPage = maxSP;
      var sSlice = invs.slice((reportPage - 1) * pageSize, reportPage * pageSize);
      bodyHtml = '<table class="table table-responsive-cards"><thead><tr><th>Invoice</th><th>Date</th><th>Customer</th><th>Total</th><th>Est. Gross Profit</th></tr></thead><tbody>' +
        sSlice.map(function (i) {
          var icost = i.items.reduce(function (s, it) { return s + Number(it.supplierPrice || 0) * Number(it.qty); }, 0);
          return '<tr><td data-label="Invoice"><strong>' + esc(i.id) + '</strong></td><td data-label="Date">' + esc(i.date) + '</td><td data-label="Customer">' + esc(i.customerName) + '</td><td data-label="Total" class="num">' + global.MLCStore.formatINRCompact(i.grandTotal) + '</td><td data-label="Est. Profit" class="num">' + global.MLCStore.formatINRCompact(i.grandTotal - icost) + '</td></tr>';
        }).join('') + '</tbody></table>';
      pagerHtml = global.MLCStore.renderPagination(invs.length, pageSize, reportPage, 'data-report-page');
    } else if (reportTab === 'inventory') {
      var maxIP = Math.max(1, Math.ceil(st.products.length / pageSize));
      if (reportPage > maxIP) reportPage = maxIP;
      var iSlice = st.products.slice((reportPage - 1) * pageSize, reportPage * pageSize);
      bodyHtml = '<table class="table table-responsive-cards"><thead><tr><th>SKU</th><th>Product</th><th>Stock</th><th>Supplier Cost</th><th>Stock Value (Cost)</th></tr></thead><tbody>' +
        iSlice.map(function (p) {
          return '<tr><td data-label="SKU">' + esc(p.code) + '</td><td data-label="Product">' + esc(p.name) + '</td><td data-label="Stock" class="num">' + p.stock + '</td><td data-label="Supplier Cost" class="num">' + global.MLCStore.formatINRCompact(p.supplierPrice) + '</td><td data-label="Stock Value" class="num">' + global.MLCStore.formatINRCompact(p.stock * p.supplierPrice) + '</td></tr>';
        }).join('') + '</tbody></table>';
      pagerHtml = global.MLCStore.renderPagination(st.products.length, pageSize, reportPage, 'data-report-page');
    } else if (reportTab === 'repairs') {
      var maxRP = Math.max(1, Math.ceil(reps.length / pageSize));
      if (reportPage > maxRP) reportPage = maxRP;
      var rSlice = reps.slice((reportPage - 1) * pageSize, reportPage * pageSize);
      bodyHtml = '<table class="table table-responsive-cards"><thead><tr><th>Job ID</th><th>Date</th><th>Product</th><th>Status</th><th>Total</th><th>Paid</th></tr></thead><tbody>' +
        rSlice.map(function (r) {
          return '<tr><td data-label="Job ID">' + esc(r.id) + '</td><td data-label="Date">' + esc(r.dateReceived) + '</td><td data-label="Product">' + esc(r.productType + ' ' + r.brand) + '</td><td data-label="Status">' + esc(r.status) + '</td><td data-label="Total" class="num">' + global.MLCStore.formatINRCompact(r.totalCost) + '</td><td data-label="Paid" class="num">' + global.MLCStore.formatINRCompact(r.paidAmount) + '</td></tr>';
        }).join('') + '</tbody></table>';
      pagerHtml = global.MLCStore.renderPagination(reps.length, pageSize, reportPage, 'data-report-page');
    } else {
      bodyHtml =
        '<div class="grid-2">' +
        '  <div class="card" style="padding:16px;"><h3 style="margin:0 0 10px;">Financial Breakdown (Honest Metrics)</h3>' +
        '    <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border-color);"><span>Gross Sales Revenue</span><strong class="num">' + global.MLCStore.formatINR(salesRev) + '</strong></div>' +
        '    <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border-color);"><span>Sales Returns / Refunds</span><strong class="num" style="color:var(--warning-text);">-' + global.MLCStore.formatINR(totalReturns) + '</strong></div>' +
        '    <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border-color);"><span>Net Sales Revenue</span><strong class="num">' + global.MLCStore.formatINR(netSalesRev) + '</strong></div>' +
        '    <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border-color);"><span>Estimated Gross Profit on Sales</span><strong class="num">' + global.MLCStore.formatINR(estGrossProfit) + '</strong></div>' +
        '    <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border-color);"><span>Repair Billed Revenue</span><strong class="num">' + global.MLCStore.formatINR(repairRev) + '</strong></div>' +
        '    <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border-color);"><span>Cash / UPI Collected</span><strong class="num">' + global.MLCStore.formatINR(totalCollected) + '</strong></div>' +
        '    <div style="display:flex;justify-content:space-between;padding:6px 0;"><span>Recorded Shop Expenses</span><strong class="num" style="color:var(--danger-text);">' + global.MLCStore.formatINR(totalExp) + '</strong></div>' +
        '  </div>' +
        '  <div class="card" style="padding:16px;"><h3 style="margin:0 0 10px;">Visual Comparison</h3>' +
        '    <div class="bar-chart">' +
        [{ l: 'Sales', v: salesRev }, { l: 'Gross Profit', v: estGrossProfit }, { l: 'Repairs', v: repairRev }, { l: 'Collected', v: totalCollected }, { l: 'Expenses', v: totalExp }].map(function (b) {
          var maxV = Math.max(salesRev, totalCollected, totalExp, 1000);
          var h = Math.max(6, Math.round((b.v / maxV) * 125));
          return '<div class="bar-col"><div class="bar-fill" style="height:' + h + 'px;"></div><span class="bar-label">' + b.l + '</span></div>';
        }).join('') +
        '    </div>' +
        '  </div>' +
        '</div>';
    }

    return (
      '<div class="page-header no-print"><div><h1 class="page-title">Reports &amp; Business Analytics</h1><p class="page-sub">Revenue, Gross Profit, Collections &amp; Expenses reported separately</p></div>' +
      '<div class="page-header-actions" style="display:flex;gap:8px;"><button type="button" id="export-csv-btn" class="btn btn-outline btn-sm">Export CSV</button><button type="button" onclick="window.print()" class="btn btn-primary btn-sm">Print Report</button></div></div>' +
      '<div class="card report-filter-bar no-print">' +
      '  <div class="form-group"><label class="form-label">From Date</label><input id="rep-from" class="input" type="date" value="' + esc(reportFrom) + '"/></div>' +
      '  <div class="form-group"><label class="form-label">To Date</label><input id="rep-to" class="input" type="date" value="' + esc(reportTo) + '"/></div>' +
      '  <button type="button" id="rep-clear-date" class="btn btn-outline btn-sm">All Dates</button>' +
      '</div>' +
      '<div class="tabs-bar-wrap no-print">' +
      '  <button type="button" class="tabs-scroll-btn" data-tabs-scroll="-1" aria-label="Previous reports">‹</button>' +
      '  <div class="tabs">' +
      [{ id: 'sales', label: 'Sales Report' }, { id: 'inventory', label: 'Inventory Valuation' }, { id: 'repairs', label: 'Repair Report' }, { id: 'financial', label: 'Financial Summary' }].map(function (t) {
        return '<button type="button" class="tab-btn ' + (reportTab === t.id ? 'active' : '') + '" data-rep-tab="' + t.id + '">' + t.label + '</button>';
      }).join('') +
      '  </div>' +
      '  <button type="button" class="tabs-scroll-btn" data-tabs-scroll="1" aria-label="More reports">›</button>' +
      '</div>' +
      '<div class="card card-body table-wrap">' + bodyHtml + '</div>' +
      pagerHtml
    );
  }

  function bindEvents(section, rerender) {
    if (section === 'customers') {
      function bindCustRowActions() {
        document.querySelectorAll('[data-edit-cust]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var cid = btn.getAttribute('data-edit-cust');
            var c = global.MLCStore.getState().customers.find(function (x) { return x.id === cid; });
            if (!c) return;
            var esc = global.MLCStore.escapeHtml;
            global.MLCApp.openModal('Edit Customer — ' + c.id,
              '<form id="edit-cust-form"><div class="form-grid"><div class="form-group"><label class="form-label">Customer Name *</label><input class="input" name="name" required value="' + esc(c.name) + '"/></div><div class="form-group"><label class="form-label">Mobile (10 digits) *</label><input class="input" type="tel" inputmode="numeric" maxlength="10" name="mobile" required value="' + esc(c.mobile) + '"/></div><div class="form-group"><label class="form-label">WhatsApp Number</label><input class="input" type="tel" inputmode="numeric" maxlength="10" name="whatsapp" value="' + esc(c.whatsapp || '') + '"/></div><div class="form-group"><label class="form-label">City</label><input class="input" name="city" value="' + esc(c.city || '') + '"/></div><div class="form-group full"><label class="form-label">Address</label><input class="input" name="address" value="' + esc(c.address || '') + '"/></div></div><div style="margin-top:12px;"><button type="submit" class="btn btn-primary">Save Customer</button></div></form>'
            );
            document.getElementById('edit-cust-form').addEventListener('submit', function (e) {
              e.preventDefault();
              var st = global.MLCStore.getState();
              var fd = new FormData(e.target);
              var name = global.MLCStore.cleanText(fd.get('name'));
              var mob = global.MLCStore.cleanDigits(fd.get('mobile'), 10);
              var waRaw = global.MLCStore.cleanDigits(fd.get('whatsapp'), 10);
              if (!name || mob.length !== 10 || (waRaw && waRaw.length !== 10)) {
                global.MLCApp.toast('Enter Customer Name and valid 10-digit Mobile/WhatsApp number.', 'danger');
                return;
              }
              if (st.customers.some(function (x) { return x.id !== cid && x.mobile === mob; })) {
                global.MLCApp.toast('Another customer already uses mobile ' + mob + '.', 'danger');
                return;
              }
              c.name = name;
              c.mobile = mob;
              c.whatsapp = waRaw || mob;
              c.city = global.MLCStore.cleanText(fd.get('city'));
              c.address = global.MLCStore.cleanText(fd.get('address'));
              global.MLCStore.saveState();
              global.MLCApp.closeModal();
              global.MLCApp.toast('Customer updated.', 'success');
              refreshCustomersTable();
            });
          });
        });
        document.querySelectorAll('[data-toggle-cust]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var cid = btn.getAttribute('data-toggle-cust');
            var c = global.MLCStore.getState().customers.find(function (x) { return x.id === cid; });
            if (c) {
              c.active = !c.active;
              global.MLCStore.saveState();
              global.MLCApp.toast('Customer ' + (c.active ? 'activated' : 'deactivated') + '.', 'info');
              refreshCustomersTable();
            }
          });
        });
        document.querySelectorAll('[data-cust-page]').forEach(function (btn) {
          btn.addEventListener('click', function () { custPage = Number(btn.getAttribute('data-cust-page')) || 1; refreshCustomersTable(); });
        });
      }
      function refreshCustomersTable() {
        var tbody = document.getElementById('cust-search-tbody');
        var pag = document.getElementById('cust-search-pag');
        if (!tbody || !pag) { rerender(); return; }
        var list = getFilteredCustomers();
        var pageSize = 8;
        var maxP = Math.max(1, Math.ceil(list.length / pageSize));
        if (custPage > maxP) custPage = maxP;
        var slice = list.slice((custPage - 1) * pageSize, custPage * pageSize);
        tbody.innerHTML = renderCustomerRowsHtml(slice);
        pag.innerHTML = global.MLCStore.renderPagination(list.length, pageSize, custPage, 'data-cust-page');
        bindCustRowActions();
      }
      var cs = document.getElementById('cust-search-inp');
      if (cs) cs.addEventListener('input', function () { custSearch = cs.value; custPage = 1; refreshCustomersTable(); });
      bindCustRowActions();

      var addBtn = document.getElementById('add-cust-btn');
      if (addBtn) {
        addBtn.addEventListener('click', function () {
          global.MLCApp.openModal('Register Customer',
            '<form id="new-cust-form"><div class="form-grid"><div class="form-group"><label class="form-label">Customer Name *</label><input class="input" name="name" required/></div><div class="form-group"><label class="form-label">Mobile Number (10 digits) *</label><input class="input" type="tel" inputmode="numeric" maxlength="10" name="mobile" required/></div><div class="form-group"><label class="form-label">WhatsApp Number</label><input class="input" type="tel" inputmode="numeric" maxlength="10" name="whatsapp"/></div><div class="form-group"><label class="form-label">City</label><input class="input" name="city"/></div><div class="form-group full"><label class="form-label">Address</label><input class="input" name="address"/></div></div><div style="margin-top:12px;"><button type="submit" class="btn btn-primary">Save Customer</button></div></form>'
          );
          document.getElementById('new-cust-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var st = global.MLCStore.getState();
            var fd = new FormData(e.target);
            var cname = global.MLCStore.cleanText(fd.get('name'));
            var mob = global.MLCStore.cleanDigits(fd.get('mobile'), 10);
            var waRaw = global.MLCStore.cleanDigits(fd.get('whatsapp'), 10);
            if (!cname || mob.length !== 10 || (waRaw && waRaw.length !== 10)) {
              global.MLCApp.toast('Enter Customer Name and valid 10-digit Mobile/WhatsApp number.', 'danger');
              return;
            }
            if (st.customers.some(function (c) { return c.mobile === mob; })) {
              global.MLCApp.toast('A customer with mobile ' + mob + ' is already registered!', 'danger');
              return;
            }
            var nc = {
              id: global.MLCStore.nextId('customer', st.settings.customerPrefix),
              name: cname,
              mobile: mob, whatsapp: waRaw || mob,
              email: '', address: global.MLCStore.cleanText(fd.get('address')), city: global.MLCStore.cleanText(fd.get('city')), state: '', pin: '',
              createdAt: global.MLCStore.todayISO(), active: true, notes: ''
            };
            st.customers.unshift(nc);
            global.MLCStore.saveState();
            global.MLCApp.closeModal();
            global.MLCApp.toast('Customer ' + nc.id + ' registered!', 'success');
            refreshCustomersTable();
          });
        });
      }
    }

    if (section === 'customer-profile') {
      document.querySelectorAll('[data-cust-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () { custTab = btn.getAttribute('data-cust-tab'); rerender(); });
      });
      var nf = document.getElementById('cust-notes-form');
      if (nf) {
        nf.addEventListener('submit', function (e) {
          e.preventDefault();
          var c = global.MLCStore.getState().customers.find(function (x) { return x.id === nf.getAttribute('data-cid'); });
          if (c) {
            c.notes = new FormData(nf).get('notes');
            global.MLCStore.saveState();
            global.MLCApp.toast('Customer notes saved.', 'success');
          }
        });
      }
    }

    if (section === 'payments') {
      function openPayModal(preType, preId) {
        var st = global.MLCStore.getState();
        var targets = []
          .concat(st.invoices.filter(function (i) { return i.status !== 'Cancelled' && i.balance > 0; }).map(function (i) { return { type: 'Invoice', id: i.id, label: i.id + ' — ' + i.customerName + ' (Due: ' + global.MLCStore.formatINRCompact(i.balance) + ')', bal: i.balance }; }))
          .concat(st.repairs.filter(function (r) { return r.status !== 'Cancelled' && r.balance > 0; }).map(function (r) { return { type: 'Repair', id: r.id, label: r.id + ' — ' + r.customerName + ' (Due: ' + global.MLCStore.formatINRCompact(r.balance) + ')', bal: r.balance }; }));
        if (!targets.length) { global.MLCApp.toast('No outstanding balances found!', 'info'); return; }
        global.MLCApp.openModal('Record Payment',
          '<form id="pay-modal-form"><div class="form-grid"><div class="form-group full"><label class="form-label">Select Invoice / Repair Job</label><select id="pay-target-sel" class="select" name="target">' +
          targets.map(function (t) {
            var val = t.type + '|' + t.id;
            var sel = preType === t.type && preId === t.id ? 'selected' : '';
            return '<option value="' + val + '" data-bal="' + t.bal + '" ' + sel + '>' + global.MLCStore.escapeHtml(t.label) + '</option>';
          }).join('') +
          '</select></div><div class="form-group"><label class="form-label">Amount (₹)</label><input id="pay-amt-inp" class="input" type="number" step="0.01" min="1" name="amount" required value="' + targets[0].bal + '"/></div><div class="form-group"><label class="form-label">Method</label><select class="select" name="method"><option>Cash</option><option>UPI</option><option>Bank Transfer</option><option>Cheque</option><option>Other</option></select></div><div class="form-group full"><label class="form-label">Transaction Ref / Notes</label><input class="input" name="notes"/></div></div><div style="margin-top:12px;"><button type="submit" class="btn btn-primary">Save Payment</button></div></form>'
        );
        var sel = document.getElementById('pay-target-sel');
        var amtInp = document.getElementById('pay-amt-inp');
        if (sel && amtInp) {
          amtInp.value = sel.options[sel.selectedIndex].getAttribute('data-bal');
          sel.addEventListener('change', function () { amtInp.value = sel.options[sel.selectedIndex].getAttribute('data-bal'); });
        }
        document.getElementById('pay-modal-form').addEventListener('submit', function (e) {
          e.preventDefault();
          var fd = new FormData(e.target);
          var parts = String(fd.get('target')).split('|');
          var amt = global.MLCStore.roundMoney(fd.get('amount'));
          var targetObj = parts[0] === 'Invoice'
            ? st.invoices.find(function (i) { return i.id === parts[1]; })
            : st.repairs.find(function (r) { return r.id === parts[1]; });
          if (!targetObj || amt <= 0) return;
          if (amt > targetObj.balance) amt = targetObj.balance;
          targetObj.paidAmount = global.MLCStore.roundMoney(targetObj.paidAmount + amt);
          targetObj.balance = global.MLCStore.roundMoney(Math.max(0, targetObj.balance - amt));
          if (parts[0] === 'Invoice') {
            targetObj.paymentStatus = targetObj.balance <= 0 ? 'Paid' : 'Partially Paid';
          }
          st.payments.unshift({
            id: global.MLCStore.nextId('payment', 'PAY-'),
            date: global.MLCStore.todayISO(), customerId: targetObj.customerId, customerName: targetObj.customerName,
            targetType: parts[0], targetId: parts[1], amount: amt, method: fd.get('method'), reference: '', notes: fd.get('notes') || ''
          });
          global.MLCStore.saveState();
          global.MLCApp.closeModal();
          global.MLCApp.toast('Payment recorded!', 'success');
          rerender();
        });
      }
      var rpBtn = document.getElementById('record-pay-btn');
      if (rpBtn) rpBtn.addEventListener('click', function () { openPayModal(); });
      document.querySelectorAll('[data-pay-page]').forEach(function (btn) {
        btn.addEventListener('click', function () { payPage = Number(btn.getAttribute('data-pay-page')) || 1; rerender(); });
      });
      document.querySelectorAll('[data-quick-pay]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var p = btn.getAttribute('data-quick-pay').split('|');
          openPayModal(p[0], p[1]);
        });
      });
    }

    if (section === 'expenses') {
      var ef = document.getElementById('exp-cat-filter');
      if (ef) ef.addEventListener('change', function () { expCatFilter = ef.value; expPage = 1; rerender(); });
      document.querySelectorAll('[data-exp-page]').forEach(function (btn) {
        btn.addEventListener('click', function () { expPage = Number(btn.getAttribute('data-exp-page')) || 1; rerender(); });
      });
      var addExpBtn = document.getElementById('add-exp-btn');
      if (addExpBtn) {
        addExpBtn.addEventListener('click', function () {
          var cats = global.MLCStore.getState().expenseCategories;
          global.MLCApp.openModal('Add Shop Expense',
            '<form id="exp-form"><div class="form-grid"><div class="form-group"><label class="form-label">Category</label><select class="select" name="category">' +
            cats.map(function (c) { return '<option>' + global.MLCStore.escapeHtml(c) + '</option>'; }).join('') +
            '</select></div><div class="form-group"><label class="form-label">Amount (₹) *</label><input class="input" type="number" min="1" step="0.01" name="amount" required/></div><div class="form-group"><label class="form-label">Method</label><select class="select" name="method"><option>Cash</option><option>UPI</option><option>Bank Transfer</option></select></div><div class="form-group"><label class="form-label">Date</label><input class="input" type="date" name="date" value="' + global.MLCStore.todayISO() + '"/></div><div class="form-group full"><label class="form-label">Description *</label><input class="input" name="description" required/></div></div><div style="margin-top:12px;"><button type="submit" class="btn btn-primary">Save Expense</button></div></form>'
          );
          document.getElementById('exp-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var st = global.MLCStore.getState();
            var fd = new FormData(e.target);
            var desc = global.MLCStore.cleanText(fd.get('description'));
            var amt = global.MLCStore.safeNonNegMoney(fd.get('amount'));
            if (!desc || amt <= 0) {
              global.MLCApp.toast('Enter expense description and amount > ₹0.', 'danger');
              return;
            }
            st.expenses.unshift({
              id: global.MLCStore.nextId('expense', 'EXP-'),
              date: fd.get('date'), category: fd.get('category'), description: desc,
              amount: amt, method: fd.get('method'), reference: '', notes: ''
            });
            global.MLCStore.saveState();
            global.MLCApp.closeModal();
            global.MLCApp.toast('Expense added.', 'success');
            rerender();
          });
        });
      }
      var addCatBtn = document.getElementById('add-exp-cat-btn');
      if (addCatBtn) {
        addCatBtn.addEventListener('click', function () {
          global.MLCApp.openModal('New Expense Category',
            '<form id="exp-cat-form"><div class="form-group"><label class="form-label">Category Name *</label><input class="input" name="name" required/></div><div style="margin-top:12px;"><button type="submit" class="btn btn-primary">Add Category</button></div></form>'
          );
          document.getElementById('exp-cat-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var name = String(new FormData(e.target).get('name')).trim();
            var st = global.MLCStore.getState();
            if (name && st.expenseCategories.indexOf(name) === -1) st.expenseCategories.push(name);
            global.MLCStore.saveState();
            global.MLCApp.closeModal();
            rerender();
          });
        });
      }
      document.querySelectorAll('[data-del-exp]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-del-exp');
          var st = global.MLCStore.getState();
          st.expenses = st.expenses.filter(function (e) { return e.id !== id; });
          global.MLCStore.saveState();
          rerender();
        });
      });
    }

    if (section === 'reports') {
      document.querySelectorAll('[data-rep-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () { reportTab = btn.getAttribute('data-rep-tab'); reportPage = 1; rerender(); });
      });
      document.querySelectorAll('[data-report-page]').forEach(function (btn) {
        btn.addEventListener('click', function () { reportPage = Number(btn.getAttribute('data-report-page')) || 1; rerender(); });
      });
      var rf = document.getElementById('rep-from');
      var rt = document.getElementById('rep-to');
      var rc = document.getElementById('rep-clear-date');
      if (rf) rf.addEventListener('change', function () { reportFrom = rf.value; reportPage = 1; rerender(); });
      if (rt) rt.addEventListener('change', function () { reportTo = rt.value; reportPage = 1; rerender(); });
      if (rc) rc.addEventListener('click', function () { reportFrom = ''; reportTo = ''; reportPage = 1; rerender(); });
      var expCsv = document.getElementById('export-csv-btn');
      if (expCsv) {
        expCsv.addEventListener('click', function () {
          function csvCell(val) {
            var s = String(val == null ? '' : val).replace(/"/g, '""');
            if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
            return '"' + s + '"';
          }
          function inRange(dateStr) {
            if (reportFrom && dateStr < reportFrom) return false;
            if (reportTo && dateStr > reportTo) return false;
            return true;
          }
          var st = global.MLCStore.getState();
          var invs = st.invoices.filter(function (i) { return i.status !== 'Cancelled' && inRange(i.date); });
          var reps = st.repairs.filter(function (r) { return r.status !== 'Cancelled' && inRange(r.dateReceived); });
          var rows = [];
          if (reportTab === 'sales') {
            rows.push(['Invoice', 'Date', 'Customer', 'Total', 'Paid', 'Balance', 'Status'].join(','));
            invs.forEach(function (i) {
              rows.push([csvCell(i.id), csvCell(i.date), csvCell(i.customerName), i.grandTotal, i.paidAmount, i.balance, csvCell(i.paymentStatus)].join(','));
            });
          } else if (reportTab === 'inventory') {
            rows.push(['SKU', 'Product', 'Stock', 'Supplier Cost', 'Stock Value'].join(','));
            st.products.forEach(function (p) {
              rows.push([csvCell(p.code), csvCell(p.name), p.stock, p.supplierPrice, global.MLCStore.roundMoney(p.stock * p.supplierPrice)].join(','));
            });
          } else if (reportTab === 'repairs') {
            rows.push(['Job ID', 'Date', 'Customer', 'Product', 'Status', 'Total', 'Paid', 'Balance'].join(','));
            reps.forEach(function (r) {
              rows.push([csvCell(r.id), csvCell(r.dateReceived), csvCell(r.customerName), csvCell(r.productType + ' ' + r.brand), csvCell(r.status), r.totalCost, r.paidAmount, r.balance].join(','));
            });
          } else {
            var salesRev = invs.reduce(function (s, i) { return s + Number(i.grandTotal); }, 0);
            var returnsVal = (st.salesReturns || []).filter(function (sr) { return inRange(sr.date); }).reduce(function (s, sr) { return s + Number(sr.refundAmount || 0); }, 0);
            var repRev = reps.reduce(function (s, r) { return s + Number(r.totalCost); }, 0);
            var coll = st.payments.filter(function (p) { return p.status !== 'Voided' && inRange(p.date); }).reduce(function (s, p) { return s + Number(p.amount); }, 0);
            var exp = st.expenses.filter(function (e) { return inRange(e.date); }).reduce(function (s, e) { return s + Number(e.amount); }, 0);
            rows.push(['Metric', 'Amount (INR)'].join(','));
            rows.push(['Gross Sales Revenue', salesRev].join(','));
            rows.push(['Sales Returns', returnsVal].join(','));
            rows.push(['Net Sales Revenue', global.MLCStore.roundMoney(Math.max(0, salesRev - returnsVal))].join(','));
            rows.push(['Repair Revenue', repRev].join(','));
            rows.push(['Collected Payments', coll].join(','));
            rows.push(['Recorded Expenses', exp].join(','));
          }
          var blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'mahalaxmi-' + reportTab + '-report.csv';
          a.click();
          global.MLCApp.toast('CSV report downloaded (' + reportTab + ').', 'success');
        });
      }
    }
  }

  global.MLCAdminFinance = {
    renderCustomers: renderCustomers,
    renderCustomerProfile: renderCustomerProfile,
    renderPayments: renderPayments,
    renderExpenses: renderExpenses,
    renderReports: renderReports,
    bindEvents: bindEvents
  };
})(window);
