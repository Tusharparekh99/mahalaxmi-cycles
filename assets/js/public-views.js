(function (global) {
  'use strict';

  var catalogFilter = {
    search: '',
    categoryId: 'all',
    subcategoryId: 'all',
    brand: 'all',
    maxPrice: 'all',
    sort: 'featured',
    page: 1
  };

  function resetCatalogFilters() {
    catalogFilter = {
      search: '',
      categoryId: 'all',
      subcategoryId: 'all',
      brand: 'all',
      maxPrice: 'all',
      sort: 'featured',
      page: 1
    };
  }

  function renderCustomSelect(id, name, options, selectedVal) {
    var esc = global.MLCStore.escapeHtml;
    var selectedOpt = options.find(function (o) { return String(o.value) === String(selectedVal); }) || options[0] || { value: '', label: 'Select' };
    return (
      '<div class="mlc-select" id="' + esc(id) + '-wrap">' +
      '  <input type="hidden" id="' + esc(id) + '" name="' + esc(name) + '" value="' + esc(selectedOpt.value) + '"/>' +
      '  <button type="button" class="mlc-select-trigger" aria-haspopup="listbox" aria-expanded="false">' +
      '    <span class="mlc-select-label">' + esc(selectedOpt.label) + '</span>' +
      '    <svg class="mlc-select-chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7.5L10 12.5L15 7.5"/></svg>' +
      '  </button>' +
      '  <div class="mlc-select-menu" role="listbox">' +
      options.map(function (o) {
        var sel = String(o.value) === String(selectedOpt.value);
        return '<button type="button" class="mlc-select-option ' + (sel ? 'is-selected' : '') + '" data-select-val="' + esc(o.value) + '"><span>' + esc(o.label) + '</span>' + (sel ? '<span>✓</span>' : '') + '</button>';
      }).join('') +
      '  </div>' +
      '</div>'
    );
  }

  function renderPublicHeader(activeRoute) {
    var st = global.MLCStore.getState();
    var s = st.settings;
    var esc = global.MLCStore.escapeHtml;
    var waUrl = global.MLCStore.buildWhatsAppUrl(s.whatsapp, 'Hello MahaLaxmi Cycles, I have an enquiry.');
    var navItems = [
      { route: 'home', label: 'Home', href: '#/' },
      { route: 'products', label: 'Products', href: '#/products' },
      { route: 'services', label: 'Services', href: '#/services' },
      { route: 'about', label: 'About Us', href: '#/about' },
      { route: 'contact', label: 'Contact Us', href: '#/contact' }
    ];

    return (
      '<header class="public-header" id="public-header">' +
      '  <div class="container public-header-inner">' +
      '    <a href="#/" class="brand-lockup">' +
      '      <span class="brand-logo-box">' + global.MLCArt.brandLogoSvg(true) + '</span>' +
      '      <span>' + esc(s.shopName) + '</span>' +
      '    </a>' +
      '    <nav class="public-nav" aria-label="Main navigation">' +
      navItems.map(function (item) {
        return '<a href="' + item.href + '" class="public-nav-link ' + (activeRoute === item.route ? 'active' : '') + '">' + item.label + '</a>';
      }).join('') +
      '    </nav>' +
      '    <div class="header-actions">' +
      '      <button type="button" class="theme-icon-btn" data-action="toggle-theme" aria-label="Toggle Dark or Light mode" title="Toggle Dark / Light Mode">' +
      global.MLCArt.themeButtonIconSvg() +
      '      </button>' +
      '      <a href="' + waUrl + '" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm header-desktop-only">WhatsApp</a>' +
      '      <a href="#/admin" class="btn btn-outline btn-sm header-desktop-only">Admin</a>' +
      '      <button type="button" class="mobile-menu-btn" id="pub-mobile-menu-btn" aria-label="Menu" aria-expanded="false">' +
      '        <svg class="menu-morph-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '          <line class="menu-bar menu-bar-1" x1="4" y1="6" x2="20" y2="6"/>' +
      '          <line class="menu-bar menu-bar-2" x1="4" y1="12" x2="20" y2="12"/>' +
      '          <line class="menu-bar menu-bar-3" x1="4" y1="18" x2="20" y2="18"/>' +
      '        </svg>' +
      '      </button>' +
      '    </div>' +
      '  </div>' +
      '  <div id="pub-mobile-drawer" class="mobile-nav-drawer hidden">' +
      navItems.map(function (item) {
        return '<a href="' + item.href + '" class="public-nav-link ' + (activeRoute === item.route ? 'active' : '') + '">' + item.label + '</a>';
      }).join('') +
      '    <div style="display:flex;gap:8px;margin-top:6px;">' +
      '      <a href="tel:' + esc(s.phone) + '" class="btn btn-primary btn-sm" style="flex:1;">Call ' + esc(s.phone) + '</a>' +
      '      <a href="' + waUrl + '" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm" style="flex:1;">WhatsApp</a>' +
      '      <a href="#/admin" class="btn btn-outline btn-sm">Admin</a>' +
      '    </div>' +
      '  </div>' +
      '</header>'
    );
  }

  function renderPublicFooter() {
    var st = global.MLCStore.getState();
    var s = st.settings;
    var esc = global.MLCStore.escapeHtml;
    var waUrl = global.MLCStore.buildWhatsAppUrl(s.whatsapp, 'Hello MahaLaxmi Cycles!');
    return (
      '<footer class="public-footer">' +
      '  <div class="container">' +
      '    <div class="footer-grid">' +
      '      <div>' +
      '        <div class="brand-lockup" style="color:#FFFFFF;margin-bottom:10px;">' +
      '          <span class="brand-logo-box" style="background:rgba(255,255,255,0.12);">' + global.MLCArt.brandLogoSvg(true) + '</span>' +
      '          <span>' + esc(s.shopName) + '</span>' +
      '        </div>' +
      '        <p style="font-size:13px;color:#CBD5E1;margin:0 0 10px;">Your trusted neighbourhood retail shop for Bicycles, Tricycles, Gas Stoves, genuine accessories, spare parts, and experienced repair services.</p>' +
      '      </div>' +
      '      <div>' +
      '        <h4 class="footer-title">Quick Links</h4>' +
      '        <ul class="footer-links">' +
      '          <li><a href="#/">Home</a></li>' +
      '          <li><a href="#/products">Products Catalogue</a></li>' +
      '          <li><a href="#/services">Repair Services</a></li>' +
      '          <li><a href="#/about">About Us</a></li>' +
      '          <li><a href="#/contact">Contact Us</a></li>' +
      '          <li><a href="#/admin">Admin Portal</a></li>' +
      '        </ul>' +
      '      </div>' +
      '      <div>' +
      '        <h4 class="footer-title">Categories</h4>' +
      '        <ul class="footer-links">' +
      '          <li><a href="#/category/cat-bicycles">Bicycles</a></li>' +
      '          <li><a href="#/category/cat-tricycles">Tricycles</a></li>' +
      '          <li><a href="#/category/cat-stoves">Gas Stoves</a></li>' +
      '          <li><a href="#/category/cat-bike-acc">Bicycle Accessories</a></li>' +
      '          <li><a href="#/category/cat-gas-acc">Gas Stove Accessories</a></li>' +
      '          <li><a href="#/category/cat-spares">Spare Parts</a></li>' +
      '        </ul>' +
      '      </div>' +
      '      <div>' +
      '        <h4 class="footer-title">Contact &amp; Hours</h4>' +
      '        <ul class="footer-links">' +
      '          <li>Call: <a href="tel:' + esc(s.phone) + '">' + esc(s.phone) + '</a></li>' +
      '          <li>WhatsApp: <a href="' + waUrl + '" target="_blank" rel="noopener">' + esc(s.whatsapp) + '</a></li>' +
      '          <li>Email: <a href="mailto:' + esc(s.email) + '">' + esc(s.email) + '</a></li>' +
      '          <li>' + esc(s.address) + '</li>' +
      '          <li>' + esc(s.hours) + '</li>' +
      '        </ul>' +
      '      </div>' +
      '    </div>' +
      '    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;padding-top:16px;font-size:12.5px;color:#94A3B8;">' +
      '      <span>&copy; 2026 ' + esc(s.shopName) + '. All rights reserved.</span>' +
      '      <span>Design And Developed By <strong>TUSHAR PAREKH</strong></span>' +
      '    </div>' +
      '  </div>' +
      '</footer>'
    );
  }

  function renderProductCard(p, isLoopCard) {
    var esc = global.MLCStore.escapeHtml;
    var catName = global.MLCStore.getCategoryName(p.categoryId);
    var subName = global.MLCStore.getSubcategoryName(p.categoryId, p.subcategoryId);
    var stockBadge = p.stock <= p.minStock
      ? '<span class="badge badge-warning product-stock-pill">Few Left (' + p.stock + ')</span>'
      : '<span class="badge badge-success product-stock-pill">In Stock (' + p.stock + ')</span>';
    return (
      '<article class="card card-hover product-card" ' + (isLoopCard ? 'data-loop-href="#/product/' + encodeURIComponent(p.id) + '"' : '') + '>' +
      '  <div class="product-img-box">' +
      global.MLCArt.productArt(p.artType) +
      stockBadge +
      '  </div>' +
      '  <div class="product-body">' +
      '    <div class="product-meta">' + esc(catName) + (subName ? ' &bull; ' + esc(subName) : '') + '</div>' +
      '    <h3 class="product-title">' + esc(p.name) + '</h3>' +
      '    <div class="product-meta">' + esc(p.brand) + ' &bull; ' + esc(p.code) + '</div>' +
      '    <p class="muted" style="font-size:12.5px;margin:2px 0 0;">' + esc(p.description.slice(0, 82)) + (p.description.length > 82 ? '...' : '') + '</p>' +
      '    <div class="product-price-row">' +
      '      <span class="product-price num">' + global.MLCStore.formatINRCompact(p.sellingPrice) + '</span>' +
      '      <a href="#/product/' + encodeURIComponent(p.id) + '" class="btn btn-primary btn-sm" data-view-product="' + esc(p.id) + '">View Details</a>' +
      '    </div>' +
      '  </div>' +
      '</article>'
    );
  }

  function renderServicesCards() {
    var services = [
      { icon: '🚲', title: 'Bicycle Repairing', desc: 'Complete gear tuning, brake alignment, wheel truing, puncture & chain overhaul.' },
      { icon: '🛞', title: 'Tricycle Repairing', desc: 'Handle, pedal, crank, wheel bearing and safety accessory repairs for kids tricycles.' },
      { icon: '🔥', title: 'Gas Stove Repairing', desc: 'Yellow-flame fixing, burner jet cleaning, gas leakage check, knob & valve replacement.' },
      { icon: '⚙', title: 'Spare Parts Replacement', desc: 'Genuine tyres, tubes, cables, brass burners, Suraksha pipes & ISI regulators.' },
      { icon: '🔧', title: 'General Servicing', desc: 'Full lubrication, tightening, safety inspection and seasonal servicing.' },
      { icon: '🛡', title: 'Maintenance Services', desc: 'Preventive check-ups to extend life and keep daily rides and kitchen stoves safe.' }
    ];
    return (
      '<div class="grid-3">' +
      services.map(function (sv) {
        return (
          '<div class="card card-hover" data-reveal style="padding:18px;">' +
          '  <div class="trust-badge-icon" style="margin-bottom:10px;">' + sv.icon + '</div>' +
          '  <h3 style="margin:0 0 6px;font-size:16px;">' + sv.title + '</h3>' +
          '  <p class="muted" style="margin:0;font-size:13px;">' + sv.desc + '</p>' +
          '</div>'
        );
      }).join('') +
      '</div>'
    );
  }

  function renderTrustBadges() {
    var badges = [
      { icon: '✓', title: 'Quality Products', desc: 'Handpicked bicycles, tricycles & ISI-certified gas stoves.' },
      { icon: '★', title: 'Reliable Service', desc: 'Dependable counter support and honest advice for every family.' },
      { icon: '⚙', title: 'Genuine Spare Parts', desc: 'Authentic replacement parts for long-lasting performance.' },
      { icon: '🛠', title: 'Experienced Repair Work', desc: 'Skilled technicians for bicycles, tricycles & gas stoves.' },
      { icon: '☺', title: 'Customer Satisfaction', desc: 'Transparent tracking from diagnosis to final delivery.' },
      { icon: '₹', title: 'Reasonable Pricing', desc: 'Fair retail pricing with flexible counter support.' }
    ];
    return (
      '<div class="grid-3">' +
      badges.map(function (b) {
        return (
          '<div class="card card-hover trust-badge-card" data-reveal>' +
          '  <div class="trust-badge-icon">' + b.icon + '</div>' +
          '  <div>' +
          '    <h3 style="margin:0 0 4px;font-size:15px;">' + b.title + '</h3>' +
          '    <p class="muted" style="margin:0;font-size:13px;">' + b.desc + '</p>' +
          '  </div>' +
          '</div>'
        );
      }).join('') +
      '</div>'
    );
  }

  function renderContactBlock() {
    var s = global.MLCStore.getState().settings;
    var esc = global.MLCStore.escapeHtml;
    var waUrl = global.MLCStore.buildWhatsAppUrl(s.whatsapp, 'Hello MahaLaxmi Cycles, I would like to enquire.');
    var mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.mapsQuery || s.address);
    return (
      '<div class="grid-2">' +
      '  <div class="card" style="padding:20px;">' +
      '    <h3 style="margin:0 0 12px;font-size:18px;">Visit or Call ' + esc(s.shopName) + '</h3>' +
      '    <div style="display:flex;flex-direction:column;gap:10px;font-size:13.5px;">' +
      '      <div><strong>Address:</strong> ' + esc(s.address) + '</div>' +
      '      <div><strong>Call Phone:</strong> <a href="tel:' + esc(s.phone) + '" style="color:var(--blue-600);font-weight:700;">' + esc(s.phone) + '</a></div>' +
      '      <div><strong>WhatsApp:</strong> <a href="' + waUrl + '" target="_blank" rel="noopener" style="color:var(--success-text);font-weight:700;">' + esc(s.whatsapp) + '</a></div>' +
      '      <div><strong>Email:</strong> <a href="mailto:' + esc(s.email) + '" style="color:var(--blue-600);">' + esc(s.email) + '</a></div>' +
      '      <div><strong>Business Hours:</strong> ' + esc(s.hours) + '</div>' +
      '    </div>' +
      '    <div style="margin-top:16px;padding:14px;border-radius:var(--radius-sm);background:var(--bg-subtle);border:1px solid var(--border-color);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
      '      <span style="font-size:13px;font-weight:600;">📍 Store Location on Google Maps</span>' +
      '      <a href="' + mapUrl + '" target="_blank" rel="noopener" class="btn btn-outline btn-sm">Open Maps</a>' +
      '    </div>' +
      '  </div>' +
      '  <form id="pub-contact-form" class="card" data-reveal novalidate style="padding:20px;">' +
      '    <h3 style="margin:0 0 12px;font-size:18px;">Send an Enquiry</h3>' +
      '    <div class="form-grid">' +
      '      <div class="form-group"><label class="form-label">Your Name *</label><input class="input" name="name" required placeholder="Enter your name"/></div>' +
      '      <div class="form-group"><label class="form-label">Mobile Number *</label><input class="input" name="mobile" type="tel" inputmode="numeric" maxlength="10" pattern="[0-9]{10}" data-digits-only="10" required placeholder="10-digit mobile number"/></div>' +
      '      <div class="form-group"><label class="form-label">Your Email *</label><input class="input" name="email" type="email" required placeholder="you@example.com"/></div>' +
      '      <div class="form-group"><label class="form-label">Enquiry About</label>' +
      renderCustomSelect('pub-enq-topic', 'topic', [
        { value: 'Bicycle / Tricycle Purchase', label: 'Bicycle / Tricycle Purchase' },
        { value: 'Gas Stove Purchase', label: 'Gas Stove Purchase' },
        { value: 'Spare Parts & Accessories', label: 'Spare Parts & Accessories' },
        { value: 'Repair / Servicing Booking', label: 'Repair / Servicing Booking' }
      ], 'Bicycle / Tricycle Purchase') +
      '      </div>' +
      '      <div class="form-group full"><label class="form-label">Message *</label><textarea class="textarea" name="message" required placeholder="Tell us what you are looking for..."></textarea></div>' +
      '    </div>' +
      '    <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;">' +
      '      <button type="submit" id="pub-enquiry-submit" class="btn btn-primary">Submit Enquiry</button>' +
      '      <a href="' + waUrl + '" target="_blank" rel="noopener" class="btn btn-whatsapp">Chat on WhatsApp</a>' +
      '    </div>' +
      '  </form>' +
      '</div>'
    );
  }

  function renderHome() {
    var st = global.MLCStore.getState();
    var s = st.settings;
    var esc = global.MLCStore.escapeHtml;
    var pubProducts = global.MLCStore.getPublicProducts();
    var activeCats = st.categories.filter(function (c) { return c.active; }).sort(function (a, b) { return a.order - b.order; });

    function catCardHtml(c) {
      return (
        '<div class="loop-item">' +
        '  <div class="card cat-card" data-loop-href="#/category/' + encodeURIComponent(c.id) + '">' +
        '    <div class="cat-thumb">' + global.MLCArt.productArt(c.artType || 'bicycle') + '</div>' +
        '    <h3 style="margin:0;font-size:16px;">' + esc(c.name) + '</h3>' +
        '    <p class="muted" style="margin:0;font-size:13px;flex:1;">' + esc(c.description || '') + '</p>' +
        '    <a href="#/category/' + encodeURIComponent(c.id) + '" class="btn btn-primary btn-sm">Explore Products</a>' +
        '  </div>' +
        '</div>'
      );
    }

    var catLoopHtml = activeCats.concat(activeCats).map(catCardHtml).join('');
    var prodLoopItems = pubProducts.length ? pubProducts.concat(pubProducts) : [];
    var prodLoopHtml = prodLoopItems.length
      ? prodLoopItems.map(function (p) { return '<div class="loop-item">' + renderProductCard(p, true) + '</div>'; }).join('')
      : '<div class="card" style="padding:20px;text-align:center;width:100%;">Fresh arrivals are being stocked. Contact us on WhatsApp for latest availability!</div>';

    return (
      renderPublicHeader('home') +
      '<main>' +
      '  <section class="hero-section">' +
      '    <div class="container hero-grid">' +
      '      <div>' +
      '        <div class="hero-eyebrow">★ Trusted Retail Shop &amp; Repair Workshop</div>' +
      '        <h1 class="hero-title">Your Trusted Destination for Bicycles, Tricycles, Gas Stoves &amp; Repair Services</h1>' +
      '        <p class="hero-desc">Explore quality products, genuine accessories, spare parts, and reliable repair services at ' + esc(s.shopName) + '.</p>' +
      '        <div class="hero-ctas">' +
      '          <a href="#/products" class="btn btn-primary btn-lg">Explore Products</a>' +
      '          <a href="#/services" class="btn btn-outline btn-lg">Our Services</a>' +
      '          <a href="#/contact" class="btn btn-navy btn-lg">Contact Us</a>' +
      '        </div>' +
      '      </div>' +
      '      <div class="hero-visual-card">' +
      '        <div class="hero-visual-stage">' + global.MLCArt.productArt('mtb', '#60A5FA') + '</div>' +
      '        <div class="hero-visual-meta">' +
      '          <div><div style="font-weight:700;">' + esc(s.shopName) + ' Showroom</div><div style="font-size:12px;color:#93C5FD;">Sales &bull; Spares &bull; Repairs</div></div>' +
      '          <a href="' + global.MLCStore.buildWhatsAppUrl(s.whatsapp, 'Hi MahaLaxmi Cycles, I want product details.') + '" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">WhatsApp Us</a>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '  <section class="pub-section">' +
      '    <div class="container">' +
      '      <div class="section-head">' +
      '        <div><h2 class="section-title">Product Categories</h2><p class="section-sub">Browse our complete retail range</p></div>' +
      '        <a href="#/products" class="btn btn-outline btn-sm">View All Products →</a>' +
      '      </div>' +
      '      <div class="loop-viewport" data-auto-loop="32" aria-label="Product Categories Carousel">' +
      '        <div class="loop-track">' + catLoopHtml + '</div>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '  <section class="pub-section pub-section-alt">' +
      '    <div class="container">' +
      '      <div class="section-head">' +
      '        <div><h2 class="section-title">Arrived &amp; Available Now</h2><p class="section-sub">Live in-stock products ready at our store counter</p></div>' +
      '        <a href="#/products" class="btn btn-outline btn-sm">Browse Catalogue →</a>' +
      '      </div>' +
      '      <div class="loop-viewport" data-auto-loop="32" aria-label="Available Products Carousel">' +
      '        <div class="loop-track">' + prodLoopHtml + '</div>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '  <section class="pub-section">' +
      '    <div class="container">' +
      '      <div class="section-head"><div><h2 class="section-title">Our Repair &amp; Servicing Center</h2><p class="section-sub">Reliable workshop care for bicycles, tricycles &amp; gas stoves</p></div></div>' +
      renderServicesCards() +
      '    </div>' +
      '  </section>' +
      '  <section class="pub-section pub-section-alt">' +
      '    <div class="container">' +
      '      <div class="section-head"><div><h2 class="section-title">Why Choose ' + esc(s.shopName) + '?</h2><p class="section-sub">Built on trust, genuine spares &amp; fair service</p></div></div>' +
      renderTrustBadges() +
      '    </div>' +
      '  </section>' +
      '  <section class="pub-section">' +
      '    <div class="container">' +
      '      <div class="section-head"><div><h2 class="section-title">Contact Us</h2><p class="section-sub">Visit our shop or reach us directly on Call / WhatsApp</p></div></div>' +
      renderContactBlock() +
      '    </div>' +
      '  </section>' +
      '</main>' +
      renderPublicFooter()
    );
  }

  function getFilteredCatalogue() {
    var allAvailable = global.MLCStore.getPublicProducts();
    var filtered = allAvailable.filter(function (p) {
      var q = catalogFilter.search.trim().toLowerCase();
      if (q && p.name.toLowerCase().indexOf(q) === -1 && p.brand.toLowerCase().indexOf(q) === -1 && p.code.toLowerCase().indexOf(q) === -1) return false;
      if (catalogFilter.categoryId !== 'all' && p.categoryId !== catalogFilter.categoryId) return false;
      if (catalogFilter.subcategoryId !== 'all' && p.subcategoryId !== catalogFilter.subcategoryId) return false;
      if (catalogFilter.brand !== 'all' && p.brand !== catalogFilter.brand) return false;
      if (catalogFilter.maxPrice === 'under500' && p.sellingPrice > 500) return false;
      if (catalogFilter.maxPrice === '500to3000' && (p.sellingPrice < 500 || p.sellingPrice > 3000)) return false;
      if (catalogFilter.maxPrice === 'above3000' && p.sellingPrice <= 3000) return false;
      return true;
    });
    if (catalogFilter.sort === 'price-asc') filtered.sort(function (a, b) { return a.sellingPrice - b.sellingPrice; });
    if (catalogFilter.sort === 'price-desc') filtered.sort(function (a, b) { return b.sellingPrice - a.sellingPrice; });
    if (catalogFilter.sort === 'name-asc') filtered.sort(function (a, b) { return a.name.localeCompare(b.name); });
    return { allAvailable: allAvailable, filtered: filtered };
  }

  function renderCatalogue(forcedCategoryId) {
    if (forcedCategoryId) {
      catalogFilter.categoryId = forcedCategoryId;
      catalogFilter.subcategoryId = 'all';
      catalogFilter.page = 1;
    }
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var res = getFilteredCatalogue();
    var allAvailable = res.allAvailable;
    var filtered = res.filtered;

    var activeCats = st.categories.filter(function (c) { return c.active; }).sort(function (a, b) { return a.order - b.order; });
    var selectedCat = activeCats.find(function (c) { return c.id === catalogFilter.categoryId; });
    var subcats = selectedCat ? (selectedCat.subcategories || []).filter(function (sc) { return sc.active; }) : [];
    var brands = Array.from(new Set(allAvailable.map(function (p) { return p.brand; }))).sort();

    var pageSize = 8;
    var totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (catalogFilter.page > totalPages) catalogFilter.page = totalPages;
    var slice = filtered.slice((catalogFilter.page - 1) * pageSize, catalogFilter.page * pageSize);

    var catOptions = [{ value: 'all', label: 'All Categories' }].concat(activeCats.map(function (c) { return { value: c.id, label: c.name }; }));
    var subOptions = [{ value: 'all', label: 'All Subcategories' }].concat(subcats.map(function (sc) { return { value: sc.id, label: sc.name }; }));
    var brandOptions = [{ value: 'all', label: 'All Brands' }].concat(brands.map(function (b) { return { value: b, label: b }; }));
    var sortOptions = [
      { value: 'featured', label: 'Sort: Featured' },
      { value: 'price-asc', label: 'Price: Low to High' },
      { value: 'price-desc', label: 'Price: High to Low' },
      { value: 'name-asc', label: 'Name: A to Z' }
    ];

    return (
      renderPublicHeader('products') +
      '<main class="pub-section">' +
      '  <div class="container" id="pub-catalog-top">' +
      '    <div class="section-head">' +
      '      <div>' +
      '        <h1 class="section-title">' + (selectedCat ? esc(selectedCat.name) + ' Catalogue' : 'Product Catalogue') + '</h1>' +
      '        <p class="section-sub" id="pub-catalog-count">Showing arrived &amp; live in-stock items (' + filtered.length + ' found)</p>' +
      '      </div>' +
      '      <button type="button" class="btn btn-outline btn-sm" id="pub-clear-filters">Reset Filters</button>' +
      '    </div>' +
      '    <div class="card filter-bar">' +
      '      <input id="pub-search" class="input filter-search" placeholder="Search bicycle, stove, brand or SKU..." value="' + esc(catalogFilter.search) + '"/>' +
      renderCustomSelect('pub-cat-filter', 'categoryId', catOptions, catalogFilter.categoryId) +
      renderCustomSelect('pub-sub-filter', 'subcategoryId', subOptions, catalogFilter.subcategoryId) +
      renderCustomSelect('pub-brand-filter', 'brand', brandOptions, catalogFilter.brand) +
      renderCustomSelect('pub-sort-filter', 'sort', sortOptions, catalogFilter.sort) +
      '    </div>' +
      '    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;">' +
      '      <button type="button" class="tab-btn ' + (catalogFilter.maxPrice === 'all' ? 'active' : '') + '" data-price="all">All Prices</button>' +
      '      <button type="button" class="tab-btn ' + (catalogFilter.maxPrice === 'under500' ? 'active' : '') + '" data-price="under500">Under ₹500</button>' +
      '      <button type="button" class="tab-btn ' + (catalogFilter.maxPrice === '500to3000' ? 'active' : '') + '" data-price="500to3000">₹500 – ₹3,000</button>' +
      '      <button type="button" class="tab-btn ' + (catalogFilter.maxPrice === 'above3000' ? 'active' : '') + '" data-price="above3000">Above ₹3,000</button>' +
      '    </div>' +
      '    <div id="pub-catalog-grid" class="grid-4">' +
      (slice.length ? slice.map(function (item) { return renderProductCard(item, false); }).join('') : '<div class="card" style="grid-column:1/-1;padding:28px;text-align:center;">No matching in-stock products found. Try clearing filters.</div>') +
      '    </div>' +
      '    <div id="pub-catalog-pagination">' +
      global.MLCStore.renderPagination(filtered.length, pageSize, catalogFilter.page, 'data-pub-page') +
      '    </div>' +
      '  </div>' +
      '</main>' +
      renderPublicFooter()
    );
  }

  function renderProductDetails(productId) {
    var st = global.MLCStore.getState();
    var esc = global.MLCStore.escapeHtml;
    var p = st.products.find(function (item) { return item.id === productId; });
    if (!p || !p.active || !p.arrived || p.stock <= 0) {
      return (
        renderPublicHeader('products') +
        '<main class="pub-section"><div class="container"><div class="card" style="padding:32px;text-align:center;"><h2>Product Currently Unavailable</h2><p class="muted">This product is out of stock or has not arrived yet.</p><a href="#/products" class="btn btn-primary">Back to Products</a></div></div></main>' +
        renderPublicFooter()
      );
    }
    var catName = global.MLCStore.getCategoryName(p.categoryId);
    var subName = global.MLCStore.getSubcategoryName(p.categoryId, p.subcategoryId);
    var related = global.MLCStore.getPublicProducts().filter(function (x) { return x.id !== p.id && x.categoryId === p.categoryId; }).slice(0, 4);
    var waMsg = 'Hello ' + st.settings.shopName + ', I want to enquire about ' + p.name + ' (' + p.code + ') priced at ' + global.MLCStore.formatINRCompact(p.sellingPrice) + '.';
    var waUrl = global.MLCStore.buildWhatsAppUrl(st.settings.whatsapp, waMsg);

    return (
      renderPublicHeader('products') +
      '<main class="pub-section" style="padding-top:16px;">' +
      '  <div class="container">' +
      '    <div class="sticky-back-wrap">' +
      '      <a href="#/products" class="btn btn-outline btn-sm sticky-back-btn" data-back-catalogue="1">← Back to Catalogue</a>' +
      '    </div>' +
      '    <div class="card detail-reveal" style="padding:22px;">' +
      '      <div class="detail-layout">' +
      '        <div class="product-img-box" style="height:280px;border:1px solid var(--border-color);border-radius:var(--radius-md);">' +
      global.MLCArt.productArt(p.artType) +
      '        </div>' +
      '        <div style="display:flex;flex-direction:column;gap:10px;">' +
      '          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
      '            <span class="badge badge-info">' + esc(catName) + (subName ? ' / ' + esc(subName) : '') + '</span>' +
      '            <span class="badge badge-success">Available in Store (' + p.stock + ' ' + esc(p.unit) + ')</span>' +
      '          </div>' +
      '          <h1 style="margin:0;font-size:26px;">' + esc(p.name) + '</h1>' +
      '          <div class="muted">Brand: <strong>' + esc(p.brand) + '</strong> &bull; Product Code: <strong>' + esc(p.code) + '</strong></div>' +
      '          <div style="font-size:28px;font-weight:800;color:var(--blue-600);" class="num">' + global.MLCStore.formatINRCompact(p.sellingPrice) + '</div>' +
      '          <p style="margin:4px 0;">' + esc(p.description) + '</p>' +
      '          <div style="padding:12px;border-radius:var(--radius-sm);background:var(--bg-subtle);border:1px solid var(--border-color);">' +
      '            <div style="font-weight:700;font-size:12.5px;margin-bottom:4px;">Specifications</div>' +
      '            <div style="font-size:13px;">' + esc(p.specs || 'Standard retail specification') + '</div>' +
      '          </div>' +
      '          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;">' +
      '            <a href="' + waUrl + '" target="_blank" rel="noopener" class="btn btn-whatsapp btn-lg">Enquire on WhatsApp</a>' +
      '            <a href="tel:' + esc(st.settings.phone) + '" class="btn btn-primary btn-lg">Call ' + esc(st.settings.phone) + '</a>' +
      '          </div>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      (related.length
        ? '<div style="margin-top:30px;"><h2 class="section-title" style="margin-bottom:14px;">Related Products</h2><div class="grid-4">' + related.map(function (item) { return renderProductCard(item, false); }).join('') + '</div></div>'
        : '') +
      '  </div>' +
      '</main>' +
      renderPublicFooter()
    );
  }

  function renderServicesPage() {
    return (
      renderPublicHeader('services') +
      '<main class="pub-section">' +
      '  <div class="container">' +
      '    <div class="section-head"><div><h1 class="section-title">Repair &amp; Servicing</h1><p class="section-sub">Complete servicing for Bicycles, Tricycles &amp; Gas Stoves with genuine spare parts</p></div>' +
      '    <a href="' + global.MLCStore.buildWhatsAppUrl(null, 'Hello MahaLaxmi Cycles, I want to book a repair service.') + '" target="_blank" rel="noopener" class="btn btn-whatsapp">Book Repair on WhatsApp</a></div>' +
      renderServicesCards() +
      '  </div>' +
      '</main>' +
      renderPublicFooter()
    );
  }

  function renderAboutPage() {
    var s = global.MLCStore.getState().settings;
    var esc = global.MLCStore.escapeHtml;
    return (
      renderPublicHeader('about') +
      '<main class="pub-section">' +
      '  <div class="container">' +
      '    <div class="card" style="padding:24px;margin-bottom:24px;">' +
      '      <h1 class="section-title">About ' + esc(s.shopName) + '</h1>' +
      '      <p style="font-size:15px;max-width:760px;">' + esc(s.shopName) + ' is a trusted family-run retail store and repair workshop offering quality Bicycles, Kids Tricycles, Gas Stoves, genuine accessories, and spare parts—backed by transparent counter service and skilled repair technicians.</p>' +
      '    </div>' +
      renderTrustBadges() +
      '  </div>' +
      '</main>' +
      renderPublicFooter()
    );
  }

  function renderContactPage() {
    return (
      renderPublicHeader('contact') +
      '<main class="pub-section"><div class="container"><div class="section-head"><div><h1 class="section-title">Contact MahaLaxmi Cycles</h1><p class="section-sub">Call, WhatsApp, or visit our retail store</p></div></div>' +
      renderContactBlock() +
      '</div></main>' +
      renderPublicFooter()
    );
  }

  function bindProductCardClicks() {
    document.querySelectorAll('[data-view-product]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var card = link.closest('.product-card');
        if (!card) return;
        e.preventDefault();
        card.classList.add('is-selecting');
        var href = link.getAttribute('href');
        setTimeout(function () { global.location.hash = href; }, 190);
      });
    });
  }

  function showEnquiryCenterOverlay(innerHtml, rawMode) {
    var existing = document.getElementById('enquiry-center-overlay');
    if (existing) existing.remove();
    var div = document.createElement('div');
    div.id = 'enquiry-center-overlay';
    div.className = 'enquiry-center-overlay';
    div.innerHTML = rawMode ? innerHtml : ('<div class="enquiry-center-card">' + innerHtml + '</div>');
    document.body.appendChild(div);
    return div;
  }

  function closeEnquiryCenterOverlay() {
    var existing = document.getElementById('enquiry-center-overlay');
    if (!existing) return;
    existing.classList.add('fade-away');
    setTimeout(function () { if (existing.parentNode) existing.remove(); }, 280);
  }

  function bindCustomSelects(onPick) {
    var wraps = document.querySelectorAll('.mlc-select');
    wraps.forEach(function (wrap) {
      var trigger = wrap.querySelector('.mlc-select-trigger');
      var hiddenInp = wrap.querySelector('input[type="hidden"]');
      var labelEl = wrap.querySelector('.mlc-select-label');
      if (!trigger || !hiddenInp) return;

      trigger.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var wasOpen = wrap.classList.contains('is-open');
        if (global.MLCApp && global.MLCApp.closeAllSelects) global.MLCApp.closeAllSelects();
        if (!wasOpen) {
          if (global.MLCApp && global.MLCApp.openSelectMenu) {
            global.MLCApp.openSelectMenu(wrap);
          } else {
            wrap.classList.add('is-open');
            trigger.setAttribute('aria-expanded', 'true');
          }
        }
      });

      var menuEl = wrap._mlcMenu || wrap.querySelector('.mlc-select-menu');
      if (menuEl) {
        menuEl.querySelectorAll('.mlc-select-option').forEach(function (optBtn) {
          optBtn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            var val = optBtn.getAttribute('data-select-val');
            hiddenInp.value = val;
            if (labelEl) labelEl.textContent = optBtn.querySelector('span').textContent;
            menuEl.querySelectorAll('.mlc-select-option').forEach(function (o) { o.classList.remove('is-selected'); });
            optBtn.classList.add('is-selected');
            if (global.MLCApp && global.MLCApp.closeAllSelects) global.MLCApp.closeAllSelects();
            else {
              wrap.classList.remove('is-open');
              trigger.setAttribute('aria-expanded', 'false');
            }
            if (onPick) onPick(hiddenInp.id, val);
          });
        });
      }
    });
  }

  var loopRafIds = [];
  var loopCleanups = [];
  function initInteractiveLoops() {
    loopRafIds.forEach(function (id) { cancelAnimationFrame(id); });
    loopRafIds = [];
    loopCleanups.forEach(function (fn) { fn(); });
    loopCleanups = [];
    document.querySelectorAll('.loop-viewport[data-auto-loop]').forEach(function (vp) {
      var track = vp.querySelector('.loop-track');
      if (!track) return;
      var speed = Number(vp.getAttribute('data-auto-loop')) || 32; // px/sec identical across both carousels
      var halfWidth = track.scrollWidth / 2;
      if (!halfWidth || halfWidth < 10) return;

      var offset = -halfWidth; // glide rightward toward 0
      var hovered = false;
      var dragging = false;
      var moved = 0;
      var velocity = 0;
      var lastDragX = 0;
      var lastDragTs = 0;
      var startX = 0;
      var startY = 0;
      var dragStartOffset = 0;
      var horizontalLock = null;
      var lastTs = performance.now();

      function normalize(val) {
        while (val >= 0) val -= halfWidth;
        while (val < -halfWidth) val += halfWidth;
        return val;
      }

      function tick(now) {
        var dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;
        if (!dragging) {
          if (Math.abs(velocity) > 8) {
            offset = normalize(offset + velocity * dt);
            velocity *= Math.pow(0.06, dt);
          } else {
            velocity = 0;
            if (!hovered) {
              offset = normalize(offset + speed * dt);
            }
          }
        }
        track.style.transform = 'translate3d(' + offset.toFixed(2) + 'px, 0, 0)';
        var id = requestAnimationFrame(tick);
        loopRafIds.push(id);
      }

      vp.addEventListener('mouseenter', function () { hovered = true; });
      vp.addEventListener('mouseleave', function () { hovered = false; dragging = false; vp.classList.remove('is-dragging'); });

      // Desktop cursor drag + Touch finger swipe with inertia (leaves vertical scroll completely smooth!)
      vp.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        dragging = true;
        hovered = true;
        moved = 0;
        velocity = 0;
        horizontalLock = null;
        startX = e.clientX;
        startY = e.clientY;
        lastDragX = e.clientX;
        lastDragTs = performance.now();
        dragStartOffset = offset;
        vp.classList.add('is-dragging');
      });

      function onMove(e) {
        if (!dragging) return;
        var dx = e.clientX - startX;
        var dy = e.clientY - startY;
        if (horizontalLock === null && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
          horizontalLock = Math.abs(dx) >= Math.abs(dy);
        }
        if (horizontalLock === false) {
          dragging = false;
          vp.classList.remove('is-dragging');
          return;
        }
        if (horizontalLock) {
          var now = performance.now();
          var dt = Math.max(8, now - lastDragTs);
          velocity = ((e.clientX - lastDragX) / dt) * 1000;
          lastDragX = e.clientX;
          lastDragTs = now;
          moved = Math.max(moved, Math.abs(dx));
          offset = normalize(dragStartOffset + dx);
        }
      }

      function onUp() {
        if (!dragging) return;
        dragging = false;
        vp.classList.remove('is-dragging');
        if (moved < 8) {
          velocity = 0;
          hovered = false;
        } else {
          setTimeout(function () { hovered = false; }, 900);
        }
      }

      function onResizeLoop() {
        var newHalf = track.scrollWidth / 2;
        if (newHalf > 10) {
          halfWidth = newHalf;
          offset = normalize(offset);
        }
      }

      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onUp);
      window.addEventListener('resize', onResizeLoop, { passive: true });
      loopCleanups.push(function () {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('resize', onResizeLoop);
      });

      vp.addEventListener('click', function (e) {
        if (moved > 8) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        var card = e.target.closest('[data-loop-href]');
        if (!card) return;
        var href = card.getAttribute('data-loop-href');
        if (!href) return;
        e.preventDefault();
        card.classList.add('is-zooming-out');
        setTimeout(function () { global.location.hash = href; }, 165);
      });

      lastTs = performance.now();
      tick(lastTs);
    });
  }

  function refreshCatalogueGridOnly(scrollTopOfGrid) {
    var grid = document.getElementById('pub-catalog-grid');
    var pag = document.getElementById('pub-catalog-pagination');
    var cnt = document.getElementById('pub-catalog-count');
    if (!grid || !pag) return;

    var res = getFilteredCatalogue();
    var filtered = res.filtered;
    var pageSize = 8;
    var totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (catalogFilter.page > totalPages) catalogFilter.page = totalPages;
    var slice = filtered.slice((catalogFilter.page - 1) * pageSize, catalogFilter.page * pageSize);

    if (cnt) cnt.textContent = 'Showing arrived & live in-stock items (' + filtered.length + ' found)';
    grid.innerHTML = slice.length
      ? slice.map(function (item) { return renderProductCard(item, false); }).join('')
      : '<div class="card" style="grid-column:1/-1;padding:28px;text-align:center;">No matching in-stock products found. Try clearing filters.</div>';
    pag.innerHTML = global.MLCStore.renderPagination(filtered.length, pageSize, catalogFilter.page, 'data-pub-page');
    bindProductCardClicks();
    bindCataloguePaginationButtons();
    if (global.MLCApp && global.MLCApp.observeFallElements) {
      global.MLCApp.observeFallElements(grid);
    }

    if (scrollTopOfGrid) {
      var anchor = document.getElementById('pub-catalog-grid') || document.getElementById('pub-catalog-top');
      if (anchor) {
        var y = Math.max(0, anchor.getBoundingClientRect().top + window.scrollY - 84);
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }
  }

  function bindCataloguePaginationButtons() {
    document.querySelectorAll('[data-pub-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        catalogFilter.page = Number(btn.getAttribute('data-pub-page')) || 1;
        refreshCatalogueGridOnly(true);
      });
    });
  }

  function bindEvents(routeType, param, rerender) {
    if (routeType === 'home') {
      requestAnimationFrame(initInteractiveLoops);
    }
    var mobileBtn = document.getElementById('pub-mobile-menu-btn');
    var drawer = document.getElementById('pub-mobile-drawer');
    if (mobileBtn && drawer) {
      mobileBtn.addEventListener('click', function () {
        var opening = drawer.classList.contains('hidden');
        drawer.classList.toggle('hidden');
        mobileBtn.classList.toggle('is-open', opening);
        mobileBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
      });
    }

    document.querySelectorAll('[data-back-catalogue]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        if (global.MLCApp && global.MLCApp.navigateBackToCatalogue) {
          global.MLCApp.navigateBackToCatalogue();
        } else {
          global.location.hash = '#/products';
        }
      });
    });

    bindCustomSelects(function (inputId, val) {
      if (inputId === 'pub-cat-filter') {
        catalogFilter.categoryId = val;
        catalogFilter.subcategoryId = 'all';
        catalogFilter.page = 1;
        if (routeType === 'category') global.location.hash = '#/products';
        else rerender();
      } else if (inputId === 'pub-sub-filter') {
        catalogFilter.subcategoryId = val;
        catalogFilter.page = 1;
        refreshCatalogueGridOnly(false);
      } else if (inputId === 'pub-brand-filter') {
        catalogFilter.brand = val;
        catalogFilter.page = 1;
        refreshCatalogueGridOnly(false);
      } else if (inputId === 'pub-sort-filter') {
        catalogFilter.sort = val;
        refreshCatalogueGridOnly(false);
      }
    });

    var contactForm = document.getElementById('pub-contact-form');
    if (contactForm) {
      contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(contactForm);
        var name = String(fd.get('name') || '').trim();
        var mobile = String(fd.get('mobile') || '').replace(/\D/g, '');
        var email = String(fd.get('email') || '').trim();
        var topic = String(fd.get('topic') || 'General Enquiry').trim();
        var message = String(fd.get('message') || '').trim();
        var esc = global.MLCStore.escapeHtml;

        var validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        if (!name || mobile.length !== 10 || !validEmail || !message) {
          var reason = !name ? 'Please enter your name.'
            : (mobile.length !== 10 ? 'Please enter a valid 10-digit mobile number (numbers only).'
            : (!validEmail ? 'Please enter a valid email address.' : 'Please enter your enquiry message.'));
          showEnquiryCenterOverlay(
            '<div class="enquiry-fail-wrap">' +
            '  <svg viewBox="0 0 120 120" aria-hidden="true">' +
            '    <circle class="fail-pulse-ring" cx="60" cy="60" r="44"/>' +
            '    <circle class="fail-pink-circle" cx="60" cy="60" r="44"/>' +
            '    <circle class="fail-red-circle" cx="60" cy="60" r="44"/>' +
            '    <line class="fail-x-leg" x1="44" y1="44" x2="76" y2="76"/>' +
            '    <line class="fail-x-leg" x1="76" y1="44" x2="44" y2="76"/>' +
            '  </svg>' +
            '</div>' +
            '<h3 style="margin:0 0 6px;color:var(--danger-text);">Please Check Details</h3>' +
            '<p class="muted" style="margin:0 0 16px;font-size:13.5px;">' + esc(reason) + '</p>' +
            '<button type="button" id="enq-overlay-close" class="btn btn-primary">Fix Details</button>',
            false
          );
          document.getElementById('enq-overlay-close').addEventListener('click', closeEnquiryCenterOverlay);
          global.MLCApp.toast(reason, 'danger');
          return;
        }

        var st = global.MLCStore.getState();
        st.enquiries.unshift({
          id: 'ENQ-' + (st.enquiries.length + 1),
          date: global.MLCStore.todayISO(),
          name: name,
          mobile: mobile,
          email: email,
          topic: topic,
          message: message
        });
        global.MLCStore.saveState();
        contactForm.reset();

        // Immediate centered Success Tick animation (no artificial static loader)
        showEnquiryCenterOverlay(
          '<div class="enquiry-success-only" aria-label="Enquiry Submitted">' +
          '  <svg viewBox="0 0 120 120" aria-hidden="true">' +
          '    <line class="succ-ray succ-ray-cardinal" x1="60" y1="14" x2="60" y2="3"/>' +
          '    <line class="succ-ray succ-ray-cardinal" x1="60" y1="106" x2="60" y2="117"/>' +
          '    <line class="succ-ray succ-ray-cardinal" x1="14" y1="60" x2="3" y2="60"/>' +
          '    <line class="succ-ray succ-ray-cardinal" x1="106" y1="60" x2="117" y2="60"/>' +
          '    <line class="succ-ray succ-ray-diag" x1="27.5" y1="27.5" x2="19.5" y2="19.5"/>' +
          '    <line class="succ-ray succ-ray-diag" x1="92.5" y1="27.5" x2="100.5" y2="19.5"/>' +
          '    <line class="succ-ray succ-ray-diag" x1="27.5" y1="92.5" x2="19.5" y2="100.5"/>' +
          '    <line class="succ-ray succ-ray-diag" x1="92.5" y1="92.5" x2="100.5" y2="100.5"/>' +
          '    <circle class="succ-circle" cx="60" cy="60" r="42"/>' +
          '    <path class="succ-tick-path" d="M39 62 L53 76 L81 45"/>' +
          '    <circle class="succ-bubble succ-bubble-1" cx="84" cy="41" r="3.4"/>' +
          '    <circle class="succ-bubble succ-bubble-2" cx="88" cy="45" r="2.2"/>' +
          '    <circle class="succ-bubble succ-bubble-3" cx="80" cy="36" r="2"/>' +
          '  </svg>' +
          '</div>',
          true
        );
        global.MLCApp.toast('Enquiry sent! Subject: ' + topic, 'success');
        setTimeout(closeEnquiryCenterOverlay, 2100);
      });
    }

    bindProductCardClicks();

    if (routeType === 'products' || routeType === 'category') {
      var searchEl = document.getElementById('pub-search');
      var clearEl = document.getElementById('pub-clear-filters');

      if (searchEl) {
        searchEl.addEventListener('input', function () {
          catalogFilter.search = searchEl.value;
          catalogFilter.page = 1;
          refreshCatalogueGridOnly(false);
        });
      }
      if (clearEl) {
        clearEl.addEventListener('click', function () {
          catalogFilter = { search: '', categoryId: 'all', subcategoryId: 'all', brand: 'all', maxPrice: 'all', sort: 'featured', page: 1 };
          global.location.hash = '#/products';
          rerender();
        });
      }
      document.querySelectorAll('[data-price]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          catalogFilter.maxPrice = btn.getAttribute('data-price');
          catalogFilter.page = 1;
          document.querySelectorAll('[data-price]').forEach(function (b) {
            b.classList.toggle('active', b === btn);
          });
          refreshCatalogueGridOnly(false);
        });
      });
      bindCataloguePaginationButtons();
    }
  }

  global.MLCPublic = {
    renderHome: renderHome,
    renderCatalogue: renderCatalogue,
    renderProductDetails: renderProductDetails,
    renderServicesPage: renderServicesPage,
    renderAboutPage: renderAboutPage,
    renderContactPage: renderContactPage,
    resetCatalogFilters: resetCatalogFilters,
    bindProductCardClicks: bindProductCardClicks,
    bindEvents: bindEvents
  };
})(window);
