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

  function getSelectMenu(wrap) {
    if (!wrap) return null;
    var menu = wrap._mlcMenu || wrap.querySelector('.mlc-select-menu');
    if (menu) {
      wrap._mlcMenu = menu;
      menu._mlcWrap = wrap;
    }
    return menu;
  }

  function positionSelectMenu(wrap) {
    var trigger = wrap ? wrap.querySelector('.mlc-select-trigger') : null;
    var menu = getSelectMenu(wrap);
    if (!trigger || !menu) return;
    if (menu.parentNode !== document.body) {
      document.body.appendChild(menu);
    }
    var rect = trigger.getBoundingClientRect();
    var width = Math.min(Math.max(rect.width, 140), window.innerWidth - 16);
    var left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    var spaceBelow = window.innerHeight - rect.bottom - 12;
    var spaceAbove = rect.top - 12;
    var openUp = spaceBelow < 180 && spaceAbove > spaceBelow;
    menu.style.left = left + 'px';
    menu.style.width = width + 'px';
    if (openUp) {
      menu.style.top = 'auto';
      menu.style.bottom = (window.innerHeight - rect.top + 6) + 'px';
      menu.style.maxHeight = Math.min(280, Math.max(120, spaceAbove)) + 'px';
      menu.style.transformOrigin = 'bottom center';
    } else {
      menu.style.bottom = 'auto';
      menu.style.top = (rect.bottom + 6) + 'px';
      menu.style.maxHeight = Math.min(280, Math.max(120, spaceBelow)) + 'px';
      menu.style.transformOrigin = 'top center';
    }
  }

  function closeAllSelects() {
    document.querySelectorAll('.mlc-select-menu.is-open').forEach(function (menu) {
      menu.classList.remove('is-open');
      var home = menu._mlcWrap;
      if (menu.parentNode === document.body) {
        if (home && home.isConnected) home.appendChild(menu);
        else menu.remove();
      }
    });
    document.querySelectorAll('.mlc-select.is-open').forEach(function (other) {
      other.classList.remove('is-open');
      var t = other.querySelector('.mlc-select-trigger');
      if (t) t.setAttribute('aria-expanded', 'false');
      var m = other._mlcMenu;
      if (m) {
        m.classList.remove('is-open');
        if (m.parentNode === document.body) {
          if (other.isConnected) other.appendChild(m);
          else m.remove();
        }
      }
    });
  }

  function openSelectMenu(wrap) {
    if (!wrap) return;
    var trigger = wrap.querySelector('.mlc-select-trigger');
    var menu = getSelectMenu(wrap);
    if (!trigger || !menu) return;
    positionSelectMenu(wrap);
    wrap.classList.add('is-open');
    menu.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
  }

  function upgradeNativeSelects(container) {
    var scope = container || document;
    var esc = global.MLCStore.escapeHtml;

    function syncMenu(wrap, sel, trigger, labelEl) {
      var opts = Array.prototype.slice.call(sel.options);
      var selectedOpt = opts[sel.selectedIndex] || opts[0] || { value: '', text: 'Select' };
      if (labelEl) labelEl.textContent = selectedOpt.text;
      var menu = getSelectMenu(wrap);
      if (!menu) return;
      menu.innerHTML = opts.map(function (o, idx) {
        var isSel = idx === sel.selectedIndex;
        return '<button type="button" class="mlc-select-option ' + (isSel ? 'is-selected' : '') + '" data-native-idx="' + idx + '"><span>' + esc(o.text) + '</span>' + (isSel ? '<span>✓</span>' : '') + '</button>';
      }).join('');
      menu.querySelectorAll('.mlc-select-option').forEach(function (optBtn) {
        optBtn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          var idx = Number(optBtn.getAttribute('data-native-idx'));
          sel.selectedIndex = idx;
          closeAllSelects();
          syncMenu(wrap, sel, trigger, labelEl);
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        });
      });
    }

    scope.querySelectorAll('select.select').forEach(function (sel) {
      if (sel.dataset.mlcUpgraded === '1') return;
      sel.dataset.mlcUpgraded = '1';
      sel.classList.add('mlc-native-hidden');

      var wrap = document.createElement('div');
      wrap.className = 'mlc-select';
      if (sel.style.width) wrap.style.width = sel.style.width;
      if (sel.style.maxWidth) wrap.style.maxWidth = sel.style.maxWidth;

      wrap.innerHTML =
        '<button type="button" class="mlc-select-trigger" aria-haspopup="listbox" aria-expanded="false">' +
        '  <span class="mlc-select-label"></span>' +
        '  <svg class="mlc-select-chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7.5L10 12.5L15 7.5"/></svg>' +
        '</button>' +
        '<div class="mlc-select-menu" role="listbox"></div>';

      sel.parentNode.insertBefore(wrap, sel.nextSibling);

      var trigger = wrap.querySelector('.mlc-select-trigger');
      var labelEl = wrap.querySelector('.mlc-select-label');
      syncMenu(wrap, sel, trigger, labelEl);

      trigger.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var wasOpen = wrap.classList.contains('is-open');
        closeAllSelects();
        if (!wasOpen) {
          openSelectMenu(wrap);
        }
      });

      if ('MutationObserver' in window) {
        var mo = new MutationObserver(function () { syncMenu(wrap, sel, trigger, labelEl); });
        mo.observe(sel, { childList: true });
      }
    });
  }

  function syncTabScrollUI() {
    document.querySelectorAll('.tabs, .pos-cat-strip').forEach(function (strip) {
      var activeBtn = strip.querySelector('.tab-btn.active');
      if (activeBtn && strip.scrollWidth > strip.clientWidth) {
        var targetLeft = activeBtn.offsetLeft - (strip.clientWidth / 2) + (activeBtn.clientWidth / 2);
        strip.scrollLeft = Math.max(0, targetLeft);
      }
    });
    document.querySelectorAll('[data-tabs-scroll]').forEach(function (arrow) {
      arrow.addEventListener('click', function () {
        var wrap = arrow.closest('.tabs-bar-wrap');
        var strip = wrap ? wrap.querySelector('.tabs, .pos-cat-strip') : null;
        if (!strip) return;
        var dir = Number(arrow.getAttribute('data-tabs-scroll')) || 1;
        strip.scrollBy({ left: dir * 150, behavior: 'smooth' });
      });
    });
  }

  function openModal(title, bodyHtml, large) {
    closeAllSelects();
    var root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML =
      '<div class="modal-panel ' + (large ? 'modal-lg' : '') + '">' +
      '  <div class="modal-header"><h3 class="modal-title">' + global.MLCStore.escapeHtml(title) + '</h3><button type="button" class="btn btn-ghost btn-sm" data-close-modal="1">✕</button></div>' +
      '  <div class="modal-body">' + bodyHtml + '</div>' +
      '</div>';
    root.classList.remove('hidden');
    upgradeNativeSelects(root);
  }

  function closeModal() {
    closeAllSelects();
    document.body.classList.remove('printing-modal');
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
      revealVisibleFallElements();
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
      requestAnimationFrame(revealVisibleFallElements);
    }
    if (sessionStorage.getItem('mlc_intro_seen')) {
      if (overlay) overlay.classList.add('hidden');
    } else {
      setTimeout(hideIntro, 2050);
      if (skipBtn) skipBtn.addEventListener('click', hideIntro);
    }
  }

  var scrollRevealObserver = null;

  function revealFallElement(el, delayMs) {
    if (!el || el.classList.contains('is-revealed') || el.classList.contains('fall-done')) return;
    el.style.setProperty('--fall-delay', (delayMs || 0) + 'ms');
    el.classList.add('is-revealed');
    if (scrollRevealObserver) {
      try { scrollRevealObserver.unobserve(el); } catch (e) {}
    }
    var markDone = function () { el.classList.add('fall-done'); };
    el.addEventListener('animationend', markDone, { once: true });
    setTimeout(markDone, 640 + (delayMs || 0));
  }

  function revealVisibleFallElements() {
    var root = document.getElementById('app-root');
    if (!root || !root.classList.contains('fall-ready')) return;
    var overlay = document.getElementById('intro-overlay');
    if (overlay && !overlay.classList.contains('hidden') && !overlay.classList.contains('fade-out')) return;
    var vh = window.innerHeight || document.documentElement.clientHeight || 800;
    var batch = 0;
    root.querySelectorAll('[data-fall]:not(.is-revealed):not(.fall-done)').forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < vh - 16 && rect.bottom > 12) {
        revealFallElement(el, Math.min(batch, 6) * 50);
        batch += 1;
      }
    });
  }

  function observeFallElements(scopeEl) {
    var root = document.getElementById('app-root');
    var container = scopeEl || root;
    if (!root || !container) return;
    var selector = '.page-header, .hero-grid > div, .pub-section .section-head, .kpi-grid > *, .kpi-strip > *, .card:not(.loop-item .card):not(.detail-reveal), .loop-viewport, .public-footer .footer-grid > div';
    var items = container.querySelectorAll(selector);
    if (!items.length) return;
    root.classList.add('fall-ready');

    if ('IntersectionObserver' in window) {
      if (!scrollRevealObserver) {
        scrollRevealObserver = new IntersectionObserver(function (entries) {
          var overlay = document.getElementById('intro-overlay');
          if (overlay && !overlay.classList.contains('hidden') && !overlay.classList.contains('fade-out')) return;
          var batch = 0;
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              revealFallElement(entry.target, Math.min(batch, 6) * 50);
              batch += 1;
            }
          });
        }, { threshold: 0.02, rootMargin: '0px 0px -24px 0px' });
      }
      items.forEach(function (el) {
        if (!el.hasAttribute('data-fall')) el.setAttribute('data-fall', '');
        if (!el.classList.contains('is-revealed') && !el.classList.contains('fall-done')) {
          scrollRevealObserver.observe(el);
        }
      });
    } else {
      items.forEach(function (el, idx) {
        el.setAttribute('data-fall', '');
        revealFallElement(el, Math.min(idx, 6) * 45);
      });
    }

    requestAnimationFrame(revealVisibleFallElements);
  }

  function initScrollReveal(skipFall) {
    if (scrollRevealObserver) {
      scrollRevealObserver.disconnect();
      scrollRevealObserver = null;
    }
    var root = document.getElementById('app-root');
    if (!root) return;
    if (skipFall) {
      root.classList.remove('fall-ready');
      return;
    }
    observeFallElements(root);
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
    if (txt) txt.textContent = text || 'Loading...';
    el.classList.remove('hidden', 'is-fading');
    if (ms) {
      setTimeout(function () { hideAppLoadSpinner(); }, ms);
    }
  }

  function hideAppLoadSpinner() {
    var loader = document.getElementById('bicycle-loader');
    if (!loader || loader.classList.contains('hidden')) return;
    loader.classList.add('is-fading');
    setTimeout(function () {
      loader.classList.add('hidden');
      loader.classList.remove('is-fading');
    }, 220);
  }

  var skipNextProductReveal = false;
  var currentRouteHead = '';

  function navigateBackToCatalogue() {
    skipNextProductReveal = true;
    global.location.hash = '#/products';
  }

  function renderApp(isInternalRerender) {
    closeAllSelects();
    var root = document.getElementById('app-root');
    if (!root) return;
    var activeId = document.activeElement ? document.activeElement.id : '';
    var selStart = document.activeElement && typeof document.activeElement.selectionStart === 'number' ? document.activeElement.selectionStart : null;
    var r = parseHash();
    var p = r.parts;
    currentRouteHead = p[0] || 'home';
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
      skipNextProductReveal = false;
      root.innerHTML = global.MLCPublic.renderCatalogue(null);
      global.MLCPublic.bindEvents('products', null, rerender);
      initScrollReveal(!!isInternalRerender);
      restoreFocus();
      return;
    }
    if (p[0] === 'category' && p[1]) {
      document.body.classList.remove('is-admin');
      root.innerHTML = global.MLCPublic.renderCatalogue(decodeURIComponent(p[1]));
      global.MLCPublic.bindEvents('category', p[1], rerender);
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
      } else if (sub === 'enquiries') {
        innerHtml = global.MLCAdminCore.renderEnquiries();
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
      upgradeNativeSelects(root);
      syncTabScrollUI();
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
    if (e.key === 'Escape') {
      closeAllSelects();
      return;
    }
    // Keyboard navigation for open .mlc-select listbox
    var openWrap = document.querySelector('.mlc-select.is-open');
    if (openWrap && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter')) {
      var openMenu = getSelectMenu(openWrap);
      if (openMenu) {
        var opts = Array.prototype.slice.call(openMenu.querySelectorAll('.mlc-select-option'));
        if (opts.length) {
          var activeIdx = opts.indexOf(document.activeElement);
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            opts[Math.min(opts.length - 1, activeIdx < 0 ? 0 : activeIdx + 1)].focus();
            return;
          }
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            opts[Math.max(0, activeIdx <= 0 ? 0 : activeIdx - 1)].focus();
            return;
          }
          if (e.key === 'Enter' && activeIdx >= 0) {
            e.preventDefault();
            opts[activeIdx].click();
            return;
          }
        }
      }
    }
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
    var pos = typeof e.target.selectionStart === 'number' ? e.target.selectionStart : null;
    var raw = String(e.target.value || '');
    var clean = raw.replace(/\D/g, '').slice(0, 10);
    if (raw !== clean) {
      var removedBefore = pos !== null ? raw.slice(0, pos).replace(/\d/g, '').length : 0;
      e.target.value = clean;
      if (pos !== null && typeof e.target.setSelectionRange === 'function') {
        var nextPos = Math.max(0, Math.min(clean.length, pos - removedBefore));
        try { e.target.setSelectionRange(nextPos, nextPos); } catch (err) {}
      }
    }
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.mlc-select') && !e.target.closest('.mlc-select-menu')) {
      closeAllSelects();
    }
    if (e.target.closest('.pagination-pages .btn') && document.body.classList.contains('is-admin')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
    var nextHead = parseHash().parts[0] || 'home';
    var returningFromDetail = currentRouteHead === 'product';
    if (nextHead === 'products' && !skipNextProductReveal && !returningFromDetail && global.MLCPublic && global.MLCPublic.resetCatalogFilters) {
      global.MLCPublic.resetCatalogFilters();
    }
    renderApp(false);
  });

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initIntroAndLoader();
    initScrollProgress();
    renderApp(false);

    if (document.readyState === 'complete') {
      setTimeout(hideAppLoadSpinner, 140);
    } else {
      window.addEventListener('load', function () { setTimeout(hideAppLoadSpinner, 140); }, { once: true });
    }

    if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    }
  });

  window.addEventListener('scroll', function (ev) {
    if (ev && ev.target && ev.target.classList && ev.target.classList.contains('mlc-select-menu')) return;
    document.querySelectorAll('.mlc-select.is-open').forEach(positionSelectMenu);
  }, { capture: true, passive: true });
  window.addEventListener('resize', function () {
    document.querySelectorAll('.mlc-select.is-open').forEach(positionSelectMenu);
    revealVisibleFallElements();
  }, { passive: true });

  global.MLCApp = {
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    showLoader: showLoader,
    upgradeSelects: upgradeNativeSelects,
    positionSelectMenu: positionSelectMenu,
    openSelectMenu: openSelectMenu,
    closeAllSelects: closeAllSelects,
    observeFallElements: observeFallElements,
    navigateBackToCatalogue: navigateBackToCatalogue,
    rerender: renderApp
  };
})(window);
