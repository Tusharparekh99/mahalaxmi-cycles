(function (global) {
  'use strict';

  var THEME_KEY = 'mahalaxmi_theme_v1';

  function initTheme() {
    var saved = localStorage.getItem(THEME_KEY) || 'light';
    document.documentElement.setAttribute('data-theme', saved);
  }

  function toggleTheme() {
    var cur = document.documentElement.getAttribute('data-theme') || 'light';
    var next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
    toast(next === 'dark' ? 'Dark mode enabled' : 'Light mode enabled', 'info');
  }

  function dismissToast(el) {
    if (!el || el.classList.contains('toast-leaving')) return;
    el.classList.add('toast-leaving');
    setTimeout(function () { if (el.parentNode) el.remove(); }, 310);
  }

  function toast(message, type) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast toast-' + (type || 'info');
    el.innerHTML = '<span>' + global.MLCStore.escapeHtml(message) + '</span><button type="button" aria-label="Dismiss notification" style="border:none;background:transparent;color:#fff;cursor:pointer;font-weight:700;font-size:15px;padding:2px 6px;">✕</button>';
    el.querySelector('button').addEventListener('click', function () { dismissToast(el); });
    root.appendChild(el);
    setTimeout(function () { dismissToast(el); }, 4000);
  }

  function openModal(title, bodyHtml, large) {
    var root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML =
      '<div class="modal-panel ' + (large ? 'modal-lg' : '') + '">' +
      '  <div class="modal-header"><h3 class="modal-title">' + global.MLCStore.escapeHtml(title) + '</h3><button type="button" class="btn btn-ghost btn-sm" data-close-modal="1">✕</button></div>' +
      '  <div class="modal-body">' + bodyHtml + '</div>' +
      '</div>';
    root.classList.remove('hidden');
  }

  function closeModal() {
    var root = document.getElementById('modal-root');
    if (!root) return;
    root.classList.add('hidden');
    root.innerHTML = '';
  }

  function initScrollProgress() {
    var btn = document.getElementById('scroll-top-btn');
    var ring = document.getElementById('scroll-ring-progress');
    var circumference = 2 * Math.PI * 20;
    function updateScroll() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      var pubHeader = document.getElementById('public-header');
      if (pubHeader) pubHeader.classList.toggle('scrolled', scrollTop > 12);
      if (btn) btn.classList.toggle('hidden', scrollTop < 220);
      if (ring && docH > 0) {
        var pct = Math.min(1, Math.max(0, scrollTop / docH));
        ring.style.strokeDashoffset = String(circumference * (1 - pct));
      }
    }
    window.addEventListener('scroll', updateScroll, { passive: true });
    if (btn) btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  function initIntroAndLoader() {
    var introLogoSlot = document.getElementById('intro-logo-slot');
    var loaderSvgSlot = document.getElementById('loader-svg-slot');
    if (introLogoSlot) introLogoSlot.innerHTML = global.MLCArt.introRevealSvg();
    if (loaderSvgSlot) loaderSvgSlot.innerHTML = global.MLCArt.bicycleLoaderSvg();

    var overlay = document.getElementById('intro-overlay');
    var skipBtn = document.getElementById('intro-skip-btn');
    function hideIntro() {
      if (overlay) overlay.classList.add('fade-out');
      sessionStorage.setItem('mlc_intro_seen', '1');
    }
    if (sessionStorage.getItem('mlc_intro_seen')) {
      if (overlay) overlay.classList.add('hidden');
    } else {
      setTimeout(hideIntro, 2050);
      if (skipBtn) skipBtn.addEventListener('click', hideIntro);
    }
  }

  function hideAppLoadSpinner() {
    var loader = document.getElementById('bicycle-loader');
    if (loader) loader.classList.add('hidden');
  }

  var revealObserver = null;
  function initScrollReveal(instant) {
    if (revealObserver) revealObserver.disconnect();
    var isAdminPage = document.body.classList.contains('is-admin');
    var nodes = isAdminPage
      ? document.querySelectorAll('[data-reveal]')
      : document.querySelectorAll('[data-reveal], main .card:not(.loop-item .card), .pub-section .section-head, .hero-grid > div');
    nodes.forEach(function (el, idx) {
      if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
      el.style.setProperty('--reveal-delay', ((idx % 4) * 35) + 'ms');
      if (instant || isAdminPage) el.classList.add('revealed');
    });
    if (instant || isAdminPage) return;

    if (!('IntersectionObserver' in window)) {
      nodes.forEach(function (el) { el.classList.add('revealed'); });
      return;
    }

    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

    nodes.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        requestAnimationFrame(function () { el.classList.add('revealed'); });
      } else {
        revealObserver.observe(el);
      }
    });
  }

  function parseHash() {
    var raw = (global.location.hash || '#/').replace(/^#/, '');
    if (!raw.startsWith('/')) raw = '/' + raw;
    var parts = raw.split('/').filter(Boolean);
    return { raw: raw, parts: parts };
  }

  function showLoader(ms, text) {
    var el = document.getElementById('bicycle-loader');
    if (!el) return;
    var txt = el.querySelector('.loader-text');
    if (txt && text) txt.textContent = text;
    el.classList.remove('hidden');
    if (ms) {
      setTimeout(function () { el.classList.add('hidden'); }, ms);
    }
  }

  function renderSkeletonGrid(targetId, count) {
    var target = document.getElementById(targetId);
    if (!target) return;
    var orig = target.innerHTML;
    var skels = '';
    for (var i = 0; i < (count || 4); i++) {
      skels += '<div class="card skel-card skeleton"></div>';
    }
    target.innerHTML = skels;
    setTimeout(function () {
      var live = document.getElementById(targetId);
      if (live) {
        live.innerHTML = orig;
        initScrollReveal(true);
        if (global.MLCPublic && global.MLCPublic.bindProductCardClicks) {
          global.MLCPublic.bindProductCardClicks();
        }
      }
    }, 180);
  }

  var skipNextProductReveal = false;

  function navigateBackToCatalogue() {
    skipNextProductReveal = true;
    global.location.hash = '#/products';
  }

  function renderApp(isInternalRerender) {
    var root = document.getElementById('app-root');
    if (!root) return;
    var activeId = document.activeElement ? document.activeElement.id : '';
    var selStart = document.activeElement && typeof document.activeElement.selectionStart === 'number' ? document.activeElement.selectionStart : null;
    var r = parseHash();
    var p = r.parts;
    var rerender = function () { renderApp(true); };

    function restoreFocus() {
      if (!activeId) return;
      var el = document.getElementById(activeId);
      if (el) {
        el.focus();
        if (selStart !== null && typeof el.setSelectionRange === 'function') {
          try { el.setSelectionRange(selStart, selStart); } catch (e) {}
        }
      }
    }

    // Public routes
    if (p.length === 0 || p[0] === 'home') {
      document.body.classList.remove('is-admin');
      root.innerHTML = global.MLCPublic.renderHome();
      global.MLCPublic.bindEvents('home', null, rerender);
      initScrollReveal(!!isInternalRerender);
      return;
    }
    if (p[0] === 'products') {
      document.body.classList.remove('is-admin');
      var returningFromDetails = skipNextProductReveal;
      skipNextProductReveal = false;
      root.innerHTML = global.MLCPublic.renderCatalogue(null);
      global.MLCPublic.bindEvents('products', null, rerender);
      if (!isInternalRerender && !returningFromDetails) renderSkeletonGrid('pub-catalog-grid', 4);
      initScrollReveal(!!isInternalRerender || returningFromDetails);
      restoreFocus();
      return;
    }
    if (p[0] === 'category' && p[1]) {
      document.body.classList.remove('is-admin');
      root.innerHTML = global.MLCPublic.renderCatalogue(decodeURIComponent(p[1]));
      global.MLCPublic.bindEvents('category', p[1], rerender);
      if (!isInternalRerender) renderSkeletonGrid('pub-catalog-grid', 4);
      initScrollReveal(!!isInternalRerender);
      restoreFocus();
      return;
    }
    if (p[0] === 'product' && p[1]) {
      document.body.classList.remove('is-admin');
      root.innerHTML = global.MLCPublic.renderProductDetails(decodeURIComponent(p[1]));
      global.MLCPublic.bindEvents('product', p[1], rerender);
      initScrollReveal(!!isInternalRerender);
      return;
    }
    if (p[0] === 'services') {
      document.body.classList.remove('is-admin');
      root.innerHTML = global.MLCPublic.renderServicesPage();
      global.MLCPublic.bindEvents('services', null, rerender);
      initScrollReveal(!!isInternalRerender);
      return;
    }
    if (p[0] === 'about') {
      document.body.classList.remove('is-admin');
      root.innerHTML = global.MLCPublic.renderAboutPage();
      global.MLCPublic.bindEvents('about', null, rerender);
      initScrollReveal(!!isInternalRerender);
      return;
    }
    if (p[0] === 'contact') {
      document.body.classList.remove('is-admin');
      root.innerHTML = global.MLCPublic.renderContactPage();
      global.MLCPublic.bindEvents('contact', null, rerender);
      initScrollReveal(!!isInternalRerender);
      return;
    }

    // Admin routes
    if (p[0] === 'admin') {
      document.body.classList.add('is-admin');
      var activeAdmin = global.MLCStore.getActiveAdmin();
      if (!activeAdmin || p[1] === 'login') {
        root.innerHTML = global.MLCAdminCore.renderLogin();
        global.MLCAdminCore.bindEvents('login', rerender);
        return;
      }

      var sub = p[1] || 'dashboard';
      var arg = p[2] ? decodeURIComponent(p[2]) : null;
      var section = sub;
      var innerHtml = '';
      var moduleKind = 'core';

      if (sub === 'dashboard') {
        innerHtml = global.MLCAdminCore.renderDashboard();
      } else if (sub === 'guide') {
        innerHtml = global.MLCAdminCore.renderGuide();
      } else if (sub === 'settings') {
        innerHtml = global.MLCAdminCore.renderSettings();
      } else if (sub === 'products') {
        moduleKind = 'catalog';
        innerHtml = global.MLCAdminCatalog.renderProductsList();
      } else if (sub === 'product-new') {
        moduleKind = 'catalog'; section = 'product-form';
        innerHtml = global.MLCAdminCatalog.renderProductForm(null);
      } else if (sub === 'product-edit' && arg) {
        moduleKind = 'catalog'; section = 'product-form';
        innerHtml = global.MLCAdminCatalog.renderProductForm(arg);
      } else if (sub === 'categories') {
        moduleKind = 'catalog';
        innerHtml = global.MLCAdminCatalog.renderCategories();
      } else if (sub === 'pricing') {
        moduleKind = 'catalog';
        innerHtml = global.MLCAdminCatalog.renderPricing();
      } else if (sub === 'inventory') {
        moduleKind = 'catalog';
        innerHtml = global.MLCAdminCatalog.renderInventory();
      } else if (sub === 'inventory-low') {
        moduleKind = 'catalog'; section = 'inventory';
        if (!isInternalRerender && global.MLCAdminCatalog.setInvTab) global.MLCAdminCatalog.setInvTab('low');
        innerHtml = global.MLCAdminCatalog.renderInventory();
      } else if (sub === 'stock-history') {
        moduleKind = 'catalog'; section = 'inventory';
        innerHtml = global.MLCAdminCatalog.renderStockHistory();
      } else if (sub === 'orders') {
        moduleKind = 'catalog';
        innerHtml = global.MLCAdminCatalog.renderSupplierOrders();
      } else if (sub === 'order-new') {
        moduleKind = 'catalog'; section = 'order-new';
        innerHtml = global.MLCAdminCatalog.renderOrderNew();
      } else if (sub === 'pos') {
        moduleKind = 'pos';
        innerHtml = global.MLCAdminPOS.renderPOS(arg);
      } else if (sub === 'invoice' && arg) {
        moduleKind = 'pos'; section = 'sales';
        innerHtml = global.MLCAdminPOS.renderInvoicePreview(arg);
      } else if (sub === 'sales') {
        moduleKind = 'pos';
        innerHtml = global.MLCAdminPOS.renderSalesHistory();
      } else if (sub === 'return' && arg) {
        moduleKind = 'pos'; section = 'return';
        innerHtml = global.MLCAdminPOS.renderSalesReturn(arg);
      } else if (sub === 'repairs') {
        moduleKind = 'repairs';
        innerHtml = global.MLCAdminRepairs.renderRepairList();
      } else if (sub === 'repair-new') {
        moduleKind = 'repairs'; section = 'repair-new';
        innerHtml = global.MLCAdminRepairs.renderRepairNew(arg);
      } else if (sub === 'repair' && arg) {
        moduleKind = 'repairs'; section = 'repair-details';
        innerHtml = global.MLCAdminRepairs.renderRepairDetails(arg);
      } else if (sub === 'repair-invoice' && arg) {
        moduleKind = 'repairs'; section = 'repair-invoice';
        innerHtml = global.MLCAdminRepairs.renderRepairInvoice(arg);
      } else if (sub === 'customers') {
        moduleKind = 'finance';
        innerHtml = global.MLCAdminFinance.renderCustomers();
      } else if (sub === 'customer' && arg) {
        moduleKind = 'finance'; section = 'customer-profile';
        innerHtml = global.MLCAdminFinance.renderCustomerProfile(arg);
      } else if (sub === 'payments') {
        moduleKind = 'finance';
        innerHtml = global.MLCAdminFinance.renderPayments();
      } else if (sub === 'expenses') {
        moduleKind = 'finance';
        innerHtml = global.MLCAdminFinance.renderExpenses();
      } else if (sub === 'reports') {
        moduleKind = 'finance';
        innerHtml = global.MLCAdminFinance.renderReports();
      } else {
        innerHtml = global.MLCAdminCore.renderDashboard();
      }

      var navSection = sub === 'product-new' || sub === 'product-edit' ? 'products'
        : (sub === 'order-new' ? 'orders'
        : (sub === 'stock-history' || sub === 'inventory-low' ? 'inventory'
        : (sub === 'invoice' || sub === 'return' ? 'sales'
        : (sub === 'repair-new' || sub === 'repair' || sub === 'repair-invoice' ? 'repairs'
        : (sub === 'customer' ? 'customers' : sub)))));

      root.innerHTML = global.MLCAdminCore.renderAdminShell(navSection, innerHtml);
      global.MLCAdminCore.bindEvents(section, rerender);
      if (moduleKind === 'catalog') global.MLCAdminCatalog.bindEvents(section, rerender);
      if (moduleKind === 'pos') global.MLCAdminPOS.bindEvents(section, rerender);
      if (moduleKind === 'repairs') global.MLCAdminRepairs.bindEvents(section, rerender);
      if (moduleKind === 'finance') global.MLCAdminFinance.bindEvents(section, rerender);
      initScrollReveal(!!isInternalRerender);
      restoreFocus();
    }
  }

  function isPhoneInput(el) {
    if (!el || el.tagName !== 'INPUT') return false;
    var name = el.getAttribute('name') || '';
    var id = el.id || '';
    return el.hasAttribute('data-digits-only') ||
      name === 'mobile' || name === 'whatsapp' || name === 'customerMobile' ||
      name === 'supplierWhatsapp' || name === 'phone' || id === 'pos-walkin-mobile';
  }

  document.addEventListener('keydown', function (e) {
    if (!isPhoneInput(e.target)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var allowed = ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter'];
    if (allowed.indexOf(e.key) !== -1) return;
    if (!/^\d$/.test(e.key)) {
      e.preventDefault();
    }
  });

  document.addEventListener('input', function (e) {
    if (!isPhoneInput(e.target)) return;
    var clean = String(e.target.value || '').replace(/\D/g, '').slice(0, 10);
    if (e.target.value !== clean) {
      e.target.value = clean;
    }
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.mlc-select')) {
      document.querySelectorAll('.mlc-select.is-open').forEach(function (sel) {
        sel.classList.remove('is-open');
        var t = sel.querySelector('.mlc-select-trigger');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
    }
    if (e.target.closest('[data-action="toggle-theme"]')) {
      toggleTheme();
    }
    if (e.target.closest('[data-close-modal="1"]') || e.target.id === 'modal-root' || e.target.id === 'more-drawer-backdrop') {
      closeModal();
    }
  });

  global.addEventListener('hashchange', function () {
    window.scrollTo(0, 0);
    if (parseHash().parts[0] === 'products' && !skipNextProductReveal && global.MLCPublic && global.MLCPublic.resetCatalogFilters) {
      global.MLCPublic.resetCatalogFilters();
    }
    renderApp(false);
  });

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initIntroAndLoader();
    initScrollProgress();
    renderApp();

    if (document.readyState === 'complete') {
      hideAppLoadSpinner();
    } else {
      window.addEventListener('load', hideAppLoadSpinner, { once: true });
    }

    if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    }
  });

  global.MLCApp = {
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    showLoader: showLoader,
    navigateBackToCatalogue: navigateBackToCatalogue,
    rerender: renderApp
  };
})(window);
