(function (global) {
  'use strict';

  var repairStatusFilter = 'All';
  var repairPage = 1;
  var REPAIR_STATUSES = [
    'Received', 'Inspection Pending', 'Diagnosis Completed', 'Estimate Pending',
    'Customer Approval Pending', 'Repair In Progress', 'Waiting for Spare Parts',
    'Repair Completed', 'Ready for Delivery', 'Delivered', 'Cancelled'
  ];

  function renderRepairList() {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var list = st.repairs.filter(function (r) {
      return repairStatusFilter === 'All' || r.status === repairStatusFilter;
    });
    var pageSize = 8;
    var maxP = Math.max(1, Math.ceil(list.length / pageSize));
    if (repairPage > maxP) repairPage = maxP;
    var slice = list.slice((repairPage - 1) * pageSize, repairPage * pageSize);

    return (
      '<div class="page-header"><div><h1 class="page-title">Repair &amp; Service Management</h1><p class="page-sub">Bicycles, Tricycles &amp; Gas Stoves — track status, spares, optional advance &amp; billing</p></div>' +
      '<div class="page-header-actions"><a href="#/admin/repair-new" class="btn btn-primary">+ New Repair Job</a></div></div>' +
      '<div class="tabs-bar-wrap">' +
      '  <button type="button" class="tabs-scroll-btn" data-tabs-scroll="-1" aria-label="Previous statuses">‹</button>' +
      '  <div class="tabs" style="border:none;padding-bottom:4px;">' +
      ['All'].concat(REPAIR_STATUSES).map(function (s) {
        return '<button type="button" class="tab-btn ' + (repairStatusFilter === s ? 'active' : '') + '" data-rep-filter="' + esc(s) + '">' + esc(s) + '</button>';
      }).join('') +
      '  </div>' +
      '  <button type="button" class="tabs-scroll-btn" data-tabs-scroll="1" aria-label="More statuses">›</button>' +
      '</div>' +
      '<div class="card table-wrap">' +
      '  <table class="table table-responsive-cards">' +
      '    <thead><tr><th>Job ID</th><th>Customer</th><th>Product</th><th>Complaint</th><th>Status</th><th>Total / Bal</th><th>Actions</th></tr></thead>' +
      '    <tbody>' +
      slice.map(function (r) {
        var bCls = r.status === 'Delivered' || r.status === 'Repair Completed' ? 'badge-success' : (r.status === 'Cancelled' ? 'badge-danger' : 'badge-info');
        return (
          '<tr>' +
          '  <td data-label="Job ID"><strong>' + esc(r.id) + '</strong><div class="muted" style="font-size:11px;">' + esc(r.dateReceived) + '</div></td>' +
          '  <td data-label="Customer"><strong>' + esc(r.customerName) + '</strong><div class="muted" style="font-size:11.5px;">' + esc(r.customerMobile) + '</div></td>' +
          '  <td data-label="Product">' + esc(r.productType + ' · ' + r.brand + ' ' + r.model) + '</td>' +
          '  <td data-label="Complaint">' + esc(r.complaint.slice(0, 52)) + '</td>' +
          '  <td data-label="Status"><span class="badge ' + bCls + '">' + esc(r.status) + '</span></td>' +
          '  <td data-label="Total / Bal" class="num">' + global.MLCStore.formatINRCompact(r.totalCost) + '<div class="muted" style="font-size:11px;">Bal: ' + global.MLCStore.formatINRCompact(r.balance) + '</div></td>' +
          '  <td><a href="#/admin/repair/' + encodeURIComponent(r.id) + '" class="btn btn-primary btn-sm">Open Job</a></td>' +
          '</tr>'
        );
      }).join('') +
      '    </tbody>' +
      '  </table>' +
      '</div>' +
      global.MLCStore.renderPagination(list.length, pageSize, repairPage, 'data-rep-page')
    );
  }

  function renderRepairNew(preselectCustId) {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    return (
      '<div class="page-header"><div><h1 class="page-title">New Repair Registration</h1><p class="page-sub">Job ID generated automatically · Advance payment is optional</p></div>' +
      '<a href="#/admin/repairs" class="btn btn-outline">← Back to Repairs</a></div>' +
      '<form id="repair-new-form" class="card">' +
      '  <div class="card-body">' +
      '    <div class="form-grid">' +
      '      <div class="form-group"><label class="form-label">Select Registered Customer</label><select id="rep-cust-sel" class="select" name="customerId"><option value="">-- Walk-in / New Below --</option>' +
      st.customers.map(function (c) {
        return '<option value="' + esc(c.id) + '" ' + (preselectCustId === c.id ? 'selected' : '') + '>' + esc(c.name + ' (' + c.mobile + ')') + '</option>';
      }).join('') +
      '      </select></div>' +
      '      <div class="form-group"><label class="form-label">Customer Name *</label><input id="rep-cname" class="input" name="customerName" required/></div>' +
      '      <div class="form-group"><label class="form-label">Mobile Number (10 digits) *</label><input id="rep-cmob" class="input" type="tel" inputmode="numeric" maxlength="10" name="customerMobile" required/></div>' +
      '      <div class="form-group"><label class="form-label">Product Type *</label><select class="select" name="productType"><option>Bicycle</option><option>Tricycle</option><option>Gas Stove</option><option>Other</option></select></div>' +
      '      <div class="form-group"><label class="form-label">Brand</label><input class="input" name="brand" placeholder="e.g. Hero, Prestige"/></div>' +
      '      <div class="form-group"><label class="form-label">Model</label><input class="input" name="model" placeholder="e.g. 26T MTB / 2-Burner"/></div>' +
      '      <div class="form-group"><label class="form-label">Expected Delivery Date</label><input class="input" type="date" name="expectedDelivery" value="' + global.MLCStore.todayISO() + '"/></div>' +
      '      <div class="form-group"><label class="form-label">Estimated Charges (₹)</label><input class="input" type="number" min="0" name="estimatedCharges" value="250"/></div>' +
      '      <div class="form-group"><label class="form-label">Optional Advance Payment (₹)</label><input class="input" type="number" min="0" name="advancePaid" value="0" placeholder="0 if none"/></div>' +
      '      <div class="form-group"><label class="form-label">Advance Method</label><select class="select" name="advanceMethod"><option>Cash</option><option>UPI</option><option>Bank Transfer</option></select></div>' +
      '      <div class="form-group"><label class="form-label">Accessories Received With Product</label><input class="input" name="accessoriesReceived" placeholder="Lock, bell, pan support..."/></div>' +
      '      <div class="form-group"><label class="form-label">Product Condition</label><input class="input" name="condition" placeholder="Scratch / dusty / working"/></div>' +
      '      <div class="form-group full"><label class="form-label">Problem / Complaint *</label><textarea class="textarea" name="complaint" required placeholder="Describe the issue..."></textarea></div>' +
      '      <div class="form-group full"><label class="form-label">Customer Notes</label><input class="input" name="customerNotes"/></div>' +
      '    </div>' +
      '    <div style="margin-top:16px;"><button type="submit" class="btn btn-primary btn-lg">Register Repair Job</button></div>' +
      '  </div>' +
      '</form>'
    );
  }

  function recalcRepair(r) {
    if (r.status === 'Cancelled') {
      r.totalCost = 0;
      r.balance = 0;
      return;
    }
    var partsTotal = (r.spareParts || []).reduce(function (s, sp) { return s + Number(sp.qty) * Number(sp.unitPrice); }, 0);
    var total = global.MLCStore.roundMoney(
      Math.max(0, partsTotal + Number(r.inspectionCharges || 0) + Number(r.labourCharges || 0) + Number(r.additionalCharges || 0) - Number(r.discount || 0))
    );
    r.totalCost = total;
    r.balance = global.MLCStore.roundMoney(Math.max(0, total - Number(r.paidAmount || 0)));
  }

  function renderRepairDetails(repairId) {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var r = st.repairs.find(function (x) { return x.id === repairId; });
    if (!r) return '<div class="card card-body">Repair job not found.</div>';
    recalcRepair(r);
    if (!r.invoiceId && r.status !== 'Cancelled') {
      r.invoiceId = st.settings.invoicePrefix + r.id;
      global.MLCStore.saveState();
    }

    var waUrl = global.MLCStore.buildWhatsAppUrl(
      r.customerMobile,
      'Hello ' + r.customerName + ', your repair job ' + r.id + ' (' + r.productType + ' - ' + r.brand + ') at ' + st.settings.shopName + ' is currently: ' + r.status + '. Total: ' + global.MLCStore.formatINRCompact(r.totalCost) + ', Balance Due: ' + global.MLCStore.formatINRCompact(r.balance) + '.'
    );

    return (
      '<div class="page-header no-print">' +
      '  <div><h1 class="page-title">Repair Job ' + esc(r.id) + '</h1><p class="page-sub">' + esc(r.customerName + ' (' + r.customerMobile + ') · ' + r.productType + ' ' + r.brand) + '</p></div>' +
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '    <a href="#/admin/repairs" class="btn btn-outline btn-sm">← All Repairs</a>' +
      '    <button type="button" id="rep-receipt-btn" class="btn btn-outline btn-sm">Repair Receipt</button>' +
      '    <a href="' + waUrl + '" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">WhatsApp Update</a>' +
      '    <a href="#/admin/repair-invoice/' + encodeURIComponent(r.id) + '" class="btn btn-primary btn-sm">Repair Invoice</a>' +
      '  </div>' +
      '</div>' +
      '<div class="grid-2">' +
      '  <form id="repair-update-form" class="card" data-rep-id="' + esc(r.id) + '">' +
      '    <div class="card-header"><strong>Diagnosis, Status &amp; Charges</strong></div>' +
      '    <div class="card-body">' +
      '      <div class="form-grid">' +
      '        <div class="form-group"><label class="form-label">Repair Status</label><select class="select" name="status">' +
      REPAIR_STATUSES.map(function (stOpt) { return '<option ' + (r.status === stOpt ? 'selected' : '') + '>' + esc(stOpt) + '</option>'; }).join('') +
      '        </select></div>' +
      '        <div class="form-group"><label class="form-label">Expected Delivery</label><input class="input" type="date" name="expectedDelivery" value="' + esc(r.expectedDelivery || '') + '"/></div>' +
      '        <div class="form-group full"><label class="form-label">Customer Complaint</label><input class="input" value="' + esc(r.complaint) + '" readonly/></div>' +
      '        <div class="form-group full"><label class="form-label">Diagnosis</label><textarea class="textarea" name="diagnosis">' + esc(r.diagnosis || '') + '</textarea></div>' +
      '        <div class="form-group full"><label class="form-label">Repair Work Details</label><textarea class="textarea" name="workDetails">' + esc(r.workDetails || '') + '</textarea></div>' +
      '        <div class="form-group"><label class="form-label">Inspection Charges (₹)</label><input class="input" type="number" min="0" step="0.01" name="inspectionCharges" value="' + r.inspectionCharges + '"/></div>' +
      '        <div class="form-group"><label class="form-label">Labour Charges (₹)</label><input class="input" type="number" min="0" step="0.01" name="labourCharges" value="' + r.labourCharges + '"/></div>' +
      '        <div class="form-group"><label class="form-label">Additional Charges (₹)</label><input class="input" type="number" min="0" step="0.01" name="additionalCharges" value="' + r.additionalCharges + '"/></div>' +
      '        <div class="form-group"><label class="form-label">Discount (₹)</label><input class="input" type="number" min="0" step="0.01" name="discount" value="' + r.discount + '"/></div>' +
      '      </div>' +
      '      <div style="margin-top:14px;"><button type="submit" class="btn btn-primary">Save Diagnosis &amp; Charges</button></div>' +
      '    </div>' +
      '  </form>' +
      '  <div style="display:flex;flex-direction:column;gap:14px;">' +
      '    <div class="card">' +
      '      <div class="card-header"><strong>Spare Parts Consumed</strong></div>' +
      '      <div class="card-body">' +
      '        <form id="add-spare-form" class="spare-add-grid">' +
      '          <select class="select" name="productId">' +
      st.products.filter(function (p) { return p.active; }).map(function (p) {
        return '<option value="' + esc(p.id) + '">' + esc(p.name + ' (Stock: ' + p.stock + ' · ' + global.MLCStore.formatINRCompact(p.sellingPrice) + ')') + '</option>';
      }).join('') +
      '          </select>' +
      '          <input class="input" type="number" name="qty" min="1" value="1"/>' +
      '          <button type="submit" class="btn btn-primary btn-sm">+ Add Part</button>' +
      '        </form>' +
      '        <button type="button" id="add-custom-part-btn" class="btn btn-outline btn-sm" style="margin-bottom:10px;">+ Add Custom Non-Catalogue Part</button>' +
      '        <div class="table-wrap"><table class="table"><thead><tr><th>Part</th><th>Qty</th><th class="text-right">Rate</th><th class="text-right">Total</th><th></th></tr></thead><tbody>' +
      (r.spareParts.length
        ? r.spareParts.map(function (sp, idx) {
            return '<tr><td>' + esc(sp.name) + (sp.isCustom ? ' <span class="badge badge-neutral">Custom</span>' : '') + '</td><td class="num">' + sp.qty + '</td><td class="text-right num">' + global.MLCStore.formatINRCompact(sp.unitPrice) + '</td><td class="text-right num">' + global.MLCStore.formatINRCompact(sp.qty * sp.unitPrice) + '</td><td><button type="button" class="btn btn-ghost btn-sm" data-rm-spare="' + idx + '">✕</button></td></tr>';
          }).join('')
        : '<tr><td colspan="5" class="muted">No spare parts added yet.</td></tr>') +
      '        </tbody></table></div>' +
      '      </div>' +
      '    </div>' +
      '    <div class="card">' +
      '      <div class="card-header"><strong>Payment Summary</strong><button type="button" id="rep-record-pay-btn" class="btn btn-primary btn-sm">+ Record Payment</button></div>' +
      '      <div class="card-body" style="font-size:14px;display:flex;flex-direction:column;gap:6px;">' +
      '        <div style="display:flex;justify-content:space-between;"><span>Total Repair Bill</span><strong class="num">' + global.MLCStore.formatINR(r.totalCost) + '</strong></div>' +
      '        <div style="display:flex;justify-content:space-between;"><span>Paid (incl. Optional Advance)</span><strong class="num">' + global.MLCStore.formatINR(r.paidAmount) + '</strong></div>' +
      '        <div style="display:flex;justify-content:space-between;font-size:16px;color:' + (r.balance > 0 ? 'var(--danger-text)' : 'var(--success-text)') + ';"><strong>Remaining Balance</strong><strong class="num">' + global.MLCStore.formatINR(r.balance) + '</strong></div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderRepairInvoice(repairId) {
    var st = global.MLCStore.getState();
    var s = st.settings;
    var esc = global.MLCStore.escapeHtml;
    var r = st.repairs.find(function (x) { return x.id === repairId; });
    if (!r) return '<div class="card card-body">Repair job not found.</div>';
    recalcRepair(r);
    if (!r.invoiceId && r.status !== 'Cancelled') {
      r.invoiceId = st.settings.invoicePrefix + r.id;
      global.MLCStore.saveState();
    }
    var waUrl = global.MLCStore.buildWhatsAppUrl(r.customerMobile, '*' + s.shopName + ' — Repair Bill*\nJob ID: ' + r.id + '\nProduct: ' + r.productType + ' ' + r.brand + '\nTotal: ' + global.MLCStore.formatINR(r.totalCost) + '\nPaid: ' + global.MLCStore.formatINR(r.paidAmount) + '\nBalance: ' + global.MLCStore.formatINR(r.balance));

    return (
      '<div class="invoice-top-bar no-print">' +
      '  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
      '    <a href="#/admin/repair/' + encodeURIComponent(r.id) + '" class="btn btn-outline btn-sm">← Back to Job</a>' +
      '    <span class="badge badge-neutral num">Paid: ' + global.MLCStore.formatINRCompact(r.paidAmount) + ' | Balance: ' + global.MLCStore.formatINRCompact(r.balance) + '</span>' +
      '  </div>' +
      '  <div class="page-header-actions" style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '    <button type="button" onclick="window.print()" class="btn btn-outline btn-sm">Download PDF</button>' +
      '    <button type="button" onclick="window.print()" class="btn btn-primary btn-sm">Print Invoice</button>' +
      '    <a href="' + waUrl + '" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">Share on WhatsApp</a>' +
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
      '      <div style="font-size:22px;font-weight:800;color:#0F1E36;">REPAIR INVOICE</div>' +
      '      <div style="font-size:13.5px;font-weight:700;margin-top:4px;"># ' + esc(r.id) + '</div>' +
      '      <div style="font-size:12.5px;color:#4B5563;margin-top:2px;">Received: ' + esc(r.dateReceived) + '</div>' +
      '      <div style="margin-top:8px;"><span class="badge ' + (r.balance <= 0 ? 'badge-success' : 'badge-warning') + '">' + esc(r.status) + '</span></div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="invoice-meta-box">' +
      '    <div>' +
      '      <div class="invoice-meta-label">Customer &amp; Product Details</div>' +
      '      <div style="font-size:15px;font-weight:700;color:#0F1E36;">' + esc(r.customerName) + '</div>' +
      '      <div style="color:#374151;">Mobile: <strong>' + esc(r.customerMobile) + '</strong></div>' +
      '      <div style="color:#4B5563;margin-top:4px;">' + esc(r.productType + ' — ' + r.brand + ' ' + r.model) + '</div>' +
      '    </div>' +
      '    <div>' +
      '      <div class="invoice-meta-label">Diagnosis &amp; UPI Details</div>' +
      '      <div style="color:#111827;"><strong>Diagnosis:</strong> ' + esc(r.diagnosis || '-') + '</div>' +
      (r.workDetails ? '<div style="color:#374151;">Work: ' + esc(r.workDetails) + '</div>' : '') +
      '      <div style="color:#374151;margin-top:4px;"><strong>UPI ID:</strong> ' + esc(s.upiId) + '</div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="invoice-items-box table-wrap">' +
      '    <table class="table"><thead><tr><th>ITEM / SERVICE</th><th>QTY</th><th class="text-right">RATE</th><th class="text-right">AMOUNT</th></tr></thead><tbody>' +
      r.spareParts.map(function (sp) {
        return '<tr><td><strong>' + esc(sp.name) + '</strong></td><td class="num">' + sp.qty + '</td><td class="text-right num">' + global.MLCStore.formatINR(sp.unitPrice) + '</td><td class="text-right num"><strong>' + global.MLCStore.formatINR(sp.qty * sp.unitPrice) + '</strong></td></tr>';
      }).join('') +
      (r.inspectionCharges ? '<tr><td>Inspection Charges</td><td>1</td><td class="text-right num">' + global.MLCStore.formatINR(r.inspectionCharges) + '</td><td class="text-right num">' + global.MLCStore.formatINR(r.inspectionCharges) + '</td></tr>' : '') +
      '<tr><td>Labour Charges</td><td>1</td><td class="text-right num">' + global.MLCStore.formatINR(r.labourCharges) + '</td><td class="text-right num">' + global.MLCStore.formatINR(r.labourCharges) + '</td></tr>' +
      (r.additionalCharges ? '<tr><td>Additional Charges</td><td>1</td><td class="text-right num">' + global.MLCStore.formatINR(r.additionalCharges) + '</td><td class="text-right num">' + global.MLCStore.formatINR(r.additionalCharges) + '</td></tr>' : '') +
      '    </tbody></table>' +
      '  </div>' +
      '  <div class="invoice-summary-grid">' +
      '    <div>' +
      '      <div class="invoice-meta-label">Amount in Words</div>' +
      '      <div style="font-weight:700;font-size:13.5px;color:#0F1E36;margin-bottom:14px;">' + esc(global.MLCStore.amountInWords(r.totalCost)) + '</div>' +
      '      <div class="invoice-meta-label">Terms &amp; Conditions</div>' +
      '      <div style="font-size:12px;color:#4B5563;">' + esc(s.invoiceTerms) + '</div>' +
      '    </div>' +
      '    <div class="invoice-totals-box">' +
      (r.discount ? '<div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Discount</span><span class="num">-' + global.MLCStore.formatINR(r.discount) + '</span></div>' : '') +
      '      <div style="display:flex;justify-content:space-between;font-weight:800;font-size:17px;border-top:2px solid #0F1E36;padding:8px 0 6px;color:#0F1E36;"><span>Total Repair Bill</span><span class="num">' + global.MLCStore.formatINR(r.totalCost) + '</span></div>' +
      '      <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Paid / Advance</span><span class="num">' + global.MLCStore.formatINR(r.paidAmount) + '</span></div>' +
      '      <div style="display:flex;justify-content:space-between;padding:4px 0;font-weight:700;color:' + (r.balance > 0 ? '#B91C1C' : '#15803D') + ';"><span>Remaining Balance</span><span class="num">' + global.MLCStore.formatINR(r.balance) + '</span></div>' +
      '    </div>' +
      '  </div>' +
      '</div>'
    );
  }

  function bindEvents(section, rerender) {
    if (section === 'repairs') {
      document.querySelectorAll('[data-rep-filter]').forEach(function (btn) {
        btn.addEventListener('click', function () { repairStatusFilter = btn.getAttribute('data-rep-filter'); repairPage = 1; rerender(); });
      });
      document.querySelectorAll('[data-rep-page]').forEach(function (btn) {
        btn.addEventListener('click', function () { repairPage = Number(btn.getAttribute('data-rep-page')) || 1; rerender(); });
      });
    }

    if (section === 'repair-new') {
      var cSel = document.getElementById('rep-cust-sel');
      var cn = document.getElementById('rep-cname');
      var cm = document.getElementById('rep-cmob');
      function syncCust() {
        if (!cSel || !cSel.value) return;
        var c = global.MLCStore.getState().customers.find(function (x) { return x.id === cSel.value; });
        if (c) { cn.value = c.name; cm.value = c.mobile; }
      }
      if (cSel) { syncCust(); cSel.addEventListener('change', syncCust); }

      var rnForm = document.getElementById('repair-new-form');
      if (rnForm) {
        rnForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var st = global.MLCStore.getState();
          var fd = new FormData(rnForm);
          var cname = global.MLCStore.cleanText(fd.get('customerName'));
          var cmob = global.MLCStore.cleanDigits(fd.get('customerMobile'), 10);
          var complaint = global.MLCStore.cleanText(fd.get('complaint'));
          if (!cname || cmob.length !== 10 || !complaint) {
            global.MLCApp.toast('Enter Customer Name, a valid 10-digit Mobile Number, and Problem/Complaint.', 'danger');
            return;
          }
          var repId = global.MLCStore.nextId('repair', st.settings.repairPrefix);
          var adv = global.MLCStore.safeNonNegMoney(fd.get('advancePaid'));
          var custId = fd.get('customerId') || null;
          var job = {
            id: repId, customerId: custId, customerName: cname, customerMobile: cmob,
            productType: fd.get('productType'), brand: global.MLCStore.cleanText(fd.get('brand')) || '-', model: global.MLCStore.cleanText(fd.get('model')),
            description: '', complaint: complaint,
            accessoriesReceived: global.MLCStore.cleanText(fd.get('accessoriesReceived')), condition: global.MLCStore.cleanText(fd.get('condition')),
            dateReceived: global.MLCStore.todayISO(), expectedDelivery: fd.get('expectedDelivery'),
            estimatedCharges: global.MLCStore.safeNonNegMoney(fd.get('estimatedCharges')),
            diagnosis: '', workDetails: '', spareParts: [],
            inspectionCharges: 0, labourCharges: st.settings.defaultLabourCharge, additionalCharges: 0, discount: 0,
            totalCost: st.settings.defaultLabourCharge, advancePaid: adv, paidAmount: adv,
            balance: Math.max(0, st.settings.defaultLabourCharge - adv),
            status: 'Received', invoiceId: null, customerNotes: global.MLCStore.cleanText(fd.get('customerNotes')), repairNotes: ''
          };
          st.repairs.unshift(job);
          if (adv > 0) {
            st.payments.unshift({
              id: global.MLCStore.nextId('payment', 'PAY-'),
              date: global.MLCStore.todayISO(), customerId: custId, customerName: cname,
              targetType: 'Repair', targetId: repId, amount: adv, method: fd.get('advanceMethod'), reference: '', notes: 'Optional repair advance'
            });
          }
          global.MLCStore.saveState();
          global.MLCApp.toast('Repair Job ' + repId + ' registered!', 'success');
          global.location.hash = '#/admin/repair/' + encodeURIComponent(repId);
        });
      }
    }

    if (section === 'repair-details') {
      var updForm = document.getElementById('repair-update-form');
      var repId = updForm ? updForm.getAttribute('data-rep-id') : null;
      var job = global.MLCStore.getState().repairs.find(function (r) { return r.id === repId; });
      if (!job) return;

      updForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(updForm);
        var prevStatus = job.status;
        var nextStatus = fd.get('status');
        if (prevStatus !== 'Cancelled' && nextStatus === 'Cancelled') {
          (job.spareParts || []).forEach(function (sp) {
            if (!sp.isCustom && sp.productId) {
              global.MLCStore.adjustStock(sp.productId, Number(sp.qty), 'Repair Cancelled Restock', job.id, 'Restored on repair cancellation');
            }
          });
        }
        job.status = nextStatus;
        job.expectedDelivery = fd.get('expectedDelivery');
        job.diagnosis = global.MLCStore.cleanText(fd.get('diagnosis'));
        job.workDetails = global.MLCStore.cleanText(fd.get('workDetails'));
        job.inspectionCharges = global.MLCStore.safeNonNegMoney(fd.get('inspectionCharges'));
        job.labourCharges = global.MLCStore.safeNonNegMoney(fd.get('labourCharges'));
        job.additionalCharges = global.MLCStore.safeNonNegMoney(fd.get('additionalCharges'));
        job.discount = global.MLCStore.safeNonNegMoney(fd.get('discount'));
        recalcRepair(job);
        global.MLCStore.saveState();
        global.MLCApp.toast(nextStatus === 'Cancelled' ? 'Repair cancelled & spare parts restored to stock.' : 'Repair job updated.', 'success');
        rerender();
      });

      var spForm = document.getElementById('add-spare-form');
      if (spForm) {
        spForm.addEventListener('submit', function (e) {
          e.preventDefault();
          if (job.status === 'Cancelled') {
            global.MLCApp.toast('Cannot add spare parts to a cancelled repair job.', 'danger');
            return;
          }
          var fd = new FormData(spForm);
          var pid = fd.get('productId');
          var qty = Math.floor(Number(fd.get('qty')) || 0);
          if (qty < 1) { global.MLCApp.toast('Quantity must be at least 1.', 'danger'); return; }
          var res = global.MLCStore.adjustStock(pid, -qty, 'Repair Consumption', job.id, 'Spare used in ' + job.id);
          if (!res.ok) { global.MLCApp.toast(res.error, 'danger'); return; }
          job.spareParts.push({ productId: res.product.id, code: res.product.code, name: res.product.name, qty: qty, unitPrice: res.product.sellingPrice, isCustom: false });
          recalcRepair(job);
          global.MLCStore.saveState();
          global.MLCApp.toast('Spare part added & stock updated.', 'success');
          rerender();
        });
      }

      var customBtn = document.getElementById('add-custom-part-btn');
      if (customBtn) {
        customBtn.addEventListener('click', function () {
          global.MLCApp.openModal('Add Custom Repair Item',
            '<form id="custom-part-form"><div class="form-grid"><div class="form-group full"><label class="form-label">Part / Item Name *</label><input class="input" name="name" required/></div><div class="form-group"><label class="form-label">Qty *</label><input class="input" type="number" min="1" value="1" name="qty" required/></div><div class="form-group"><label class="form-label">Unit Price (₹) *</label><input class="input" type="number" min="0" step="0.01" name="unitPrice" required/></div></div><div style="margin-top:12px;"><button type="submit" class="btn btn-primary">Add Item</button></div></form>'
          );
          document.getElementById('custom-part-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var fd = new FormData(e.target);
            var pName = global.MLCStore.cleanText(fd.get('name'));
            var qty = Math.floor(Number(fd.get('qty')) || 0);
            if (!pName || qty < 1) { global.MLCApp.toast('Enter valid item name and quantity >= 1.', 'danger'); return; }
            job.spareParts.push({ productId: null, code: 'CUSTOM', name: pName, qty: qty, unitPrice: global.MLCStore.safeNonNegMoney(fd.get('unitPrice')), isCustom: true });
            recalcRepair(job);
            global.MLCStore.saveState();
            global.MLCApp.closeModal();
            rerender();
          });
        });
      }

      document.querySelectorAll('[data-rm-spare]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = Number(btn.getAttribute('data-rm-spare'));
          var removed = job.spareParts.splice(idx, 1)[0];
          if (removed && !removed.isCustom && removed.productId) {
            global.MLCStore.adjustStock(removed.productId, removed.qty, 'Repair Part Reversal', job.id, 'Removed from repair');
          }
          recalcRepair(job);
          global.MLCStore.saveState();
          rerender();
        });
      });

      var payBtn = document.getElementById('rep-record-pay-btn');
      if (payBtn) {
        payBtn.addEventListener('click', function () {
          global.MLCApp.openModal('Record Repair Payment — ' + job.id,
            '<form id="rep-pay-form"><div class="form-grid"><div class="form-group"><label class="form-label">Amount (₹)</label><input class="input" type="number" min="1" step="0.01" max="' + job.balance + '" value="' + job.balance + '" name="amount" required/></div><div class="form-group"><label class="form-label">Method</label><select class="select" name="method"><option>Cash</option><option>UPI</option><option>Bank Transfer</option></select></div><div class="form-group full"><label class="form-label">Reference / Notes</label><input class="input" name="notes"/></div></div><div style="margin-top:12px;"><button type="submit" class="btn btn-primary">Save Payment</button></div></form>'
          );
          document.getElementById('rep-pay-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var fd = new FormData(e.target);
            var amt = global.MLCStore.safeNonNegMoney(fd.get('amount'));
            if (amt <= 0) return;
            if (amt > job.balance) amt = job.balance;
            job.paidAmount = global.MLCStore.roundMoney(job.paidAmount + amt);
            recalcRepair(job);
            var st = global.MLCStore.getState();
            st.payments.unshift({
              id: global.MLCStore.nextId('payment', 'PAY-'),
              date: global.MLCStore.todayISO(), customerId: job.customerId, customerName: job.customerName,
              targetType: 'Repair', targetId: job.id, amount: amt, method: fd.get('method'), reference: '', notes: fd.get('notes') || 'Repair Payment'
            });
            global.MLCStore.saveState();
            global.MLCApp.closeModal();
            global.MLCApp.toast('Payment recorded!', 'success');
            rerender();
          });
        });
      }

      var receiptBtn = document.getElementById('rep-receipt-btn');
      if (receiptBtn) {
        receiptBtn.addEventListener('click', function () {
          var s = global.MLCStore.getState().settings;
          var esc = global.MLCStore.escapeHtml;
          global.MLCApp.openModal('Repair Receipt — ' + job.id,
            '<div style="font-size:13.5px;line-height:1.6;">' +
            '  <strong>' + esc(s.shopName) + '</strong> (Call: ' + esc(s.phone) + ' | WA: ' + esc(s.whatsapp) + ')<br/>' +
            '  <strong>Job ID:</strong> ' + esc(job.id) + ' | <strong>Date:</strong> ' + esc(job.dateReceived) + '<br/>' +
            '  <strong>Customer:</strong> ' + esc(job.customerName) + ' (' + esc(job.customerMobile) + ')<br/>' +
            '  <strong>Product:</strong> ' + esc(job.productType + ' - ' + job.brand + ' ' + job.model) + '<br/>' +
            '  <strong>Complaint:</strong> ' + esc(job.complaint) + '<br/>' +
            '  <strong>Expected Delivery:</strong> ' + esc(job.expectedDelivery) + ' | <strong>Estimated:</strong> ' + global.MLCStore.formatINRCompact(job.estimatedCharges) + '<br/>' +
            '  <strong>Advance Paid:</strong> ' + global.MLCStore.formatINRCompact(job.advancePaid) +
            '</div><div class="no-print" style="margin-top:12px;display:flex;gap:8px;"><button type="button" id="rep-modal-print-btn" class="btn btn-primary btn-sm">Print Receipt</button></div>'
          );
          var mp = document.getElementById('rep-modal-print-btn');
          if (mp) {
            mp.addEventListener('click', function () {
              document.body.classList.add('printing-modal');
              window.print();
              setTimeout(function () { document.body.classList.remove('printing-modal'); }, 300);
            });
          }
        });
      }
    }
  }

  global.MLCAdminRepairs = {
    renderRepairList: renderRepairList,
    renderRepairNew: renderRepairNew,
    renderRepairDetails: renderRepairDetails,
    renderRepairInvoice: renderRepairInvoice,
    bindEvents: bindEvents
  };
})(window);
