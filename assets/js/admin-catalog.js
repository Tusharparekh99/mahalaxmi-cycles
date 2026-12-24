(function (global) {
  'use strict';

  var prodSearch = '';
  var prodCatFilter = 'all';
  var prodPage = 1;
  var invTab = 'all';
  var invPage = 1;
  var ledgerPage = 1;
  var supOrdSearch = '';
  var supOrdStatus = 'All';
  var supOrdPage = 1;

  function getFilteredProductsList() {
    var st = global.MLCStore.getState();
    var q = prodSearch.trim().toLowerCase();
    return st.products.filter(function (p) {
      if (q && p.name.toLowerCase().indexOf(q) === -1 && p.code.toLowerCase().indexOf(q) === -1 && p.brand.toLowerCase().indexOf(q) === -1) return false;
      if (prodCatFilter !== 'all' && p.categoryId !== prodCatFilter) return false;
      return true;
    });
  }

  function renderProdRowsHtml(slice) {
    var esc = global.MLCStore.escapeHtml;
    if (!slice.length) {
      return '<tr><td colspan="8" class="muted" style="text-align:center;padding:24px;">No matching products found.</td></tr>';
    }
    return slice.map(function (p) {
      var stockCls = p.stock <= 0 ? 'badge-danger' : (p.stock <= p.minStock ? 'badge-warning' : 'badge-success');
      var shownPublic = p.active && p.arrived && p.stock > 0;
      return (
        '<tr>' +
        '  <td data-label="SKU"><strong>' + esc(p.code) + '</strong></td>' +
        '  <td data-label="Product"><strong>' + esc(p.name) + '</strong><div class="muted" style="font-size:12px;">' + esc(p.brand) + '</div></td>' +
        '  <td data-label="Category">' + esc(global.MLCStore.getCategoryName(p.categoryId)) + '</td>' +
        '  <td data-label="Sell Price" class="num">' + global.MLCStore.formatINRCompact(p.sellingPrice) + '</td>' +
        '  <td data-label="Stock"><span class="badge ' + stockCls + '">' + p.stock + ' ' + esc(p.unit) + '</span></td>' +
        '  <td data-label="Public Web">' + (shownPublic ? '<span class="badge badge-success">Visible</span>' : '<span class="badge badge-neutral">Hidden</span>') + '</td>' +
        '  <td data-label="Status"><span class="badge ' + (p.active ? 'badge-info' : 'badge-danger') + '">' + (p.active ? 'Active' : 'Inactive') + '</span></td>' +
        '  <td><div style="display:flex;gap:6px;justify-content:flex-end;">' +
        '    <a href="#/admin/product-edit/' + encodeURIComponent(p.id) + '" class="btn btn-outline btn-sm">Edit</a>' +
        '    <button type="button" class="btn btn-ghost btn-sm" data-toggle-prod="' + esc(p.id) + '">' + (p.active ? 'Deactivate' : 'Activate') + '</button>' +
        '  </div></td>' +
        '</tr>'
      );
    }).join('');
  }

  function renderProductsList() {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var list = getFilteredProductsList();
    var pageSize = 8;
    var maxP = Math.max(1, Math.ceil(list.length / pageSize));
    if (prodPage > maxP) prodPage = maxP;
    var slice = list.slice((prodPage - 1) * pageSize, prodPage * pageSize);

    return (
      '<div class="page-header">' +
      '  <div><h1 class="page-title">Product Management</h1><p class="page-sub">Manage Bicycles, Tricycles, Gas Stoves, Accessories &amp; Spare Parts</p></div>' +
      '  <div class="page-header-actions" style="display:flex;gap:8px;flex-wrap:wrap;"><a href="#/admin/pricing" class="btn btn-outline">Manage Pricing</a><a href="#/admin/product-new" class="btn btn-primary">+ Add Product</a></div>' +
      '</div>' +
      '<div class="card adm-filter-bar" style="margin-bottom:14px;padding:12px;display:flex;gap:10px;flex-wrap:wrap;">' +
      '  <input id="adm-prod-search" class="input" style="flex:1;min-width:200px;" placeholder="Search SKU, name or brand..." value="' + esc(prodSearch) + '"/>' +
      '  <select id="adm-prod-cat" class="select" style="width:220px;"><option value="all">All Categories</option>' +
      st.categories.map(function (c) { return '<option value="' + c.id + '" ' + (prodCatFilter === c.id ? 'selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') +
      '  </select>' +
      '</div>' +
      '<div class="card table-wrap">' +
      '  <table class="table table-responsive-cards">' +
      '    <thead><tr><th>SKU</th><th>Product</th><th>Category</th><th>Sell Price</th><th>Stock</th><th>Public Web</th><th>Status</th><th>Actions</th></tr></thead>' +
      '    <tbody id="adm-prod-tbody">' +
      renderProdRowsHtml(slice) +
      '    </tbody>' +
      '  </table>' +
      '</div>' +
      '<div id="adm-prod-pag">' + global.MLCStore.renderPagination(list.length, pageSize, prodPage, 'data-prod-page') + '</div>'
    );
  }

  function renderProductForm(productId) {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var isEdit = !!productId;
    var p = isEdit ? st.products.find(function (x) { return x.id === productId; }) : {
      code: st.settings.skuPrefix + String(st.sequences.product + 1).padStart(4, '0'),
      barcode: '', name: '', categoryId: st.categories[0] ? st.categories[0].id : '', subcategoryId: '',
      brand: '', description: '', specs: '', artType: 'bicycle',
      supplierPrice: 0, minSellingPrice: 0, sellingPrice: 0, discount: 0,
      stock: 0, minStock: 2, unit: 'Piece', arrived: true, active: true, notes: ''
    };
    if (!p) return '<div class="card card-body">Product not found. <a href="#/admin/products" class="btn btn-primary btn-sm">Back</a></div>';

    var currentCat = st.categories.find(function (c) { return c.id === p.categoryId; }) || st.categories[0];
    var subcats = currentCat ? (currentCat.subcategories || []) : [];

    return (
      '<div class="page-header"><div><h1 class="page-title">' + (isEdit ? 'Edit Product' : 'Add New Product') + '</h1><p class="page-sub">SKU codes must be unique across MahaLaxmi Cycles</p></div>' +
      '<a href="#/admin/products" class="btn btn-outline">← Back to Products</a></div>' +
      '<form id="product-form" class="card" data-edit-id="' + esc(productId || '') + '">' +
      '  <div class="card-body">' +
      '    <div class="form-grid">' +
      '      <div class="form-group"><label class="form-label">Product Name *</label><input class="input" name="name" required value="' + esc(p.name) + '"/></div>' +
      '      <div class="form-group"><label class="form-label">Product Code / SKU *</label><input class="input" name="code" required value="' + esc(p.code) + '"/></div>' +
      '      <div class="form-group"><label class="form-label">Barcode (Optional)</label><input class="input" name="barcode" value="' + esc(p.barcode || '') + '"/></div>' +
      '      <div class="form-group"><label class="form-label">Brand *</label><input class="input" name="brand" required value="' + esc(p.brand) + '"/></div>' +
      '      <div class="form-group"><label class="form-label">Main Category *</label><select id="pf-cat" class="select" name="categoryId">' +
      st.categories.map(function (c) { return '<option value="' + c.id + '" ' + (p.categoryId === c.id ? 'selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') +
      '      </select></div>' +
      '      <div class="form-group"><label class="form-label">Subcategory</label><select id="pf-sub" class="select" name="subcategoryId"><option value="">-- Select --</option>' +
      subcats.map(function (sc) { return '<option value="' + sc.id + '" ' + (p.subcategoryId === sc.id ? 'selected' : '') + '>' + esc(sc.name) + '</option>'; }).join('') +
      '      </select></div>' +
      '      <div class="form-group"><label class="form-label">Actual Supplier Price (₹) *</label><input class="input" type="number" step="0.01" min="0" name="supplierPrice" required value="' + p.supplierPrice + '"/></div>' +
      '      <div class="form-group"><label class="form-label">Min Selling Price (₹) *</label><input class="input" type="number" step="0.01" min="0" name="minSellingPrice" required value="' + p.minSellingPrice + '"/></div>' +
      '      <div class="form-group"><label class="form-label">Listed Selling Price (₹) *</label><input class="input" type="number" step="0.01" min="0" name="sellingPrice" required value="' + p.sellingPrice + '"/></div>' +
      '      <div class="form-group"><label class="form-label">' + (isEdit ? 'Current Stock' : 'Opening Stock') + '</label><input class="input" type="number" min="0" name="stock" value="' + p.stock + '" ' + (isEdit ? 'readonly title="Use Inventory module to adjust stock"' : '') + '/></div>' +
      '      <div class="form-group"><label class="form-label">Minimum Stock Alert Level</label><input class="input" type="number" min="0" name="minStock" value="' + p.minStock + '"/></div>' +
      '      <div class="form-group"><label class="form-label">Unit of Measurement</label><select class="select" name="unit"><option ' + (p.unit === 'Piece' ? 'selected' : '') + '>Piece</option><option ' + (p.unit === 'Set' ? 'selected' : '') + '>Set</option><option ' + (p.unit === 'Pair' ? 'selected' : '') + '>Pair</option><option ' + (p.unit === 'Meter' ? 'selected' : '') + '>Meter</option></select></div>' +
      '      <div class="form-group"><label class="form-label">Product Illustration Icon</label><select class="select" name="artType">' +
      ['bicycle', 'mtb', 'kids-bike', 'tricycle', 'gas-glass', 'gas-stove', 'accessory', 'spare'].map(function (t) {
        return '<option value="' + t + '" ' + (p.artType === t ? 'selected' : '') + '>' + t + '</option>';
      }).join('') +
      '      </select></div>' +
      '      <div class="form-group"><label style="display:flex;align-items:center;gap:8px;margin-top:26px;"><input type="checkbox" name="arrived" ' + (p.arrived ? 'checked' : '') + '/> Item Has Arrived (Show on Public Website)</label></div>' +
      '      <div class="form-group full"><label class="form-label">Specifications</label><input class="input" name="specs" value="' + esc(p.specs || '') + '" placeholder="Wheel size, burners, material..."/></div>' +
      '      <div class="form-group full"><label class="form-label">Product Description</label><textarea class="textarea" name="description">' + esc(p.description || '') + '</textarea></div>' +
      '    </div>' +
      '    <div style="margin-top:16px;display:flex;gap:10px;"><button type="submit" class="btn btn-primary">' + (isEdit ? 'Save Changes' : 'Save Product') + '</button></div>' +
      '  </div>' +
      '</form>'
    );
  }

  function renderCategories() {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var sorted = st.categories.slice().sort(function (a, b) { return a.order - b.order; });
    return (
      '<div class="page-header"><div><h1 class="page-title">Category &amp; Subcategory Management</h1><p class="page-sub">Dynamic categories, display order &amp; safe deletion checks</p></div>' +
      '<div class="page-header-actions"><button type="button" id="add-cat-btn" class="btn btn-primary">+ New Main Category</button></div></div>' +
      '<div class="grid-2">' +
      sorted.map(function (c, idx) {
        var prodCount = st.products.filter(function (p) { return p.categoryId === c.id; }).length;
        return (
          '<div class="card">' +
          '  <div class="card-header">' +
          '    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"><strong>' + esc((idx + 1) + '. ' + c.name) + '</strong> <span class="badge ' + (c.active ? 'badge-success' : 'badge-danger') + '">' + (c.active ? 'Active' : 'Inactive') + '</span> <span class="badge badge-neutral">' + prodCount + ' products</span></div>' +
          '    <div style="display:flex;gap:4px;flex-wrap:wrap;">' +
          '      <button type="button" class="btn btn-ghost btn-sm" data-move-cat="' + esc(c.id + '|-1') + '" ' + (idx === 0 ? 'disabled' : '') + ' title="Move Up">↑</button>' +
          '      <button type="button" class="btn btn-ghost btn-sm" data-move-cat="' + esc(c.id + '|1') + '" ' + (idx === sorted.length - 1 ? 'disabled' : '') + ' title="Move Down">↓</button>' +
          '      <button type="button" class="btn btn-outline btn-sm" data-edit-cat="' + esc(c.id) + '">Edit</button>' +
          '      <button type="button" class="btn btn-outline btn-sm" data-add-sub="' + esc(c.id) + '">+ Sub</button>' +
          '      <button type="button" class="btn btn-ghost btn-sm" data-toggle-cat="' + esc(c.id) + '">' + (c.active ? 'Hide' : 'Show') + '</button>' +
          '      <button type="button" class="btn btn-ghost btn-sm" data-del-cat="' + esc(c.id) + '">Delete</button>' +
          '    </div>' +
          '  </div>' +
          '  <div class="card-body">' +
          '    <p class="muted" style="margin:0 0 10px;font-size:12.5px;">' + esc(c.description || '') + '</p>' +
          '    <div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          (c.subcategories || []).map(function (sc) {
            return '<span class="badge badge-info">' + esc(sc.name) + ' <button type="button" data-del-sub="' + esc(c.id + '|' + sc.id) + '" style="border:none;background:transparent;cursor:pointer;font-weight:700;padding:0 2px;">×</button></span>';
          }).join('') +
          '    </div>' +
          '  </div>' +
          '</div>'
        );
      }).join('') +
      '</div>'
    );
  }

  function renderPricing() {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    return (
      '<div class="page-header"><div><h1 class="page-title">Pricing Management (Negotiation Control)</h1><p class="page-sub">Maintain Actual Supplier Price, Minimum Floor Price, and Listed Selling Price for smart customer bargaining</p></div></div>' +
      '<div class="card table-wrap">' +
      '  <table class="table table-responsive-cards">' +
      '    <thead><tr><th>Product</th><th>Supplier Cost (₹)</th><th>Min Selling Price (₹)</th><th>Listed Price (₹)</th><th>Min Margin</th><th>Action</th></tr></thead>' +
      '    <tbody>' +
      st.products.map(function (p) {
        var minMargin = global.MLCStore.roundMoney(p.minSellingPrice - p.supplierPrice);
        return (
          '<tr data-price-row="' + esc(p.id) + '">' +
          '  <td data-label="Product"><strong>' + esc(p.name) + '</strong><div class="muted" style="font-size:11.5px;">' + esc(p.code) + '</div></td>' +
          '  <td data-label="Supplier Cost"><input class="input" type="number" step="0.01" data-pfield="supplierPrice" value="' + p.supplierPrice + '" style="max-width:120px;"/></td>' +
          '  <td data-label="Min Price"><input class="input" type="number" step="0.01" data-pfield="minSellingPrice" value="' + p.minSellingPrice + '" style="max-width:120px;"/></td>' +
          '  <td data-label="Listed Price"><input class="input" type="number" step="0.01" data-pfield="sellingPrice" value="' + p.sellingPrice + '" style="max-width:120px;"/></td>' +
          '  <td data-label="Min Margin"><span class="badge ' + (minMargin >= 0 ? 'badge-success' : 'badge-danger') + ' num">' + global.MLCStore.formatINRCompact(minMargin) + '</span></td>' +
          '  <td><button type="button" class="btn btn-primary btn-sm" data-save-price="' + esc(p.id) + '">Save</button></td>' +
          '</tr>'
        );
      }).join('') +
      '    </tbody>' +
      '  </table>' +
      '</div>'
    );
  }

  function renderInventory() {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var costVal = st.products.reduce(function (s, p) { return s + Number(p.stock) * Number(p.supplierPrice); }, 0);
    var sellVal = st.products.reduce(function (s, p) { return s + Number(p.stock) * Number(p.sellingPrice); }, 0);

    var filtered = st.products.filter(function (p) {
      if (invTab === 'low') return p.stock > 0 && p.stock <= p.minStock;
      if (invTab === 'out') return p.stock <= 0;
      return true;
    });
    var pageSize = 8;
    var maxP = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (invPage > maxP) invPage = maxP;
    var slice = filtered.slice((invPage - 1) * pageSize, invPage * pageSize);

    return (
      '<div class="page-header"><div><h1 class="page-title">Inventory &amp; Stock Management</h1><p class="page-sub">Live stock levels, valuation, adjustments &amp; movement history</p></div>' +
      '<div class="page-header-actions" style="display:flex;gap:8px;"><a href="#/admin/stock-history" class="btn btn-outline">Movement Ledger</a><a href="#/admin/order-new" class="btn btn-whatsapp">+ Order Stock</a></div></div>' +
      '<div class="kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));">' +
      '  <div class="card kpi-card"><div class="kpi-label">Stock Valuation (Cost)</div><div class="kpi-value num">' + global.MLCStore.formatINRCompact(costVal) + '</div></div>' +
      '  <div class="card kpi-card"><div class="kpi-label">Stock Valuation (Retail)</div><div class="kpi-value num">' + global.MLCStore.formatINRCompact(sellVal) + '</div></div>' +
      '  <div class="card kpi-card"><div class="kpi-label">Low Stock Alerts</div><div class="kpi-value num" style="color:var(--warning-text);">' + st.products.filter(function (p) { return p.stock > 0 && p.stock <= p.minStock; }).length + '</div></div>' +
      '  <div class="card kpi-card"><div class="kpi-label">Out of Stock</div><div class="kpi-value num" style="color:var(--danger-text);">' + st.products.filter(function (p) { return p.stock <= 0; }).length + '</div></div>' +
      '</div>' +
      '<div class="tabs">' +
      '  <button type="button" class="tab-btn ' + (invTab === 'all' ? 'active' : '') + '" data-inv-tab="all">All Stock (' + st.products.length + ')</button>' +
      '  <button type="button" class="tab-btn ' + (invTab === 'low' ? 'active' : '') + '" data-inv-tab="low">Low Stock</button>' +
      '  <button type="button" class="tab-btn ' + (invTab === 'out' ? 'active' : '') + '" data-inv-tab="out">Out of Stock</button>' +
      '</div>' +
      '<div class="card table-wrap">' +
      '  <table class="table table-responsive-cards">' +
      '    <thead><tr><th>SKU</th><th>Product</th><th>Available</th><th>Min Level</th><th>Cost Value</th><th>Adjust Stock</th></tr></thead>' +
      '    <tbody>' +
      slice.map(function (p) {
        var bCls = p.stock <= 0 ? 'badge-danger' : (p.stock <= p.minStock ? 'badge-warning' : 'badge-success');
        return (
          '<tr>' +
          '  <td data-label="SKU"><strong>' + esc(p.code) + '</strong></td>' +
          '  <td data-label="Product"><strong>' + esc(p.name) + '</strong></td>' +
          '  <td data-label="Available"><span class="badge ' + bCls + '">' + p.stock + ' ' + esc(p.unit) + '</span></td>' +
          '  <td data-label="Min Level" class="num">' + p.minStock + '</td>' +
          '  <td data-label="Cost Value" class="num">' + global.MLCStore.formatINRCompact(p.stock * p.supplierPrice) + '</td>' +
          '  <td><div style="display:flex;gap:6px;justify-content:flex-end;">' +
          '    <button type="button" class="btn btn-primary btn-sm" data-adj-stock="' + esc(p.id + '|1') + '">+ Add</button>' +
          '    <button type="button" class="btn btn-outline btn-sm" data-adj-stock="' + esc(p.id + '|-1') + '">- Reduce</button>' +
          '  </div></td>' +
          '</tr>'
        );
      }).join('') +
      '    </tbody>' +
      '  </table>' +
      '</div>' +
      global.MLCStore.renderPagination(filtered.length, pageSize, invPage, 'data-inv-page')
    );
  }

  function renderStockHistory() {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var pageSize = 8;
    var maxP = Math.max(1, Math.ceil(st.stockLedger.length / pageSize));
    if (ledgerPage > maxP) ledgerPage = maxP;
    var slice = st.stockLedger.slice((ledgerPage - 1) * pageSize, ledgerPage * pageSize);

    return (
      '<div class="page-header"><div><h1 class="page-title">Stock Movement History</h1><p class="page-sub">Immutable audit ledger of every stock change</p></div>' +
      '<a href="#/admin/inventory" class="btn btn-outline">← Back to Inventory</a></div>' +
      '<div class="card table-wrap">' +
      '  <table class="table table-responsive-cards">' +
      '    <thead><tr><th>Date</th><th>Product</th><th>Type</th><th>Prev</th><th>Change</th><th>New</th><th>Ref</th><th>Admin / Remarks</th></tr></thead>' +
      '    <tbody>' +
      slice.map(function (l) {
        var cls = l.delta >= 0 ? 'badge-success' : 'badge-danger';
        return (
          '<tr>' +
          '  <td data-label="Date">' + esc(l.date) + '</td>' +
          '  <td data-label="Product"><strong>' + esc(l.productName) + '</strong></td>' +
          '  <td data-label="Type">' + esc(l.type) + '</td>' +
          '  <td data-label="Prev" class="num">' + l.prevQty + '</td>' +
          '  <td data-label="Change"><span class="badge ' + cls + ' num">' + (l.delta > 0 ? '+' + l.delta : l.delta) + '</span></td>' +
          '  <td data-label="New" class="num"><strong>' + l.newQty + '</strong></td>' +
          '  <td data-label="Ref">' + esc(l.ref) + '</td>' +
          '  <td data-label="Remarks">' + esc(l.user + (l.remarks ? ' — ' + l.remarks : '')) + '</td>' +
          '</tr>'
        );
      }).join('') +
      '    </tbody>' +
      '  </table>' +
      '</div>' +
      global.MLCStore.renderPagination(st.stockLedger.length, pageSize, ledgerPage, 'data-ledger-page')
    );
  }

  function getFilteredOrders() {
    var st = global.MLCStore.getState();
    var q = supOrdSearch.trim().toLowerCase();
    return st.supplierOrders.filter(function (o) {
      if (supOrdStatus !== 'All' && o.status !== supOrdStatus) return false;
      if (q && o.id.toLowerCase().indexOf(q) === -1 && o.supplierName.toLowerCase().indexOf(q) === -1 && String(o.supplierWhatsapp || '').indexOf(q) === -1) return false;
      return true;
    });
  }

  function renderOrderRowsHtml(slice) {
    var esc = global.MLCStore.escapeHtml;
    if (!slice.length) {
      return '<tr><td colspan="6" class="muted" style="text-align:center;padding:24px;">No supplier orders match your filter.</td></tr>';
    }
    return slice.map(function (o) {
      var bCls = o.status === 'Received' ? 'badge-success' : (o.status === 'Ordered' ? 'badge-info' : (o.status === 'Cancelled' ? 'badge-danger' : 'badge-warning'));
      var itemsSummary = o.items.map(function (it) { return esc(it.name) + ' × ' + it.qty; }).join('<br/>');
      return (
        '<tr>' +
        '  <td data-label="Order ID"><strong>' + esc(o.id) + '</strong></td>' +
        '  <td data-label="Date">' + esc(o.date) + '</td>' +
        '  <td data-label="Supplier"><strong>' + esc(o.supplierName) + '</strong><div class="muted" style="font-size:12px;">WA: ' + esc(o.supplierWhatsapp) + '</div></td>' +
        '  <td data-label="Items">' + itemsSummary + '</td>' +
        '  <td data-label="Status"><span class="badge ' + bCls + '">' + esc(o.status) + '</span></td>' +
        '  <td><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">' +
        (o.status !== 'Cancelled' ? '<button type="button" class="btn btn-whatsapp btn-sm" data-send-wa-order="' + esc(o.id) + '">Send WhatsApp</button>' : '') +
        (o.status === 'Draft' || o.status === 'Ordered' ? '<button type="button" class="btn btn-primary btn-sm" data-recv-order="' + esc(o.id) + '">Mark Received</button><button type="button" class="btn btn-ghost btn-sm" data-cancel-order="' + esc(o.id) + '">Cancel</button>' : '') +
        '  </div></td>' +
        '</tr>'
      );
    }).join('');
  }

  function renderSupplierOrders() {
    var esc = global.MLCStore.escapeHtml;
    var list = getFilteredOrders();
    var pageSize = 8;
    var maxP = Math.max(1, Math.ceil(list.length / pageSize));
    if (supOrdPage > maxP) supOrdPage = maxP;
    var slice = list.slice((supOrdPage - 1) * pageSize, supOrdPage * pageSize);

    return (
      '<div class="page-header"><div><h1 class="page-title">Supplier Orders (WhatsApp)</h1><p class="page-sub">Add Supplier Name &amp; WhatsApp, choose products &amp; qty, send via WhatsApp, and mark Received to update stock &amp; Public Website</p></div>' +
      '<div class="page-header-actions"><a href="#/admin/order-new" class="btn btn-whatsapp">+ Create Supplier Order</a></div></div>' +
      '<div class="card" style="padding:12px;margin-bottom:12px;"><input id="ord-search-inp" class="input" placeholder="Search order ID, supplier name or WhatsApp..." value="' + esc(supOrdSearch) + '"/></div>' +
      '<div class="tabs-bar-wrap"><button type="button" class="tabs-scroll-btn" data-tabs-scroll="-1" aria-label="Previous statuses">‹</button><div class="tabs" style="border:none;padding-bottom:4px;">' +
      ['All', 'Draft', 'Ordered', 'Received', 'Cancelled'].map(function (stOpt) {
        return '<button type="button" class="tab-btn ' + (supOrdStatus === stOpt ? 'active' : '') + '" data-ord-status="' + stOpt + '">' + stOpt + '</button>';
      }).join('') +
      '</div><button type="button" class="tabs-scroll-btn" data-tabs-scroll="1" aria-label="More statuses">›</button></div>' +
      '<div class="card table-wrap">' +
      '  <table class="table table-responsive-cards">' +
      '    <thead><tr><th>Order ID</th><th>Date</th><th>Supplier &amp; WhatsApp</th><th>Products &amp; Qty</th><th>Status</th><th>Actions</th></tr></thead>' +
      '    <tbody id="adm-ord-tbody">' + renderOrderRowsHtml(slice) + '</tbody>' +
      '  </table>' +
      '</div>' +
      '<div id="adm-ord-pag">' + global.MLCStore.renderPagination(list.length, pageSize, supOrdPage, 'data-ord-page') + '</div>'
    );
  }

  function renderOrderNew() {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var recentSuppliers = Array.from(new Set(st.supplierOrders.map(function (o) { return o.supplierName + '|' + o.supplierWhatsapp; })));
    return (
      '<div class="page-header"><div><h1 class="page-title">Create Supplier Order</h1><p class="page-sub">No Supplier ID required — send item list straight to Supplier WhatsApp</p></div>' +
      '<a href="#/admin/orders" class="btn btn-outline">← Back to Orders</a></div>' +
      '<form id="supplier-order-form" class="card">' +
      '  <div class="card-body">' +
      (recentSuppliers.length
        ? '<div style="margin-bottom:12px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;"><span class="muted" style="font-size:12px;">Quick-pick supplier:</span>' +
          recentSuppliers.map(function (rs) {
            var parts = rs.split('|');
            return '<button type="button" class="btn btn-outline btn-sm" data-pick-sup="' + esc(rs) + '">' + esc(parts[0]) + '</button>';
          }).join('') + '</div>'
        : '') +
      '    <div class="form-grid" style="margin-bottom:16px;">' +
      '      <div class="form-group"><label class="form-label">Supplier Name *</label><input id="ord-sup-name" class="input" name="supplierName" required placeholder="e.g. Patel Cycle Distributors"/></div>' +
      '      <div class="form-group"><label class="form-label">Supplier WhatsApp Number *</label><input id="ord-sup-wa" class="input" type="tel" inputmode="numeric" maxlength="10" name="supplierWhatsapp" required placeholder="10-digit WhatsApp number"/></div>' +
      '      <div class="form-group full"><label class="form-label">Order Notes</label><input class="input" name="notes" placeholder="Urgent delivery / transport note"/></div>' +
      '    </div>' +
      '    <h3 style="margin:0 0 10px;">Products &amp; Quantities</h3>' +
      '    <div id="order-items-wrap" style="display:flex;flex-direction:column;gap:10px;margin-bottom:12px;">' +
      renderOrderRowHtml(st.products, 0) +
      '    </div>' +
      '    <button type="button" id="add-order-row-btn" class="btn btn-outline btn-sm">+ Add Another Product</button>' +
      '    <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap;">' +
      '      <button type="submit" data-mode="Draft" class="btn btn-outline">Save as Draft</button>' +
      '      <button type="submit" data-mode="Ordered" class="btn btn-whatsapp">📲 Save &amp; Send on WhatsApp</button>' +
      '    </div>' +
      '  </div>' +
      '</form>'
    );
  }

  function renderOrderRowHtml(products, idx) {
    var esc = global.MLCStore.escapeHtml;
    return (
      '<div class="card ord-row-grid" data-ord-row="' + idx + '">' +
      '  <select class="select" name="productId">' +
      products.map(function (p) {
        return '<option value="' + p.id + '" data-cost="' + p.supplierPrice + '">' + esc(p.code + ' — ' + p.name + ' (Stock: ' + p.stock + ')') + '</option>';
      }).join('') +
      '  </select>' +
      '  <input class="input" type="number" name="qty" min="1" value="5" placeholder="Qty" required/>' +
      '  <input class="input" type="number" step="0.01" name="unitCost" min="0" value="' + (products[0] ? products[0].supplierPrice : 0) + '" placeholder="Est Cost ₹"/>' +
      '  <button type="button" class="btn btn-ghost btn-sm" data-rm-ord-row="1">✕</button>' +
      '</div>'
    );
  }

  function sendOrderWhatsApp(order) {
    var st = global.MLCStore.getState();
    var lines = [
      '*Order from ' + st.settings.shopName + '*',
      'Order ID: ' + order.id,
      'Date: ' + order.date,
      '',
      '*Items Required:*'
    ];
    order.items.forEach(function (it, i) {
      lines.push((i + 1) + '. ' + it.name + ' — Qty: ' + it.qty);
    });
    if (order.notes) lines.push('', 'Note: ' + order.notes);
    lines.push('', 'Please confirm availability & dispatch.');
    if (order.status === 'Draft') {
      order.status = 'Ordered';
      global.MLCStore.saveState();
    }
    var url = global.MLCStore.buildWhatsAppUrl(order.supplierWhatsapp, lines.join('\n'));
    window.open(url, '_blank', 'noopener');
    global.MLCApp.toast('WhatsApp message prepared & Order marked as Ordered.', 'success');
  }

  function bindEvents(section, rerender) {
    if (section === 'products') {
      function bindProdRowToggles() {
        document.querySelectorAll('[data-toggle-prod]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var id = btn.getAttribute('data-toggle-prod');
            var p = global.MLCStore.getState().products.find(function (x) { return x.id === id; });
            if (p) {
              p.active = !p.active;
              global.MLCStore.saveState();
              global.MLCApp.toast('Product ' + (p.active ? 'activated' : 'deactivated') + '.', 'info');
              refreshProductsTable();
            }
          });
        });
      }
      function bindProdPageBtns() {
        document.querySelectorAll('[data-prod-page]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            prodPage = Number(btn.getAttribute('data-prod-page')) || 1;
            refreshProductsTable();
          });
        });
      }
      function refreshProductsTable() {
        var tbody = document.getElementById('adm-prod-tbody');
        var pag = document.getElementById('adm-prod-pag');
        if (!tbody || !pag) { rerender(); return; }
        var list = getFilteredProductsList();
        var pageSize = 8;
        var maxP = Math.max(1, Math.ceil(list.length / pageSize));
        if (prodPage > maxP) prodPage = maxP;
        var slice = list.slice((prodPage - 1) * pageSize, prodPage * pageSize);
        tbody.innerHTML = renderProdRowsHtml(slice);
        pag.innerHTML = global.MLCStore.renderPagination(list.length, pageSize, prodPage, 'data-prod-page');
        bindProdRowToggles();
        bindProdPageBtns();
      }
      var sEl = document.getElementById('adm-prod-search');
      var cEl = document.getElementById('adm-prod-cat');
      if (sEl) sEl.addEventListener('input', function () { prodSearch = sEl.value; prodPage = 1; refreshProductsTable(); });
      if (cEl) cEl.addEventListener('change', function () { prodCatFilter = cEl.value; prodPage = 1; refreshProductsTable(); });
      bindProdPageBtns();
      bindProdRowToggles();
    }

    if (section === 'product-form') {
      var pfCat = document.getElementById('pf-cat');
      var pfSub = document.getElementById('pf-sub');
      if (pfCat && pfSub) {
        pfCat.addEventListener('change', function () {
          var cat = global.MLCStore.getState().categories.find(function (c) { return c.id === pfCat.value; });
          var subs = cat ? (cat.subcategories || []) : [];
          pfSub.innerHTML = '<option value="">-- Select --</option>' + subs.map(function (sc) {
            return '<option value="' + sc.id + '">' + global.MLCStore.escapeHtml(sc.name) + '</option>';
          }).join('');
        });
      }
      var pForm = document.getElementById('product-form');
      if (pForm) {
        pForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var st = global.MLCStore.getState();
          var cleanText = global.MLCStore.cleanText;
          var fd = new FormData(pForm);
          var editId = pForm.getAttribute('data-edit-id');
          var name = cleanText(fd.get('name'));
          var code = cleanText(fd.get('code'));
          var brand = cleanText(fd.get('brand'));
          if (!name || !code || !brand) {
            global.MLCApp.toast('Product Name, Code/SKU, and Brand cannot be blank.', 'danger');
            return;
          }
          var dup = st.products.find(function (x) { return x.code.toLowerCase() === code.toLowerCase() && x.id !== editId; });
          if (dup) {
            global.MLCApp.toast('Product code ' + code + ' already exists! Codes must be unique.', 'danger');
            return;
          }
          var supplierPrice = global.MLCStore.roundMoney(fd.get('supplierPrice'));
          var minSellingPrice = global.MLCStore.roundMoney(fd.get('minSellingPrice'));
          var sellingPrice = global.MLCStore.roundMoney(fd.get('sellingPrice'));
          if (supplierPrice < 0 || minSellingPrice < 0 || sellingPrice < 0) {
            global.MLCApp.toast('Prices cannot be negative.', 'danger');
            return;
          }
          if (minSellingPrice < supplierPrice) {
            global.MLCApp.toast('Min Selling Price cannot be less than Supplier Price.', 'warning');
            return;
          }
          if (sellingPrice < minSellingPrice) {
            global.MLCApp.toast('Listed Selling Price cannot be less than Min Selling Price.', 'warning');
            return;
          }
          var payload = {
            name: name,
            code: code,
            barcode: cleanText(fd.get('barcode')),
            brand: brand,
            categoryId: fd.get('categoryId'),
            subcategoryId: fd.get('subcategoryId'),
            supplierPrice: supplierPrice,
            minSellingPrice: minSellingPrice,
            sellingPrice: sellingPrice,
            unit: fd.get('unit'),
            minStock: Math.max(0, Math.floor(Number(fd.get('minStock')) || 0)),
            artType: fd.get('artType'),
            arrived: !!fd.get('arrived'),
            specs: cleanText(fd.get('specs')),
            description: cleanText(fd.get('description'))
          };
          if (editId) {
            var existing = st.products.find(function (x) { return x.id === editId; });
            Object.assign(existing, payload);
            global.MLCStore.saveState();
            global.MLCApp.toast('Product updated.', 'success');
          } else {
            var opening = Math.max(0, Number(fd.get('stock')) || 0);
            var newId = 'PRD-' + (st.sequences.product + 1);
            st.sequences.product += 1;
            st.products.unshift(Object.assign({ id: newId, discount: 0, stock: 0, active: true, notes: '' }, payload));
            if (opening > 0) {
              global.MLCStore.adjustStock(newId, opening, 'Opening Stock', newId, 'Initial product stock');
            }
            global.MLCStore.saveState();
            global.MLCApp.toast('Product added!', 'success');
          }
          global.location.hash = '#/admin/products';
        });
      }
    }

    if (section === 'categories') {
      var addCatBtn = document.getElementById('add-cat-btn');
      if (addCatBtn) {
        addCatBtn.addEventListener('click', function () {
          global.MLCApp.openModal('New Main Category',
            '<form id="new-cat-form"><div class="form-group" style="margin-bottom:10px;"><label class="form-label">Category Name *</label><input class="input" name="name" required/></div><div class="form-group" style="margin-bottom:12px;"><label class="form-label">Description</label><input class="input" name="description"/></div><button type="submit" class="btn btn-primary">Create Category</button></form>'
          );
          document.getElementById('new-cat-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var fd = new FormData(e.target);
            var cname = global.MLCStore.cleanText(fd.get('name'));
            if (!cname) { global.MLCApp.toast('Category name cannot be blank.', 'danger'); return; }
            var st = global.MLCStore.getState();
            st.categories.push({
              id: 'cat-' + Date.now(),
              name: cname,
              description: global.MLCStore.cleanText(fd.get('description')),
              order: st.categories.length + 1,
              active: true,
              artType: 'spare',
              subcategories: []
            });
            global.MLCStore.saveState();
            global.MLCApp.closeModal();
            global.MLCApp.toast('Category created.', 'success');
            rerender();
          });
        });
      }
      document.querySelectorAll('[data-move-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var parts = btn.getAttribute('data-move-cat').split('|');
          var cid = parts[0];
          var dir = Number(parts[1]);
          var st = global.MLCStore.getState();
          var sorted = st.categories.slice().sort(function (a, b) { return a.order - b.order; });
          var idx = sorted.findIndex(function (c) { return c.id === cid; });
          var swapIdx = idx + dir;
          if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return;
          var tmp = sorted[idx];
          sorted[idx] = sorted[swapIdx];
          sorted[swapIdx] = tmp;
          sorted.forEach(function (c, i) { c.order = i + 1; });
          global.MLCStore.saveState();
          rerender();
        });
      });
      document.querySelectorAll('[data-edit-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var cid = btn.getAttribute('data-edit-cat');
          var cat = global.MLCStore.getState().categories.find(function (c) { return c.id === cid; });
          if (!cat) return;
          var esc = global.MLCStore.escapeHtml;
          global.MLCApp.openModal('Edit Category',
            '<form id="edit-cat-form"><div class="form-group" style="margin-bottom:10px;"><label class="form-label">Category Name *</label><input class="input" name="name" required value="' + esc(cat.name) + '"/></div><div class="form-group" style="margin-bottom:12px;"><label class="form-label">Description</label><input class="input" name="description" value="' + esc(cat.description || '') + '"/></div><button type="submit" class="btn btn-primary">Save Changes</button></form>'
          );
          document.getElementById('edit-cat-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var fd = new FormData(e.target);
            var cname = global.MLCStore.cleanText(fd.get('name'));
            if (!cname) { global.MLCApp.toast('Category name cannot be blank.', 'danger'); return; }
            cat.name = cname;
            cat.description = global.MLCStore.cleanText(fd.get('description'));
            global.MLCStore.saveState();
            global.MLCApp.closeModal();
            global.MLCApp.toast('Category updated.', 'success');
            rerender();
          });
        });
      });
      document.querySelectorAll('[data-add-sub]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var cid = btn.getAttribute('data-add-sub');
          global.MLCApp.openModal('Add Subcategory',
            '<form id="new-sub-form"><div class="form-group" style="margin-bottom:12px;"><label class="form-label">Subcategory Name *</label><input class="input" name="name" required/></div><button type="submit" class="btn btn-primary">Add Subcategory</button></form>'
          );
          document.getElementById('new-sub-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var subName = global.MLCStore.cleanText(new FormData(e.target).get('name'));
            if (!subName) { global.MLCApp.toast('Subcategory name cannot be blank.', 'danger'); return; }
            var cat = global.MLCStore.getState().categories.find(function (c) { return c.id === cid; });
            if (cat) {
              cat.subcategories.push({ id: 'sub-' + Date.now(), name: subName, active: true });
              global.MLCStore.saveState();
              global.MLCApp.closeModal();
              global.MLCApp.toast('Subcategory added.', 'success');
              rerender();
            }
          });
        });
      });
      document.querySelectorAll('[data-toggle-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var cat = global.MLCStore.getState().categories.find(function (c) { return c.id === btn.getAttribute('data-toggle-cat'); });
          if (cat) { cat.active = !cat.active; global.MLCStore.saveState(); rerender(); }
        });
      });
      document.querySelectorAll('[data-del-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var cid = btn.getAttribute('data-del-cat');
          var st = global.MLCStore.getState();
          var refs = st.products.filter(function (p) { return p.categoryId === cid; }).length;
          if (refs > 0) {
            global.MLCApp.toast('Cannot delete category: ' + refs + ' products are linked to it. Reassign or hide instead.', 'danger');
            return;
          }
          st.categories = st.categories.filter(function (c) { return c.id !== cid; });
          global.MLCStore.saveState();
          global.MLCApp.toast('Category removed.', 'info');
          rerender();
        });
      });
      document.querySelectorAll('[data-del-sub]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var parts = btn.getAttribute('data-del-sub').split('|');
          var st = global.MLCStore.getState();
          var refs = st.products.filter(function (p) { return p.subcategoryId === parts[1]; }).length;
          if (refs > 0) {
            global.MLCApp.toast('Cannot delete subcategory: used by ' + refs + ' product(s).', 'danger');
            return;
          }
          var cat = st.categories.find(function (c) { return c.id === parts[0]; });
          if (cat) {
            cat.subcategories = cat.subcategories.filter(function (sc) { return sc.id !== parts[1]; });
            global.MLCStore.saveState();
            rerender();
          }
        });
      });
    }

    if (section === 'pricing') {
      document.querySelectorAll('[data-save-price]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-save-price');
          var row = document.querySelector('[data-price-row="' + pid + '"]');
          var prod = global.MLCStore.getState().products.find(function (p) { return p.id === pid; });
          if (!row || !prod) return;
          var sup = global.MLCStore.roundMoney(row.querySelector('[data-pfield="supplierPrice"]').value);
          var minP = global.MLCStore.roundMoney(row.querySelector('[data-pfield="minSellingPrice"]').value);
          var sell = global.MLCStore.roundMoney(row.querySelector('[data-pfield="sellingPrice"]').value);
          if (sup < 0 || minP < 0 || sell < 0) {
            global.MLCApp.toast('Prices cannot be negative.', 'danger');
            return;
          }
          if (minP < sup) {
            global.MLCApp.toast('Min Selling Price cannot be lower than Supplier Cost.', 'warning');
            return;
          }
          if (sell < minP) {
            global.MLCApp.toast('Listed Price cannot be lower than Min Selling Price.', 'warning');
            return;
          }
          prod.supplierPrice = sup;
          prod.minSellingPrice = minP;
          prod.sellingPrice = sell;
          global.MLCStore.saveState();
          global.MLCApp.toast('Pricing updated for ' + prod.name, 'success');
          rerender();
        });
      });
    }

    if (section === 'inventory') {
      document.querySelectorAll('[data-inv-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () { invTab = btn.getAttribute('data-inv-tab'); invPage = 1; rerender(); });
      });
      document.querySelectorAll('[data-inv-page]').forEach(function (btn) {
        btn.addEventListener('click', function () { invPage = Number(btn.getAttribute('data-inv-page')) || 1; rerender(); });
      });
      document.querySelectorAll('[data-ledger-page]').forEach(function (btn) {
        btn.addEventListener('click', function () { ledgerPage = Number(btn.getAttribute('data-ledger-page')) || 1; rerender(); });
      });
      document.querySelectorAll('[data-adj-stock]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var parts = btn.getAttribute('data-adj-stock').split('|');
          var pid = parts[0];
          var sign = Number(parts[1]);
          var prod = global.MLCStore.getState().products.find(function (p) { return p.id === pid; });
          if (!prod) return;
          global.MLCApp.openModal((sign > 0 ? 'Add Stock — ' : 'Reduce Stock — ') + prod.name,
            '<form id="adj-stock-form"><div class="form-group" style="margin-bottom:10px;"><label class="form-label">Quantity</label><input class="input" type="number" min="1" value="1" name="qty" required/></div><div class="form-group" style="margin-bottom:12px;"><label class="form-label">Reason / Remarks</label><input class="input" name="remarks" required placeholder="e.g. Physical stock count / Damage"/></div><button type="submit" class="btn btn-primary">Confirm Adjustment</button></form>'
          );
          document.getElementById('adj-stock-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var fd = new FormData(e.target);
            var rawQty = Number(fd.get('qty'));
            var remarks = global.MLCStore.cleanText(fd.get('remarks'));
            if (!Number.isFinite(rawQty) || rawQty <= 0) {
              global.MLCApp.toast('Quantity must be a positive number.', 'danger');
              return;
            }
            if (!remarks) {
              global.MLCApp.toast('Please enter a reason or remark.', 'danger');
              return;
            }
            var delta = sign * rawQty;
            var res = global.MLCStore.adjustStock(pid, delta, sign > 0 ? 'Stock Increase' : 'Stock Reduction', 'MANUAL', remarks);
            if (!res.ok) {
              global.MLCApp.toast(res.error, 'danger');
              return;
            }
            global.MLCApp.closeModal();
            global.MLCApp.toast('Stock updated to ' + res.product.stock + '.', 'success');
            rerender();
          });
        });
      });
    }

    if (section === 'orders') {
      function bindOrdActions() {
        document.querySelectorAll('[data-send-wa-order]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var ord = global.MLCStore.getState().supplierOrders.find(function (o) { return o.id === btn.getAttribute('data-send-wa-order'); });
            if (ord) { sendOrderWhatsApp(ord); refreshOrdersTable(); }
          });
        });
        document.querySelectorAll('[data-recv-order]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var ord = global.MLCStore.getState().supplierOrders.find(function (o) { return o.id === btn.getAttribute('data-recv-order'); });
            if (!ord || ord.status === 'Received' || ord.status === 'Cancelled') return;
            ord.status = 'Received';
            ord.items.forEach(function (it) {
              global.MLCStore.adjustStock(it.productId, Number(it.qty), 'Purchase Received', ord.id, 'From ' + ord.supplierName);
              var p = global.MLCStore.getState().products.find(function (x) { return x.id === it.productId; });
              if (p && Number(it.unitCost) > 0) {
                p.supplierPrice = global.MLCStore.roundMoney(it.unitCost);
                p.arrived = true;
              }
            });
            global.MLCStore.saveState();
            global.MLCApp.toast(ord.id + ' marked Received! Inventory updated & items now visible on Public Website.', 'success');
            refreshOrdersTable();
          });
        });
        document.querySelectorAll('[data-cancel-order]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var ord = global.MLCStore.getState().supplierOrders.find(function (o) { return o.id === btn.getAttribute('data-cancel-order'); });
            if (!ord || ord.status === 'Received' || ord.status === 'Cancelled') return;
            ord.status = 'Cancelled';
            global.MLCStore.saveState();
            global.MLCApp.toast(ord.id + ' cancelled.', 'info');
            refreshOrdersTable();
          });
        });
        document.querySelectorAll('[data-ord-page]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            supOrdPage = Number(btn.getAttribute('data-ord-page')) || 1;
            refreshOrdersTable();
          });
        });
      }
      function refreshOrdersTable() {
        var tbody = document.getElementById('adm-ord-tbody');
        var pag = document.getElementById('adm-ord-pag');
        if (!tbody || !pag) { rerender(); return; }
        var list = getFilteredOrders();
        var pageSize = 8;
        var maxP = Math.max(1, Math.ceil(list.length / pageSize));
        if (supOrdPage > maxP) supOrdPage = maxP;
        var slice = list.slice((supOrdPage - 1) * pageSize, supOrdPage * pageSize);
        tbody.innerHTML = renderOrderRowsHtml(slice);
        pag.innerHTML = global.MLCStore.renderPagination(list.length, pageSize, supOrdPage, 'data-ord-page');
        bindOrdActions();
      }
      var os = document.getElementById('ord-search-inp');
      if (os) os.addEventListener('input', function () { supOrdSearch = os.value; supOrdPage = 1; refreshOrdersTable(); });
      document.querySelectorAll('[data-ord-status]').forEach(function (btn) {
        btn.addEventListener('click', function () { supOrdStatus = btn.getAttribute('data-ord-status'); supOrdPage = 1; rerender(); });
      });
      bindOrdActions();
    }

    if (section === 'order-new') {
      var ordWrap = document.getElementById('order-items-wrap');
      var addRowBtn = document.getElementById('add-order-row-btn');
      if (addRowBtn && ordWrap) {
        addRowBtn.addEventListener('click', function () {
          var div = document.createElement('div');
          div.innerHTML = renderOrderRowHtml(global.MLCStore.getState().products, ordWrap.children.length);
          var rowEl = div.firstChild;
          ordWrap.appendChild(rowEl);
          if (global.MLCApp && global.MLCApp.upgradeSelects) global.MLCApp.upgradeSelects(rowEl);
        });
        ordWrap.addEventListener('click', function (e) {
          if (e.target.hasAttribute('data-rm-ord-row') && ordWrap.children.length > 1) {
            e.target.closest('[data-ord-row]').remove();
          }
        });
        ordWrap.addEventListener('change', function (e) {
          if (e.target.name === 'productId') {
            var opt = e.target.options[e.target.selectedIndex];
            var row = e.target.closest('[data-ord-row]');
            if (row && opt) row.querySelector('[name="unitCost"]').value = opt.getAttribute('data-cost') || 0;
          }
        });
      }
      document.querySelectorAll('[data-pick-sup]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var parts = btn.getAttribute('data-pick-sup').split('|');
          document.getElementById('ord-sup-name').value = parts[0] || '';
          document.getElementById('ord-sup-wa').value = parts[1] || '';
        });
      });
      var ordForm = document.getElementById('supplier-order-form');
      if (ordForm) {
        ordForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var submitter = e.submitter;
          var mode = submitter ? submitter.getAttribute('data-mode') : 'Draft';
          var st = global.MLCStore.getState();
          var fd = new FormData(ordForm);
          var supName = global.MLCStore.cleanText(fd.get('supplierName'));
          var supWa = global.MLCStore.cleanDigits(fd.get('supplierWhatsapp'), 10);
          if (!supName || supWa.length !== 10) {
            global.MLCApp.toast('Enter Supplier Name and a valid 10-digit WhatsApp number.', 'danger');
            return;
          }
          var items = [];
          ordWrap.querySelectorAll('[data-ord-row]').forEach(function (row) {
            var pid = row.querySelector('[name="productId"]').value;
            var qty = Math.floor(Number(row.querySelector('[name="qty"]').value) || 0);
            var unitCost = global.MLCStore.safeNonNegMoney(row.querySelector('[name="unitCost"]').value);
            var p = st.products.find(function (x) { return x.id === pid; });
            if (p && qty > 0) items.push({ productId: p.id, name: p.name, qty: qty, unitCost: unitCost });
          });
          if (!items.length) {
            global.MLCApp.toast('Add at least one product with quantity >= 1.', 'warning');
            return;
          }
          var newOrd = {
            id: global.MLCStore.nextId('order', st.settings.orderPrefix),
            supplierName: supName,
            supplierWhatsapp: supWa,
            status: mode,
            date: global.MLCStore.todayISO(),
            notes: global.MLCStore.cleanText(fd.get('notes')),
            items: items
          };
          st.supplierOrders.unshift(newOrd);
          global.MLCStore.saveState();
          if (mode === 'Ordered') sendOrderWhatsApp(newOrd);
          else global.MLCApp.toast(newOrd.id + ' saved as Draft.', 'success');
          global.location.hash = '#/admin/orders';
        });
      }
    }
  }

  global.MLCAdminCatalog = {
    setInvTab: function (tab) { invTab = tab; invPage = 1; },
    renderProductsList: renderProductsList,
    renderProductForm: renderProductForm,
    renderCategories: renderCategories,
    renderPricing: renderPricing,
    renderInventory: renderInventory,
    renderStockHistory: renderStockHistory,
    renderSupplierOrders: renderSupplierOrders,
    renderOrderNew: renderOrderNew,
    bindEvents: bindEvents
  };
})(window);
