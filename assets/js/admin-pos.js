(function (global) {
  'use strict';

  var posState = {
    search: '',
    categoryId: 'all',
    customerId: 'walkin',
    walkinName: 'Walk-in Customer',
    walkinMobile: '',
    cart: [],
    billDiscount: 0,
    extraCharges: 0,
    labourCharges: 0,
    paymentMethod: 'Cash',
    paymentMode: 'Full',
    paidAmount: 0,
    notes: '',
    mobileShowCart: false
  };
  var salesTab = 'sales';
  var salesPage = 1;
  var returnsPage = 1;

  function calcPosTotals() {
    var subtotal = posState.cart.reduce(function (s, item) {
      var price = Math.max(0, Number(item.unitPrice) || 0);
      var disc = Math.min(price, Math.max(0, Number(item.discount) || 0));
      var line = (price - disc) * Math.max(1, Number(item.qty) || 1);
      return s + Math.max(0, line);
    }, 0);
    subtotal = global.MLCStore.roundMoney(subtotal);
    var grandTotal = global.MLCStore.roundMoney(
      Math.max(0, subtotal - Math.max(0, Number(posState.billDiscount) || 0) + Math.max(0, Number(posState.extraCharges) || 0) + Math.max(0, Number(posState.labourCharges) || 0))
    );
    var paid = posState.paymentMode === 'Full' ? grandTotal : (posState.paymentMode === 'Pending' ? 0 : global.MLCStore.safeNonNegMoney(posState.paidAmount));
    if (paid > grandTotal) paid = grandTotal;
    var balance = global.MLCStore.roundMoney(Math.max(0, grandTotal - paid));
    return { subtotal: subtotal, grandTotal: grandTotal, paid: paid, balance: balance };
  }

  function renderPosGridCardsHtml(filteredProds, allowNeg) {
    var esc = global.MLCStore.escapeHtml;
    if (!filteredProds.length) {
      return '<div class="card" style="grid-column:1/-1;padding:24px;text-align:center;" class="muted">No matching active products found.</div>';
    }
    return filteredProds.map(function (p) {
      var out = p.stock <= 0 && !allowNeg;
      return (
        '<button type="button" class="card card-hover pos-item-card" data-pos-add="' + esc(p.id) + '" ' + (out ? 'disabled style="opacity:0.55;cursor:not-allowed;"' : '') + '>' +
        '  <div style="display:flex;justify-content:space-between;align-items:center;width:100%;">' +
        '    <span class="muted" style="font-size:11px;">' + esc(p.code) + '</span>' +
        '    <span class="badge ' + (p.stock <= 0 ? 'badge-danger' : (p.stock <= p.minStock ? 'badge-warning' : 'badge-success')) + '" style="font-size:10.5px;">' + p.stock + '</span>' +
        '  </div>' +
        '  <div style="font-weight:700;font-size:13.5px;text-align:left;">' + esc(p.name) + '</div>' +
        '  <div style="display:flex;justify-content:space-between;align-items:center;width:100%;margin-top:auto;">' +
        '    <strong class="num" style="color:var(--blue-600);">' + global.MLCStore.formatINRCompact(p.sellingPrice) + '</strong>' +
        '    <span class="badge badge-info">+ Add</span>' +
        '  </div>' +
        '</button>'
      );
    }).join('');
  }

  function getFilteredPosProducts() {
    var st = global.MLCStore.getState();
    var q = posState.search.trim().toLowerCase();
    return st.products.filter(function (p) {
      if (!p.active) return false;
      if (q && p.name.toLowerCase().indexOf(q) === -1 && p.code.toLowerCase().indexOf(q) === -1 && (p.barcode || '').toLowerCase().indexOf(q) === -1) return false;
      if (posState.categoryId !== 'all' && p.categoryId !== posState.categoryId) return false;
      return true;
    });
  }

  function renderPOS(preselectCustId) {
    if (preselectCustId) posState.customerId = preselectCustId;
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var totals = calcPosTotals();
    var filteredProds = getFilteredPosProducts();

    return (
      '<div class="page-header">' +
      '  <div><h1 class="page-title">POS Billing</h1><p class="page-sub">Fast mobile &amp; counter billing with admin-only negotiation price guide</p></div>' +
      '  <div class="page-header-actions" style="display:flex;gap:8px;"><a href="#/admin/sales" class="btn btn-outline btn-sm">Sales History</a><button type="button" id="pos-clear-btn" class="btn btn-ghost btn-sm">Clear Cart</button></div>' +
      '</div>' +
      '<div class="pos-layout ' + (!posState.mobileShowCart && posState.cart.length ? 'has-mobile-cart' : '') + '">' +
      '  <div class="' + (posState.mobileShowCart ? 'header-desktop-only' : '') + '">' +
      '    <div class="card" style="padding:12px;margin-bottom:12px;">' +
      '      <input id="pos-search" class="input" placeholder="Search product name, SKU, or scan barcode..." value="' + esc(posState.search) + '" style="margin-bottom:10px;"/>' +
      '      <div class="tabs-bar-wrap">' +
      '        <button type="button" class="tabs-scroll-btn" data-tabs-scroll="-1" aria-label="Previous categories" style="margin-bottom:0;">‹</button>' +
      '        <div class="pos-cat-strip" style="flex:1;min-width:0;">' +
      '          <button type="button" class="tab-btn ' + (posState.categoryId === 'all' ? 'active' : '') + '" data-pos-cat="all">All</button>' +
      st.categories.filter(function (c) { return c.active; }).map(function (c) {
        return '<button type="button" class="tab-btn ' + (posState.categoryId === c.id ? 'active' : '') + '" data-pos-cat="' + esc(c.id) + '">' + esc(c.name) + '</button>';
      }).join('') +
      '        </div>' +
      '        <button type="button" class="tabs-scroll-btn" data-tabs-scroll="1" aria-label="More categories" style="margin-bottom:0;">›</button>' +
      '      </div>' +
      '    </div>' +
      '    <div id="pos-product-grid" class="pos-product-grid">' +
      renderPosGridCardsHtml(filteredProds, st.settings.allowNegativeStock) +
      '    </div>' +
      '  </div>' +
      '  <div class="card pos-cart-panel ' + (posState.mobileShowCart ? '' : 'mobile-hidden') + '">' +
      '    <div class="card-header">' +
      '      <strong>Current Bill (' + posState.cart.length + ' items)</strong>' +
      '      <button type="button" id="pos-back-grid-btn" class="btn btn-outline btn-sm mobile-menu-btn">← Add More Items</button>' +
      '    </div>' +
      '    <div class="card-body">' +
      '      <div class="form-group" style="margin-bottom:10px;">' +
      '        <div style="display:flex;justify-content:space-between;align-items:center;">' +
      '          <label class="form-label">Customer</label>' +
      '          <button type="button" id="pos-new-cust-btn" class="btn btn-ghost btn-sm" style="padding:2px 6px;">+ New Customer</button>' +
      '        </div>' +
      '        <select id="pos-cust-select" class="select">' +
      '          <option value="walkin" ' + (posState.customerId === 'walkin' ? 'selected' : '') + '>Walk-in Customer (No Registration Needed)</option>' +
      st.customers.filter(function (c) { return c.active; }).map(function (c) {
        return '<option value="' + esc(c.id) + '" ' + (posState.customerId === c.id ? 'selected' : '') + '>' + esc(c.name + ' (' + c.mobile + ')') + '</option>';
      }).join('') +
      '        </select>' +
      '      </div>' +
      (posState.customerId === 'walkin'
        ? '<div class="form-grid" style="margin-bottom:10px;"><input id="pos-walkin-name" class="input" placeholder="Walk-in Name" value="' + esc(posState.walkinName) + '"/><input id="pos-walkin-mobile" class="input" type="tel" inputmode="numeric" maxlength="10" placeholder="10-digit Mobile (Optional)" value="' + esc(posState.walkinMobile) + '"/></div>'
        : '') +
      '      <div style="display:flex;flex-direction:column;gap:8px;max-height:310px;overflow-y:auto;margin-bottom:12px;">' +
      (posState.cart.length
        ? posState.cart.map(function (item, idx) {
            var prod = st.products.find(function (p) { return p.id === item.productId; }) || {};
            var belowMin = Number(item.unitPrice) < Number(prod.minSellingPrice || 0);
            return (
              '<div class="card" style="padding:9px;">' +
              '  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">' +
              '    <div><strong style="font-size:13px;">' + esc(item.name) + '</strong><div class="muted" style="font-size:11px;">' + esc(item.code) + '</div></div>' +
              '    <button type="button" class="btn btn-ghost btn-sm" data-cart-rm="' + idx + '" style="padding:2px 6px;">✕</button>' +
              '  </div>' +
              '  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:6px;">' +
              '    <div><label class="muted" style="font-size:10.5px;">Qty</label><input class="input" type="number" min="1" data-cart-qty="' + idx + '" value="' + item.qty + '" style="min-height:34px;padding:4px 8px;"/></div>' +
              '    <div><label class="muted" style="font-size:10.5px;">Rate (₹)</label><input class="input" type="number" step="0.01" data-cart-price="' + idx + '" value="' + item.unitPrice + '" style="min-height:34px;padding:4px 8px;"/></div>' +
              '    <div><label class="muted" style="font-size:10.5px;">Disc/Unit</label><input class="input" type="number" step="0.01" min="0" data-cart-disc="' + idx + '" value="' + item.discount + '" style="min-height:34px;padding:4px 8px;"/></div>' +
              '  </div>' +
              '  <div class="neg-helper ' + (belowMin ? 'below-min' : '') + '">' +
              '    Admin Ref → Supplier: <strong>' + global.MLCStore.formatINRCompact(prod.supplierPrice) + '</strong> | Min Sell: <strong>' + global.MLCStore.formatINRCompact(prod.minSellingPrice) + '</strong> | Listed: <strong>' + global.MLCStore.formatINRCompact(prod.sellingPrice) + '</strong>' +
              (belowMin ? ' ⚠ Below Min Selling Price!' : '') +
              '  </div>' +
              '</div>'
            );
          }).join('')
        : '<div class="muted" style="text-align:center;padding:18px;border:1px dashed var(--border-color);border-radius:var(--radius-sm);">Tap products to add them to the bill.</div>') +
      '      </div>' +
      '      <div class="form-grid" style="grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px;">' +
      '        <div class="form-group"><label class="form-label">Bill Disc (₹)</label><input id="pos-bill-disc" class="input" type="number" min="0" value="' + posState.billDiscount + '"/></div>' +
      '        <div class="form-group"><label class="form-label">Extra (₹)</label><input id="pos-extra" class="input" type="number" min="0" value="' + posState.extraCharges + '"/></div>' +
      '        <div class="form-group"><label class="form-label">Labour (₹)</label><input id="pos-labour" class="input" type="number" min="0" value="' + posState.labourCharges + '"/></div>' +
      '      </div>' +
      '      <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">' +
      '        <div class="form-group"><label class="form-label">Payment Method</label><select id="pos-pay-method" class="select">' +
      ['Cash', 'UPI', 'Bank Transfer', 'Other'].map(function (m) { return '<option ' + (posState.paymentMethod === m ? 'selected' : '') + '>' + m + '</option>'; }).join('') +
      '        </select></div>' +
      '        <div class="form-group"><label class="form-label">Payment Mode</label><select id="pos-pay-mode" class="select">' +
      ['Full', 'Partial', 'Pending'].map(function (m) { return '<option ' + (posState.paymentMode === m ? 'selected' : '') + '>' + m + '</option>'; }).join('') +
      '        </select></div>' +
      '      </div>' +
      (posState.paymentMode === 'Partial'
        ? '<div class="form-group" style="margin-bottom:10px;"><label class="form-label">Paid Amount (₹)</label><input id="pos-paid-amt" class="input" type="number" min="0" max="' + totals.grandTotal + '" value="' + posState.paidAmount + '"/></div>'
        : '') +
      '      <div id="pos-summary-box" style="padding:10px;border-radius:var(--radius-sm);background:var(--bg-subtle);border:1px solid var(--border-color);margin-bottom:12px;font-size:13px;">' +
      '        <div style="display:flex;justify-content:space-between;"><span>Subtotal</span><strong id="pos-sum-sub" class="num">' + global.MLCStore.formatINR(totals.subtotal) + '</strong></div>' +
      '        <div style="display:flex;justify-content:space-between;font-size:17px;margin-top:4px;color:var(--blue-600);"><strong>Grand Total</strong><strong id="pos-sum-grand" class="num">' + global.MLCStore.formatINR(totals.grandTotal) + '</strong></div>' +
      '        <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:4px;" class="muted"><span id="pos-sum-paid">Paid: ' + global.MLCStore.formatINR(totals.paid) + '</span><span id="pos-sum-bal">Balance: ' + global.MLCStore.formatINR(totals.balance) + '</span></div>' +
      '      </div>' +
      '      <button type="button" id="pos-generate-btn" class="btn btn-primary btn-lg" style="width:100%;">Generate Invoice</button>' +
      '    </div>' +
      '  </div>' +
      '</div>' +
      (!posState.mobileShowCart && posState.cart.length
        ? '<div class="mobile-cart-bar"><div><strong>' + posState.cart.length + ' Items</strong> &bull; <span id="mobile-cart-bar-total" class="num">' + global.MLCStore.formatINRCompact(totals.grandTotal) + '</span></div><button type="button" id="mobile-review-bill-btn" class="btn btn-primary btn-sm">Review Bill →</button></div>'
        : '')
    );
  }

  function renderInvoicePreview(invId) {
    var st = global.MLCStore.getState();
    var s = st.settings;
    var esc = global.MLCStore.escapeHtml;
    var inv = st.invoices.find(function (i) { return i.id === invId; });
    if (!inv) return '<div class="card card-body">Invoice not found. <a href="#/admin/sales" class="btn btn-primary btn-sm">Back</a></div>';

    var waLines = [
      '*' + s.shopName + ' — Retail Bill*',
      'Invoice: ' + inv.id + ' | Date: ' + inv.date,
      'Customer: ' + inv.customerName,
      '',
      '*Items:*'
    ];
    inv.items.forEach(function (it, idx) {
      waLines.push((idx + 1) + '. ' + it.name + ' × ' + it.qty + ' = ' + global.MLCStore.formatINRCompact(it.total));
    });
    waLines.push('', '*Grand Total:* ' + global.MLCStore.formatINR(inv.grandTotal));
    waLines.push('Paid: ' + global.MLCStore.formatINR(inv.paidAmount) + ' | Balance: ' + global.MLCStore.formatINR(inv.balance));
    waLines.push('UPI: ' + s.upiId, 'Thank you for shopping at ' + s.shopName + '!');
    var waUrl = global.MLCStore.buildWhatsAppUrl(inv.customerMobile || s.whatsapp, waLines.join('\n'));

    var statusBadgeCls = inv.status === 'Cancelled' ? 'badge-danger' : (inv.paymentStatus === 'Paid' ? 'badge-success' : (inv.paymentStatus === 'Partially Paid' ? 'badge-warning' : 'badge-danger'));
    var statusLabel = inv.status === 'Cancelled' ? 'Cancelled' : inv.paymentStatus;

    return (
      '<div class="invoice-top-bar no-print">' +
      '  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
      '    <a href="#/admin/sales" class="btn btn-outline btn-sm">← Sales History</a>' +
      '    <span class="badge badge-neutral num">Paid: ' + global.MLCStore.formatINRCompact(inv.paidAmount) + ' | Balance: ' + global.MLCStore.formatINRCompact(inv.balance) + '</span>' +
      '  </div>' +
      '  <div class="page-header-actions" style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '    <button type="button" onclick="window.print()" class="btn btn-outline btn-sm">Download PDF</button>' +
      '    <button type="button" onclick="window.print()" class="btn btn-primary btn-sm">Print Invoice</button>' +
      '    <a href="' + waUrl + '" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">Share on WhatsApp</a>' +
      (inv.status !== 'Cancelled' && inv.balance > 0 ? '<a href="#/admin/payments" class="btn btn-navy btn-sm">Record Payment</a>' : '') +
      '  </div>' +
      '</div>' +
      '<div class="invoice-sheet">' +
      '  <div class="invoice-header-row">' +
      '    <div style="display:flex;gap:14px;align-items:flex-start;">' +
      '      <div style="width:52px;height:38px;flex-shrink:0;margin-top:2px;">' + global.MLCArt.brandLogoSvg(false) + '</div>' +
      '      <div>' +
      '        <h2 style="margin:0;font-size:21px;font-weight:800;color:#0F1E36;">' + esc(s.shopName) + '</h2>' +
      '        <div style="font-size:12.5px;color:#4B5563;margin-top:2px;">Bicycles, Tricycles, Gas Stoves &amp; Repair Workshop</div>' +
      '        <div style="font-size:12.5px;color:#4B5563;margin-top:6px;">' + esc(s.address) + '</div>' +
      '        <div style="font-size:12.5px;color:#4B5563;margin-top:2px;">Phone: ' + esc(s.phone) + ' &bull; WhatsApp: ' + esc(s.whatsapp) + ' &bull; Email: ' + esc(s.email) + '</div>' +
      '      </div>' +
      '    </div>' +
      '    <div style="text-align:right;min-width:170px;">' +
      '      <div style="font-size:22px;font-weight:800;letter-spacing:0.02em;color:#0F1E36;">RETAIL INVOICE</div>' +
      '      <div style="font-size:13.5px;font-weight:700;margin-top:4px;"># ' + esc(inv.id) + '</div>' +
      '      <div style="font-size:12.5px;color:#4B5563;margin-top:2px;">Date: ' + esc(inv.date) + '</div>' +
      '      <div style="margin-top:8px;"><span class="badge ' + statusBadgeCls + '">' + esc(statusLabel) + '</span></div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="invoice-meta-box">' +
      '    <div>' +
      '      <div class="invoice-meta-label">Bill To / Customer Details</div>' +
      '      <div style="font-size:15px;font-weight:700;color:#0F1E36;">' + esc(inv.customerName) + '</div>' +
      (inv.customerId ? '<div style="color:#4B5563;">Customer ID: ' + esc(inv.customerId) + '</div>' : '') +
      '      <div style="color:#374151;margin-top:4px;">Mobile: <strong>' + esc(inv.customerMobile || '-') + '</strong></div>' +
      '      <div style="color:#4B5563;">' + esc(inv.customerAddress || 'Counter Sale') + '</div>' +
      '    </div>' +
      '    <div>' +
      '      <div class="invoice-meta-label">Payment &amp; Billing Details</div>' +
      '      <div style="color:#111827;"><strong>UPI ID:</strong> ' + esc(s.upiId) + '</div>' +
      '      <div style="color:#374151;margin-top:4px;">Method: <strong>' + esc(inv.paymentMethod) + '</strong> &bull; Status: <strong>' + esc(statusLabel) + '</strong></div>' +
      '      <div style="margin-top:8px;"><span class="badge badge-warning">Retail Counter Bill &bull; Shop Copy / Customer Copy</span></div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="invoice-items-box table-wrap">' +
      '    <table class="table">' +
      '      <thead><tr><th>S.NO</th><th>PRODUCT DESCRIPTION</th><th>CODE</th><th>QTY</th><th class="text-right">UNIT PRICE</th><th class="text-right">DISC</th><th class="text-right">TOTAL AMOUNT</th>' + (inv.status === 'Active' ? '<th class="no-print text-right">ITEM ACTION</th>' : '') + '</tr></thead>' +
      '      <tbody>' +
      inv.items.map(function (it, i) {
        return (
          '<tr>' +
          '  <td class="num">' + (i + 1) + '</td>' +
          '  <td><strong>' + esc(it.name) + '</strong></td>' +
          '  <td>' + esc(it.code) + '</td>' +
          '  <td class="num">' + it.qty + '</td>' +
          '  <td class="text-right num">' + global.MLCStore.formatINR(it.unitPrice) + '</td>' +
          '  <td class="text-right num">' + global.MLCStore.formatINR(it.discount || 0) + '</td>' +
          '  <td class="text-right num"><strong>' + global.MLCStore.formatINR(it.total) + '</strong></td>' +
          (inv.status === 'Active'
            ? '<td class="no-print text-right"><button type="button" class="btn btn-ghost btn-sm" data-inv-rm-item="' + esc(inv.id + '|' + i) + '" title="Remove/Return item and add quantity back to stock">Return to Stock</button></td>'
            : '') +
          '</tr>'
        );
      }).join('') +
      '      </tbody>' +
      '    </table>' +
      '  </div>' +
      '  <div class="invoice-summary-grid">' +
      '    <div>' +
      '      <div class="invoice-meta-label">Amount in Words</div>' +
      '      <div style="font-weight:700;font-size:13.5px;color:#0F1E36;margin-bottom:14px;">' + esc(global.MLCStore.amountInWords(inv.grandTotal)) + '</div>' +
      '      <div class="invoice-meta-label">Terms &amp; Conditions</div>' +
      '      <div style="font-size:12px;color:#4B5563;line-height:1.55;">' + esc(s.invoiceTerms) + '</div>' +
      '    </div>' +
      '    <div class="invoice-totals-box">' +
      '      <div style="display:flex;justify-content:space-between;padding:5px 0;"><span>Product Subtotal</span><span class="num">' + global.MLCStore.formatINR(inv.subtotal) + '</span></div>' +
      (inv.billDiscount ? '<div style="display:flex;justify-content:space-between;padding:5px 0;"><span>Bill Discount</span><span class="num">-' + global.MLCStore.formatINR(inv.billDiscount) + '</span></div>' : '') +
      (inv.extraCharges ? '<div style="display:flex;justify-content:space-between;padding:5px 0;"><span>Additional Charges</span><span class="num">' + global.MLCStore.formatINR(inv.extraCharges) + '</span></div>' : '') +
      (inv.labourCharges ? '<div style="display:flex;justify-content:space-between;padding:5px 0;"><span>Labour / Fitting Charges</span><span class="num">' + global.MLCStore.formatINR(inv.labourCharges) + '</span></div>' : '') +
      '      <div style="display:flex;justify-content:space-between;padding:10px 0 6px;margin-top:6px;border-top:2px solid #0F1E36;font-size:17px;font-weight:800;color:#0F1E36;"><span>Grand Total</span><span class="num">' + global.MLCStore.formatINR(inv.grandTotal) + '</span></div>' +
      '      <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Paid Amount</span><span class="num">' + global.MLCStore.formatINR(inv.paidAmount) + '</span></div>' +
      (inv.paidAmount > inv.grandTotal
        ? '<div style="display:flex;justify-content:space-between;padding:4px 0;font-weight:700;color:#B45309;"><span>Refund / Credit Adjustment</span><span class="num">' + global.MLCStore.formatINR(inv.paidAmount - inv.grandTotal) + '</span></div>'
        : '') +
      '      <div style="display:flex;justify-content:space-between;padding:4px 0;font-weight:700;color:' + (inv.balance > 0 ? '#B91C1C' : '#15803D') + ';"><span>Remaining Balance</span><span class="num">' + global.MLCStore.formatINR(inv.balance) + '</span></div>' +
      '    </div>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderSalesHistory() {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var pageSize = 8;

    var contentHtml = '';
    if (salesTab === 'sales') {
      var totalS = st.invoices.length;
      var maxSP = Math.max(1, Math.ceil(totalS / pageSize));
      if (salesPage > maxSP) salesPage = maxSP;
      var sSlice = st.invoices.slice((salesPage - 1) * pageSize, salesPage * pageSize);

      contentHtml =
        '<div class="card table-wrap">' +
        '  <table class="table table-responsive-cards">' +
        '    <thead><tr><th>Invoice</th><th>Date</th><th>Customer</th><th>Total</th><th>Paid</th><th>Balance</th><th>Status</th><th>Actions</th></tr></thead>' +
        '    <tbody>' +
        sSlice.map(function (inv) {
          var bCls = inv.status === 'Cancelled' ? 'badge-danger' : (inv.paymentStatus === 'Paid' ? 'badge-success' : (inv.paymentStatus === 'Partially Paid' ? 'badge-warning' : 'badge-danger'));
          return (
            '<tr>' +
            '  <td data-label="Invoice"><strong>' + esc(inv.id) + '</strong></td>' +
            '  <td data-label="Date">' + esc(inv.date) + '</td>' +
            '  <td data-label="Customer">' + esc(inv.customerName) + '</td>' +
            '  <td data-label="Total" class="num">' + global.MLCStore.formatINRCompact(inv.grandTotal) + '</td>' +
            '  <td data-label="Paid" class="num">' + global.MLCStore.formatINRCompact(inv.paidAmount) + '</td>' +
            '  <td data-label="Balance" class="num">' + global.MLCStore.formatINRCompact(inv.balance) + '</td>' +
            '  <td data-label="Status"><span class="badge ' + bCls + '">' + esc(inv.status === 'Cancelled' ? 'Cancelled' : inv.paymentStatus) + '</span></td>' +
            '  <td><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">' +
            '    <a href="#/admin/invoice/' + encodeURIComponent(inv.id) + '" class="btn btn-outline btn-sm">Invoice</a>' +
            (inv.status !== 'Cancelled' ? '<a href="#/admin/return/' + encodeURIComponent(inv.id) + '" class="btn btn-ghost btn-sm">Return</a><button type="button" class="btn btn-ghost btn-sm" data-cancel-inv="' + esc(inv.id) + '">Cancel</button>' : '') +
            '  </div></td>' +
            '</tr>'
          );
        }).join('') +
        '    </tbody>' +
        '  </table>' +
        '</div>' +
        global.MLCStore.renderPagination(totalS, pageSize, salesPage, 'data-sales-page');
    } else {
      var totalR = st.salesReturns.length;
      var maxRP = Math.max(1, Math.ceil(totalR / pageSize));
      if (returnsPage > maxRP) returnsPage = maxRP;
      var rSlice = st.salesReturns.slice((returnsPage - 1) * pageSize, returnsPage * pageSize);

      contentHtml =
        '<div class="card card-body table-wrap">' +
        (rSlice.length
          ? '<table class="table table-responsive-cards"><thead><tr><th>Return ID</th><th>Invoice</th><th>Date</th><th>Item &amp; Qty</th><th>Condition</th><th>Refund</th><th>Reason</th></tr></thead><tbody>' +
            rSlice.map(function (sr) {
              return '<tr><td data-label="Return ID"><strong>' + esc(sr.id) + '</strong></td><td data-label="Invoice">' + esc(sr.invoiceId) + '</td><td data-label="Date">' + esc(sr.date) + '</td><td data-label="Item">' + esc(sr.productName + ' × ' + sr.qty) + '</td><td data-label="Condition"><span class="badge ' + (sr.condition === 'Resalable' ? 'badge-success' : 'badge-warning') + '">' + esc(sr.condition) + '</span></td><td data-label="Refund" class="num">' + global.MLCStore.formatINRCompact(sr.refundAmount) + '</td><td data-label="Reason">' + esc(sr.reason) + '</td></tr>';
            }).join('') +
            '</tbody></table>'
          : '<div class="muted">No sales returns recorded yet.</div>') +
        '</div>' +
        global.MLCStore.renderPagination(totalR, pageSize, returnsPage, 'data-returns-page');
    }

    return (
      '<div class="page-header"><div><h1 class="page-title">Sales &amp; Returns History</h1><p class="page-sub">All generated invoices &amp; sales return records (completed records preserved)</p></div>' +
      '<div class="page-header-actions"><a href="#/admin/pos" class="btn btn-primary">+ New POS Bill</a></div></div>' +
      '<div class="tabs tabs-equal-2">' +
      '  <button type="button" class="tab-btn ' + (salesTab === 'sales' ? 'active' : '') + '" data-sales-tab="sales">Sales History (' + st.invoices.length + ')</button>' +
      '  <button type="button" class="tab-btn ' + (salesTab === 'returns' ? 'active' : '') + '" data-sales-tab="returns">Returns History (' + st.salesReturns.length + ')</button>' +
      '</div>' +
      contentHtml
    );
  }

  function renderSalesReturn(invoiceId) {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var inv = st.invoices.find(function (i) { return i.id === invoiceId; });
    if (!inv) return '<div class="card card-body">Invoice not found.</div>';
    return (
      '<div class="page-header"><div><h1 class="page-title">Sales Return — ' + esc(inv.id) + '</h1><p class="page-sub">Customer: ' + esc(inv.customerName) + '</p></div>' +
      '<a href="#/admin/sales" class="btn btn-outline">← Back to Sales</a></div>' +
      '<div class="card" style="padding:14px;margin-bottom:14px;background:var(--info-bg);"><strong>Return Policy:</strong> ' + esc(st.settings.returnPolicy) + '</div>' +
      '<form id="sales-return-form" class="card" data-inv-id="' + esc(inv.id) + '">' +
      '  <div class="card-body">' +
      '    <div class="form-grid">' +
      '      <div class="form-group"><label class="form-label">Select Product to Return</label><select class="select" name="itemIdx">' +
      inv.items.map(function (it, idx) {
        return '<option value="' + idx + '">' + esc(it.name + ' (Billed Qty: ' + it.qty + ' @ ' + global.MLCStore.formatINRCompact(it.unitPrice) + ')') + '</option>';
      }).join('') +
      '      </select></div>' +
      '      <div class="form-group"><label class="form-label">Return Quantity *</label><input class="input" type="number" name="qty" min="1" value="1" required/></div>' +
      '      <div class="form-group"><label class="form-label">Returned Item Condition *</label><select class="select" name="condition"><option value="Resalable">Resalable (Add back to stock)</option><option value="Damaged">Damaged / Defective (Do not restock)</option></select></div>' +
      '      <div class="form-group"><label class="form-label">Return Reason *</label><input class="input" name="reason" required placeholder="e.g. Size mismatch / Defective part"/></div>' +
      '    </div>' +
      '    <div style="margin-top:16px;"><button type="submit" class="btn btn-primary">Record Sales Return &amp; Refund</button></div>' +
      '  </div>' +
      '</form>'
    );
  }

  function bindEvents(section, rerender) {
    if (section === 'pos') {
      function updatePosSummaryLive() {
        var totals = calcPosTotals();
        var subEl = document.getElementById('pos-sum-sub');
        var grandEl = document.getElementById('pos-sum-grand');
        var paidEl = document.getElementById('pos-sum-paid');
        var balEl = document.getElementById('pos-sum-bal');
        var mobTotal = document.getElementById('mobile-cart-bar-total');
        if (subEl) subEl.textContent = global.MLCStore.formatINR(totals.subtotal);
        if (grandEl) grandEl.textContent = global.MLCStore.formatINR(totals.grandTotal);
        if (paidEl) paidEl.textContent = 'Paid: ' + global.MLCStore.formatINR(totals.paid);
        if (balEl) balEl.textContent = 'Balance: ' + global.MLCStore.formatINR(totals.balance);
        if (mobTotal) mobTotal.textContent = global.MLCStore.formatINRCompact(totals.grandTotal);
      }

      function bindPosAddButtons() {
        document.querySelectorAll('[data-pos-add]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var pid = btn.getAttribute('data-pos-add');
            var st = global.MLCStore.getState();
            var p = st.products.find(function (x) { return x.id === pid; });
            if (!p) return;
            var existing = posState.cart.find(function (c) { return c.productId === pid; });
            var nextQty = existing ? existing.qty + 1 : 1;
            if (!st.settings.allowNegativeStock && nextQty > Number(p.stock)) {
              global.MLCApp.toast('Only ' + p.stock + ' units available in stock for ' + p.name + '.', 'warning');
              return;
            }
            if (existing) existing.qty += 1;
            else posState.cart.push({ productId: p.id, code: p.code, name: p.name, qty: 1, unitPrice: p.sellingPrice, discount: p.discount || 0 });
            global.MLCApp.toast(p.name + ' added to bill.', 'success');
            rerender();
          });
        });
      }

      var sEl = document.getElementById('pos-search');
      if (sEl) {
        sEl.addEventListener('input', function () {
          posState.search = sEl.value;
          var grid = document.getElementById('pos-product-grid');
          if (!grid) { rerender(); return; }
          var st = global.MLCStore.getState();
          grid.innerHTML = renderPosGridCardsHtml(getFilteredPosProducts(), st.settings.allowNegativeStock);
          bindPosAddButtons();
        });
      }
      document.querySelectorAll('[data-pos-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () { posState.categoryId = btn.getAttribute('data-pos-cat'); rerender(); });
      });
      bindPosAddButtons();
      var clearBtn = document.getElementById('pos-clear-btn');
      if (clearBtn) clearBtn.addEventListener('click', function () {
        posState.cart = [];
        posState.mobileShowCart = false;
        global.MLCApp.toast('Bill cart cleared.', 'info');
        rerender();
      });

      var revBtn = document.getElementById('mobile-review-bill-btn');
      if (revBtn) revBtn.addEventListener('click', function () { posState.mobileShowCart = true; rerender(); });
      var backGrid = document.getElementById('pos-back-grid-btn');
      if (backGrid) backGrid.addEventListener('click', function () { posState.mobileShowCart = false; rerender(); });

      var cSel = document.getElementById('pos-cust-select');
      if (cSel) cSel.addEventListener('change', function () { posState.customerId = cSel.value; rerender(); });
      var wn = document.getElementById('pos-walkin-name');
      var wm = document.getElementById('pos-walkin-mobile');
      if (wn) wn.addEventListener('input', function () { posState.walkinName = wn.value; });
      if (wm) wm.addEventListener('input', function () { posState.walkinMobile = wm.value; });

      var newCustBtn = document.getElementById('pos-new-cust-btn');
      if (newCustBtn) {
        newCustBtn.addEventListener('click', function () {
          global.MLCApp.openModal('Quick Register Customer',
            '<form id="pos-quick-cust-form"><div class="form-grid"><div class="form-group"><label class="form-label">Name *</label><input class="input" name="name" required/></div><div class="form-group"><label class="form-label">Mobile (10 digits) *</label><input class="input" type="tel" inputmode="numeric" maxlength="10" name="mobile" required/></div><div class="form-group full"><label class="form-label">Address</label><input class="input" name="address"/></div></div><div style="margin-top:12px;"><button type="submit" class="btn btn-primary">Save &amp; Select</button></div></form>'
          );
          document.getElementById('pos-quick-cust-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var fd = new FormData(e.target);
            var st = global.MLCStore.getState();
            var cname = global.MLCStore.cleanText(fd.get('name'));
            var mob = global.MLCStore.cleanDigits(fd.get('mobile'), 10);
            if (!cname || mob.length !== 10) {
              global.MLCApp.toast('Enter Customer Name and a valid 10-digit mobile number.', 'danger');
              return;
            }
            var dup = st.customers.find(function (c) { return c.mobile === mob; });
            if (dup) {
              posState.customerId = dup.id;
              global.MLCApp.closeModal();
              global.MLCApp.toast('Existing customer selected: ' + dup.name, 'info');
              rerender();
              return;
            }
            var nc = {
              id: global.MLCStore.nextId('customer', st.settings.customerPrefix),
              name: cname,
              mobile: mob, whatsapp: mob, email: '', address: global.MLCStore.cleanText(fd.get('address')), city: '', state: '', pin: '',
              createdAt: global.MLCStore.todayISO(), active: true, notes: ''
            };
            st.customers.unshift(nc);
            global.MLCStore.saveState();
            posState.customerId = nc.id;
            global.MLCApp.closeModal();
            global.MLCApp.toast('Customer ' + nc.id + ' added!', 'success');
            rerender();
          });
        });
      }

      document.querySelectorAll('[data-cart-rm]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          posState.cart.splice(Number(btn.getAttribute('data-cart-rm')), 1);
          global.MLCApp.toast('Item removed from bill.', 'info');
          rerender();
        });
      });
      document.querySelectorAll('[data-cart-qty]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          var idx = Number(inp.getAttribute('data-cart-qty'));
          posState.cart[idx].qty = Math.max(1, Math.floor(Number(inp.value) || 1));
          updatePosSummaryLive();
        });
        inp.addEventListener('change', function () {
          var idx = Number(inp.getAttribute('data-cart-qty'));
          var st = global.MLCStore.getState();
          var ci = posState.cart[idx];
          var prod = st.products.find(function (p) { return p.id === ci.productId; });
          var q = Math.max(1, Math.floor(Number(inp.value) || 1));
          if (prod && !st.settings.allowNegativeStock && q > Number(prod.stock)) {
            q = Math.max(1, Number(prod.stock));
            global.MLCApp.toast('Stock limit reached (' + prod.stock + ' available).', 'warning');
          }
          ci.qty = q;
          rerender();
        });
      });
      document.querySelectorAll('[data-cart-price]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          var idx = Number(inp.getAttribute('data-cart-price'));
          posState.cart[idx].unitPrice = global.MLCStore.safeNonNegMoney(inp.value);
          updatePosSummaryLive();
        });
        inp.addEventListener('change', function () {
          var idx = Number(inp.getAttribute('data-cart-price'));
          posState.cart[idx].unitPrice = global.MLCStore.safeNonNegMoney(inp.value);
          rerender();
        });
      });
      document.querySelectorAll('[data-cart-disc]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          var idx = Number(inp.getAttribute('data-cart-disc'));
          var maxDisc = Number(posState.cart[idx].unitPrice) || 0;
          posState.cart[idx].discount = Math.min(maxDisc, global.MLCStore.safeNonNegMoney(inp.value));
          updatePosSummaryLive();
        });
        inp.addEventListener('change', function () {
          var idx = Number(inp.getAttribute('data-cart-disc'));
          var maxDisc = Number(posState.cart[idx].unitPrice) || 0;
          var d = global.MLCStore.safeNonNegMoney(inp.value);
          if (d > maxDisc) {
            d = maxDisc;
            global.MLCApp.toast('Per-unit discount capped at unit rate.', 'warning');
          }
          posState.cart[idx].discount = d;
          rerender();
        });
      });

      ['pos-bill-disc', 'pos-extra', 'pos-labour'].forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        function syncField() {
          var val = global.MLCStore.safeNonNegMoney(el.value);
          if (id === 'pos-bill-disc') posState.billDiscount = val;
          if (id === 'pos-extra') posState.extraCharges = val;
          if (id === 'pos-labour') posState.labourCharges = val;
        }
        el.addEventListener('input', function () { syncField(); updatePosSummaryLive(); });
        el.addEventListener('change', function () { syncField(); rerender(); });
      });

      var pm = document.getElementById('pos-pay-method');
      var pmode = document.getElementById('pos-pay-mode');
      var pamt = document.getElementById('pos-paid-amt');
      if (pm) pm.addEventListener('change', function () { posState.paymentMethod = pm.value; });
      if (pmode) pmode.addEventListener('change', function () {
        posState.paymentMode = pmode.value;
        if (posState.paymentMode === 'Partial') posState.paidAmount = Math.round(calcPosTotals().grandTotal / 2);
        rerender();
      });
      if (pamt) {
        pamt.addEventListener('input', function () { posState.paidAmount = global.MLCStore.safeNonNegMoney(pamt.value); updatePosSummaryLive(); });
        pamt.addEventListener('change', function () { posState.paidAmount = global.MLCStore.safeNonNegMoney(pamt.value); rerender(); });
      }

      var genBtn = document.getElementById('pos-generate-btn');
      if (genBtn) {
        genBtn.addEventListener('click', function () {
          if (!posState.cart.length) {
            global.MLCApp.toast('Add at least one product to the cart.', 'warning');
            return;
          }
          if (posState.customerId === 'walkin' && posState.walkinMobile && posState.walkinMobile.length !== 10) {
            global.MLCApp.toast('Walk-in mobile number must be 10 digits (or leave blank).', 'danger');
            return;
          }
          var st = global.MLCStore.getState();
          // Stock validation
          for (var i = 0; i < posState.cart.length; i++) {
            var ci = posState.cart[i];
            var prod = st.products.find(function (p) { return p.id === ci.productId; });
            if (!prod || (!st.settings.allowNegativeStock && prod.stock < ci.qty)) {
              global.MLCApp.toast('Insufficient stock for ' + ci.name + ' (Available: ' + (prod ? prod.stock : 0) + ').', 'danger');
              return;
            }
          }
          var totals = calcPosTotals();
          if (posState.paymentMode === 'Partial' && (totals.paid <= 0 || totals.paid >= totals.grandTotal)) {
            if (totals.grandTotal > 0) {
              global.MLCApp.toast('For Partial payment, Paid Amount must be greater than ₹0 and less than Grand Total.', 'warning');
              return;
            }
          }
          var invId = global.MLCStore.nextId('invoice', st.settings.invoicePrefix);
          var cust = posState.customerId === 'walkin' ? null : st.customers.find(function (c) { return c.id === posState.customerId; });
          var custName = cust ? cust.name : (posState.walkinName || 'Walk-in Customer');
          var custMobile = cust ? cust.mobile : (posState.walkinMobile || '');
          var custAddr = cust ? (cust.address + (cust.city ? ', ' + cust.city : '')) : 'Counter Sale';

          var snapItems = posState.cart.map(function (ci) {
            var p = st.products.find(function (x) { return x.id === ci.productId; });
            var lineTotal = global.MLCStore.roundMoney(Math.max(0, (ci.unitPrice - (ci.discount || 0)) * ci.qty));
            return {
              productId: ci.productId, code: ci.code, name: ci.name, qty: ci.qty,
              listedPrice: p ? p.sellingPrice : ci.unitPrice,
              unitPrice: ci.unitPrice, discount: ci.discount || 0,
              total: lineTotal, supplierPrice: p ? p.supplierPrice : 0
            };
          });

          snapItems.forEach(function (si) {
            global.MLCStore.adjustStock(si.productId, -si.qty, 'Sale', invId, 'POS Bill to ' + custName);
          });

          var payStatus = totals.balance <= 0 ? 'Paid' : (totals.paid > 0 ? 'Partially Paid' : 'Unpaid');
          var newInv = {
            id: invId, date: global.MLCStore.todayISO(),
            customerId: cust ? cust.id : null, customerName: custName, customerMobile: custMobile, customerAddress: custAddr,
            type: 'Sale', status: 'Active', items: snapItems,
            subtotal: totals.subtotal, billDiscount: posState.billDiscount, extraCharges: posState.extraCharges, labourCharges: posState.labourCharges,
            grandTotal: totals.grandTotal, paidAmount: totals.paid, balance: totals.balance,
            paymentMethod: posState.paymentMethod, paymentStatus: payStatus, notes: posState.notes
          };
          st.invoices.unshift(newInv);
          if (totals.paid > 0) {
            st.payments.unshift({
              id: global.MLCStore.nextId('payment', 'PAY-'),
              date: global.MLCStore.todayISO(),
              customerId: cust ? cust.id : null, customerName: custName,
              targetType: 'Invoice', targetId: invId,
              amount: totals.paid, method: posState.paymentMethod, reference: '', notes: 'POS Billing'
            });
          }
          global.MLCStore.saveState();
          posState.cart = [];
          posState.billDiscount = 0;
          posState.extraCharges = 0;
          posState.labourCharges = 0;
          posState.mobileShowCart = false;
          global.MLCApp.toast('Invoice ' + invId + ' generated!', 'success');
          global.location.hash = '#/admin/invoice/' + encodeURIComponent(invId);
        });
      }
    }

    if (section === 'sales') {
      document.querySelectorAll('[data-sales-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () { salesTab = btn.getAttribute('data-sales-tab'); rerender(); });
      });
      document.querySelectorAll('[data-sales-page]').forEach(function (btn) {
        btn.addEventListener('click', function () { salesPage = Number(btn.getAttribute('data-sales-page')) || 1; rerender(); });
      });
      document.querySelectorAll('[data-returns-page]').forEach(function (btn) {
        btn.addEventListener('click', function () { returnsPage = Number(btn.getAttribute('data-returns-page')) || 1; rerender(); });
      });
      document.querySelectorAll('[data-cancel-inv]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var invId = btn.getAttribute('data-cancel-inv');
          var st = global.MLCStore.getState();
          var inv = st.invoices.find(function (i) { return i.id === invId; });
          if (!inv || inv.status === 'Cancelled') return;
          inv.status = 'Cancelled';
          inv.paidAmount = 0;
          inv.balance = 0;
          global.MLCStore.voidInvoicePayments(inv.id, 'Invoice cancelled');
          inv.items.forEach(function (it) {
            global.MLCStore.adjustStock(it.productId, it.qty, 'Sale Cancelled', inv.id, 'Cancelled invoice restock');
          });
          global.MLCStore.saveState();
          global.MLCApp.toast(inv.id + ' cancelled, payments voided & stock restored.', 'info');
          rerender();
        });
      });
      document.querySelectorAll('[data-inv-rm-item]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var parts = btn.getAttribute('data-inv-rm-item').split('|');
          var invId = parts[0];
          var idx = Number(parts[1]);
          var st = global.MLCStore.getState();
          var inv = st.invoices.find(function (i) { return i.id === invId; });
          if (!inv || inv.status !== 'Active' || !inv.items[idx]) return;
          var removed = inv.items.splice(idx, 1)[0];
          global.MLCStore.adjustStock(removed.productId, removed.qty, 'Invoice Item Returned/Removed', inv.id, 'Removed from invoice & restored to stock');
          st.salesReturns.unshift({
            id: global.MLCStore.nextId('salesReturn', 'RET-'),
            invoiceId: inv.id,
            date: global.MLCStore.todayISO(),
            productId: removed.productId,
            productName: removed.name,
            qty: removed.qty,
            condition: 'Resalable',
            refundAmount: global.MLCStore.roundMoney(removed.total),
            reason: 'Returned from invoice preview'
          });

          if (!inv.items.length) {
            inv.status = 'Cancelled';
            inv.subtotal = 0;
            inv.grandTotal = 0;
            inv.paidAmount = 0;
            inv.balance = 0;
            global.MLCStore.voidInvoicePayments(inv.id, 'All items returned');
          } else {
            inv.subtotal = global.MLCStore.roundMoney(inv.items.reduce(function (s, it) { return s + Number(it.total); }, 0));
            inv.grandTotal = global.MLCStore.roundMoney(Math.max(0, inv.subtotal - Number(inv.billDiscount || 0) + Number(inv.extraCharges || 0) + Number(inv.labourCharges || 0)));
            inv.balance = global.MLCStore.roundMoney(Math.max(0, inv.grandTotal - Number(inv.paidAmount || 0)));
            inv.paymentStatus = inv.balance <= 0 ? 'Paid' : (inv.paidAmount > 0 ? 'Partially Paid' : 'Unpaid');
          }
          global.MLCStore.saveState();
          global.MLCApp.toast(removed.name + ' (×' + removed.qty + ') returned to stock!', 'success');
          rerender();
        });
      });
    }

    if (section === 'return') {
      var retForm = document.getElementById('sales-return-form');
      if (retForm) {
        retForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var st = global.MLCStore.getState();
          var inv = st.invoices.find(function (i) { return i.id === retForm.getAttribute('data-inv-id'); });
          if (!inv) return;
          var fd = new FormData(retForm);
          var item = inv.items[Number(fd.get('itemIdx'))];
          var qty = Math.floor(Number(fd.get('qty')) || 0);
          var reason = global.MLCStore.cleanText(fd.get('reason'));
          var alreadyRet = item ? global.MLCStore.getReturnedQty(inv.id, item.productId) : 0;
          var remaining = item ? Math.max(0, Number(item.qty) - alreadyRet) : 0;
          if (!item || qty < 1 || qty > remaining) {
            global.MLCApp.toast('Returnable quantity remaining for this item is ' + remaining + ' (Billed: ' + (item ? item.qty : 0) + ', Already Returned: ' + alreadyRet + ').', 'danger');
            return;
          }
          if (!reason) {
            global.MLCApp.toast('Please enter a return reason.', 'danger');
            return;
          }
          var cond = fd.get('condition');
          var refund = global.MLCStore.roundMoney((item.total / item.qty) * qty);
          var retId = global.MLCStore.nextId('salesReturn', 'RET-');
          if (cond === 'Resalable') {
            global.MLCStore.adjustStock(item.productId, qty, 'Sales Return (Resalable)', retId, 'From ' + inv.id);
          }
          st.salesReturns.unshift({
            id: retId, invoiceId: inv.id, date: global.MLCStore.todayISO(),
            productId: item.productId, productName: item.name, qty: qty,
            condition: cond, refundAmount: refund, reason: reason
          });
          if (inv.balance > 0) {
            inv.balance = global.MLCStore.roundMoney(Math.max(0, inv.balance - refund));
            inv.paymentStatus = inv.balance <= 0 ? 'Paid' : (inv.paidAmount > 0 ? 'Partially Paid' : 'Unpaid');
          }
          global.MLCStore.saveState();
          global.MLCApp.toast('Return ' + retId + ' recorded (' + global.MLCStore.formatINRCompact(refund) + ').', 'success');
          global.location.hash = '#/admin/sales';
        });
      }
    }
  }

  global.MLCAdminPOS = {
    renderPOS: renderPOS,
    renderInvoicePreview: renderInvoicePreview,
    renderSalesHistory: renderSalesHistory,
    renderSalesReturn: renderSalesReturn,
    bindEvents: bindEvents
  };
})(window);
