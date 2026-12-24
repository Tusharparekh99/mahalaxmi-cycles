(function (global) {
  'use strict';

  var STORAGE_KEY = 'mahalaxmi_cycles_prototype_v1';
  var SESSION_ADMIN_KEY = 'mlc_session_admin_id';

  function roundMoney(n) {
    var num = Number(n);
    if (!Number.isFinite(num)) return 0;
    return Math.round((num + Number.EPSILON) * 100) / 100;
  }

  function safeNonNegMoney(n) {
    return Math.max(0, roundMoney(n));
  }

  function cleanText(str) {
    return String(str == null ? '' : str).trim();
  }

  function cleanDigits(str, maxLen) {
    var digits = String(str == null ? '' : str).replace(/\D/g, '');
    return maxLen ? digits.slice(0, maxLen) : digits;
  }

  function isValidMobile(str) {
    return cleanDigits(str).length === 10;
  }

  function localDateISO(d) {
    var dt = d instanceof Date ? d : new Date();
    var m = String(dt.getMonth() + 1).padStart(2, '0');
    var day = String(dt.getDate()).padStart(2, '0');
    return dt.getFullYear() + '-' + m + '-' + day;
  }

  function formatINR(n) {
    var val = roundMoney(n);
    return '₹' + val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatINRCompact(n) {
    var val = roundMoney(n);
    return '₹' + val.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }

  function amountInWords(amount) {
    var num = Math.floor(Math.max(0, Number(amount) || 0));
    if (num === 0) return 'Rupees Zero Only';
    var ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
      'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    var tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    function twoDigits(n) {
      if (n < 20) return ones[n];
      return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
    }
    function threeDigits(n) {
      var h = Math.floor(n / 100);
      var rem = n % 100;
      return (h ? ones[h] + ' Hundred' + (rem ? ' ' : '') : '') + (rem ? twoDigits(rem) : '');
    }
    var parts = [];
    var crore = Math.floor(num / 10000000); num %= 10000000;
    var lakh = Math.floor(num / 100000); num %= 100000;
    var thousand = Math.floor(num / 1000); num %= 1000;
    if (crore) parts.push(twoDigits(crore) + ' Crore');
    if (lakh) parts.push(twoDigits(lakh) + ' Lakh');
    if (thousand) parts.push(twoDigits(thousand) + ' Thousand');
    if (num) parts.push(threeDigits(num));
    return 'Rupees ' + parts.join(' ') + ' Only';
  }

  function renderPagination(totalItems, pageSize, currentPage, dataAttr) {
    var totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    var page = Math.min(Math.max(1, currentPage || 1), totalPages);
    var start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
    var end = Math.min(totalItems, page * pageSize);
    if (totalItems === 0) return '';
    var btns = '';
    btns += '<button type="button" class="btn btn-outline btn-sm" ' + dataAttr + '="' + Math.max(1, page - 1) + '" ' + (page <= 1 ? 'disabled' : '') + '>‹ Prev</button>';
    for (var p = 1; p <= totalPages; p++) {
      if (totalPages > 7 && p > 2 && p < totalPages - 1 && Math.abs(p - page) > 1) {
        if (p === 3 || p === totalPages - 2) btns += '<span class="muted" style="padding:0 4px;">…</span>';
        continue;
      }
      btns += '<button type="button" class="btn btn-sm ' + (p === page ? 'btn-primary' : 'btn-outline') + '" ' + dataAttr + '="' + p + '">' + p + '</button>';
    }
    btns += '<button type="button" class="btn btn-outline btn-sm" ' + dataAttr + '="' + Math.min(totalPages, page + 1) + '" ' + (page >= totalPages ? 'disabled' : '') + '>Next ›</button>';
    return (
      '<div class="pagination-bar no-print">' +
      '  <span class="muted" style="font-size:12.5px;">Showing ' + start + '–' + end + ' of ' + totalItems + '</span>' +
      '  <div class="pagination-pages">' + btns + '</div>' +
      '</div>'
    );
  }

  function todayISO() {
    return localDateISO(new Date());
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function createInitialState() {
    var today = todayISO();
    return {
      admins: [
        {
          id: 'ADM-1',
          name: 'Tushar Parekh',
          usernames: ['9537272718', 'tusharparekh222@gmail.com'],
          password: 'DemoAdmin@1'
        },
        {
          id: 'ADM-2',
          name: 'Ashvin Parekh',
          usernames: ['9998597798'],
          password: 'DemoAdmin@2'
        }
      ],
      session: {
        loggedInAdminId: null,
        remember: false
      },
      settings: {
        shopName: 'MahaLaxmi Cycles',
        phone: '9998597798',
        whatsapp: '9537272718',
        email: 'tusharparekh222@gmail.com',
        address: 'Shop 10, Sudarshan Shopping Center, Balapir Road, Opposite Adalaj Post Office, Adalaj, Gandhinagar, Gujarat, 382421',
        hours: 'Mon – Sun: 9:00 AM – 8:30 PM',
        mapsQuery: 'Shop 10, Sudarshan Shopping Center, Balapir Road, Opposite Adalaj Post Office, Adalaj, Gandhinagar, Gujarat, 382421',
        upiId: '9537272718@upi',
        nonGst: true,
        allowNegativeStock: false,
        invoicePrefix: 'INV-',
        repairPrefix: 'REP-',
        orderPrefix: 'ORD-',
        customerPrefix: 'CUST-',
        skuPrefix: 'SKU-',
        defaultLabourCharge: 80,
        defaultInspectionCharge: 30,
        invoiceTerms: '1. Non-GST Retail Bill. 2. Check product & spares at delivery. 3. Warranty as per manufacturer terms.',
        returnPolicy: 'Temporary Sales Return Policy: Unused items in original condition with original bill may be returned or exchanged within 7 days of purchase. Rubber gas pipes, electrical spares, and custom-fitted repair parts are non-returnable unless defective at delivery.',
        notifyLowStock: true,
        notifyRepairDone: true
      },
      sequences: {
        product: 18,
        customer: 5,
        invoice: 4,
        repair: 4,
        order: 3,
        payment: 5,
        expense: 4,
        salesReturn: 1
      },
      categories: [
        {
          id: 'cat-bicycles',
          name: 'Bicycles',
          description: 'Kids, boys, girls, adult city & geared mountain bicycles.',
          order: 1,
          active: true,
          artType: 'bicycle',
          subcategories: [
            { id: 'sub-kids-bike', name: 'Kids Bicycles', active: true },
            { id: 'sub-boys-bike', name: 'Boys Bicycles', active: true },
            { id: 'sub-girls-bike', name: 'Girls Bicycles', active: true },
            { id: 'sub-adult-bike', name: 'Adult Bicycles', active: true },
            { id: 'sub-mtb', name: 'Mountain Bicycles', active: true },
            { id: 'sub-gear-bike', name: 'Gear Bicycles', active: true },
            { id: 'sub-nongear-bike', name: 'Non-Gear Bicycles', active: true }
          ]
        },
        {
          id: 'cat-tricycles',
          name: 'Tricycles',
          description: 'Safe baby, musical & regular kids tricycles.',
          order: 2,
          active: true,
          artType: 'tricycle',
          subcategories: [
            { id: 'sub-baby-tri', name: 'Baby Tricycles', active: true },
            { id: 'sub-kids-tri', name: 'Kids Tricycles', active: true },
            { id: 'sub-musical-tri', name: 'Musical Tricycles', active: true },
            { id: 'sub-regular-tri', name: 'Regular Tricycles', active: true }
          ]
        },
        {
          id: 'cat-stoves',
          name: 'Gas Stoves',
          description: 'ISI-certified 1, 2, 3 & 4 burner glass & steel stoves.',
          order: 3,
          active: true,
          artType: 'gas-glass',
          subcategories: [
            { id: 'sub-1burner', name: 'Single Burner', active: true },
            { id: 'sub-2burner', name: 'Double Burner', active: true },
            { id: 'sub-3burner', name: 'Three Burner', active: true },
            { id: 'sub-4burner', name: 'Four Burner', active: true },
            { id: 'sub-glass-stove', name: 'Glass Top Gas Stove', active: true },
            { id: 'sub-ss-stove', name: 'Stainless Steel Gas Stove', active: true }
          ]
        },
        {
          id: 'cat-bike-acc',
          name: 'Bicycle & Tricycle Accessories',
          description: 'Bells, locks, stands, seats, baskets, lights, tyres & tubes.',
          order: 4,
          active: true,
          artType: 'accessory',
          subcategories: [
            { id: 'sub-bell', name: 'Bicycle Bell & Lights', active: true },
            { id: 'sub-lock', name: 'Bicycle Lock & Stand', active: true },
            { id: 'sub-seat', name: 'Seats, Pedals & Basket', active: true },
            { id: 'sub-tyre', name: 'Tyres & Tubes', active: true }
          ]
        },
        {
          id: 'cat-gas-acc',
          name: 'Gas Stove Accessories',
          description: 'Suraksha gas pipes, regulators, lighters, burners & knobs.',
          order: 5,
          active: true,
          artType: 'gas-stove',
          subcategories: [
            { id: 'sub-pipe', name: 'Gas Pipe & Regulator', active: true },
            { id: 'sub-lighter', name: 'Gas Lighter & Stand', active: true },
            { id: 'sub-burner', name: 'Burners & Knobs', active: true }
          ]
        },
        {
          id: 'cat-spares',
          name: 'Spare Parts',
          description: 'Genuine repair spares for bicycles, tricycles & gas stoves.',
          order: 6,
          active: true,
          artType: 'spare',
          subcategories: [
            { id: 'sub-bike-spare', name: 'Bicycle & Tricycle Spares', active: true },
            { id: 'sub-gas-spare', name: 'Gas Stove Spares', active: true }
          ]
        }
      ],
      products: [
        {
          id: 'PRD-1', code: 'SKU-0001', barcode: '8901001001', name: 'Hero Sprint Pro 26T MTB',
          categoryId: 'cat-bicycles', subcategoryId: 'sub-mtb', brand: 'Hero',
          description: 'Sturdy steel frame 26-inch mountain bicycle with front suspension and dual V-brakes.',
          specs: 'Wheel: 26" | Frame: 18" Hi-Ten Steel | Brake: V-Brake | Single Speed',
          artType: 'mtb', supplierPrice: 5400, minSellingPrice: 6100, sellingPrice: 6850, discount: 0,
          stock: 6, minStock: 2, unit: 'Piece', arrived: true, active: true, notes: 'Fast moving teen/adult MTB'
        },
        {
          id: 'PRD-2', code: 'SKU-0002', barcode: '8901001002', name: 'Avon Storm 21-Speed Gear Cycle',
          categoryId: 'cat-bicycles', subcategoryId: 'sub-gear-bike', brand: 'Avon',
          description: '21-speed Shimano derailleur geared bicycle with disc brakes for fitness and commuting.',
          specs: 'Wheel: 27.5" | Gears: 21-Speed | Brake: Dual Disc',
          artType: 'mtb', supplierPrice: 7800, minSellingPrice: 8900, sellingPrice: 9800, discount: 200,
          stock: 3, minStock: 2, unit: 'Piece', arrived: true, active: true, notes: ''
        },
        {
          id: 'PRD-3', code: 'SKU-0003', barcode: '8901001003', name: 'BSA Champ 16T Kids Bicycle',
          categoryId: 'cat-bicycles', subcategoryId: 'sub-kids-bike', brand: 'BSA',
          description: 'Bright kids bicycle with training side wheels, front basket, and full chain cover.',
          specs: 'Wheel: 16" | Age: 4-7 Years | Side Support Wheels Included',
          artType: 'kids-bike', supplierPrice: 3100, minSellingPrice: 3600, sellingPrice: 4100, discount: 0,
          stock: 5, minStock: 2, unit: 'Piece', arrived: true, active: true, notes: ''
        },
        {
          id: 'PRD-4', code: 'SKU-0004', barcode: '8901001004', name: 'Atlas Goldline 22" Roadster',
          categoryId: 'cat-bicycles', subcategoryId: 'sub-adult-bike', brand: 'Atlas',
          description: 'Classic heavy-duty commuter bicycle with rear carrier, stand, and lock.',
          specs: 'Wheel: 22" | Frame: Heavy Steel | Included: Carrier & Stand',
          artType: 'bicycle', supplierPrice: 4200, minSellingPrice: 4750, sellingPrice: 5250, discount: 0,
          stock: 4, minStock: 2, unit: 'Piece', arrived: true, active: true, notes: ''
        },
        {
          id: 'PRD-5', code: 'SKU-0005', barcode: '8901001005', name: 'Dash Musical Baby Tricycle',
          categoryId: 'cat-tricycles', subcategoryId: 'sub-musical-tri', brand: 'Dash',
          description: 'Cushioned baby tricycle with parental push handle, safety belt, and musical horn.',
          specs: 'Age: 1.5-4 Years | Push Handle: Yes | Canopy: Detachable',
          artType: 'tricycle', supplierPrice: 1350, minSellingPrice: 1650, sellingPrice: 1950, discount: 0,
          stock: 7, minStock: 2, unit: 'Piece', arrived: true, active: true, notes: ''
        },
        {
          id: 'PRD-6', code: 'SKU-0006', barcode: '8901001006', name: 'Racer Regular Kids Tricycle',
          categoryId: 'cat-tricycles', subcategoryId: 'sub-regular-tri', brand: 'MahaLaxmi Select',
          description: 'Durable steel-body kids tricycle with wide EVA wheels and rear storage bin.',
          specs: 'Age: 2-5 Years | Frame: Powder-Coated Steel',
          artType: 'tricycle', supplierPrice: 880, minSellingPrice: 1100, sellingPrice: 1300, discount: 0,
          stock: 2, minStock: 3, unit: 'Piece', arrived: true, active: true, notes: 'Low stock alert'
        },
        {
          id: 'PRD-7', code: 'SKU-0007', barcode: '8901001007', name: 'Surya Flame 2-Burner Glass Top Stove',
          categoryId: 'cat-stoves', subcategoryId: 'sub-glass-stove', brand: 'Surya',
          description: 'Toughened 6mm black glass top 2-burner gas stove with heavy brass burners.',
          specs: 'Burners: 2 Brass | Top: 6mm Toughened Glass | ISI Certified',
          artType: 'gas-glass', supplierPrice: 1650, minSellingPrice: 2050, sellingPrice: 2450, discount: 0,
          stock: 8, minStock: 3, unit: 'Piece', arrived: true, active: true, notes: ''
        },
        {
          id: 'PRD-8', code: 'SKU-0008', barcode: '8901001008', name: 'Prestige 3-Burner Stainless Steel Stove',
          categoryId: 'cat-stoves', subcategoryId: 'sub-3burner', brand: 'Prestige',
          description: 'Rust-proof stainless steel body 3-burner manual ignition gas stove for family kitchens.',
          specs: 'Burners: 3 Brass | Body: Heavy Gauge SS | Pan Support: Powder Coated',
          artType: 'gas-stove', supplierPrice: 2300, minSellingPrice: 2750, sellingPrice: 3200, discount: 0,
          stock: 4, minStock: 2, unit: 'Piece', arrived: true, active: true, notes: ''
        },
        {
          id: 'PRD-9', code: 'SKU-0009', barcode: '8901001009', name: 'Laxmi Single Burner Compact Stove',
          categoryId: 'cat-stoves', subcategoryId: 'sub-1burner', brand: 'Laxmi',
          description: 'Compact single brass burner stainless steel stove ideal for bachelors and hostels.',
          specs: 'Burners: 1 Brass | Body: Stainless Steel',
          artType: 'gas-stove', supplierPrice: 680, minSellingPrice: 850, sellingPrice: 1050, discount: 0,
          stock: 5, minStock: 2, unit: 'Piece', arrived: true, active: true, notes: ''
        },
        {
          id: 'PRD-10', code: 'SKU-0010', barcode: '8901001010', name: 'Ralson 26x1.95 Bicycle Tyre',
          categoryId: 'cat-bike-acc', subcategoryId: 'sub-tyre', brand: 'Ralson',
          description: 'Heavy-grip nylon MTB bicycle tyre suitable for 26-inch rims.',
          specs: 'Size: 26 x 1.95 | Material: High-Grip Nylon',
          artType: 'spare', supplierPrice: 240, minSellingPrice: 310, sellingPrice: 380, discount: 0,
          stock: 14, minStock: 5, unit: 'Piece', arrived: true, active: true, notes: ''
        },
        {
          id: 'PRD-11', code: 'SKU-0011', barcode: '8901001011', name: 'Ralson 26" Butyl Bicycle Tube',
          categoryId: 'cat-bike-acc', subcategoryId: 'sub-tyre', brand: 'Ralson',
          description: 'Leak-resistant thick butyl bicycle tube for 26-inch MTB and city cycles.',
          specs: 'Size: 26" | Valve: Dunlop/Schrader',
          artType: 'spare', supplierPrice: 95, minSellingPrice: 130, sellingPrice: 160, discount: 0,
          stock: 18, minStock: 6, unit: 'Piece', arrived: true, active: true, notes: ''
        },
        {
          id: 'PRD-12', code: 'SKU-0012', barcode: '8901001012', name: 'Classic Brass Bicycle Ring Bell',
          categoryId: 'cat-bike-acc', subcategoryId: 'sub-bell', brand: 'KingBell',
          description: 'Loud crisp metallic ring bell compatible with all cycle handlebars.',
          specs: 'Fit: Universal 22.2mm Handlebar',
          artType: 'accessory', supplierPrice: 55, minSellingPrice: 90, sellingPrice: 120, discount: 0,
          stock: 22, minStock: 5, unit: 'Piece', arrived: true, active: true, notes: ''
        },
        {
          id: 'PRD-13', code: 'SKU-0013', barcode: '8901001013', name: 'Heavy Cable Number Lock (1.2m)',
          categoryId: 'cat-bike-acc', subcategoryId: 'sub-lock', brand: 'SafeRide',
          description: 'Braided steel anti-theft bicycle cable lock with 2 keys and frame holder.',
          specs: 'Length: 1.2m | Keys: 2 Included',
          artType: 'accessory', supplierPrice: 120, minSellingPrice: 170, sellingPrice: 220, discount: 0,
          stock: 9, minStock: 4, unit: 'Piece', arrived: true, active: true, notes: ''
        },
        {
          id: 'PRD-14', code: 'SKU-0014', barcode: '8901001014', name: 'Suraksha Steel-Braided Gas Pipe (1.5m)',
          categoryId: 'cat-gas-acc', subcategoryId: 'sub-pipe', brand: 'Suraksha',
          description: 'ISI-approved 3-layer flame-resistant & rodent-proof LPG hose pipe.',
          specs: 'Length: 1.5 Meter | Standard: IS 9573',
          artType: 'gas-stove', supplierPrice: 145, minSellingPrice: 210, sellingPrice: 260, discount: 0,
          stock: 15, minStock: 5, unit: 'Piece', arrived: true, active: true, notes: ''
        },
        {
          id: 'PRD-15', code: 'SKU-0015', barcode: '8901001015', name: 'Heavy Brass Gas Stove Burner (Large)',
          categoryId: 'cat-spares', subcategoryId: 'sub-gas-spare', brand: 'Surya',
          description: 'Replacement heavy forged brass gas burner with blue-flame jet ports.',
          specs: 'Weight: 195g | Material: Forged Brass',
          artType: 'spare', supplierPrice: 130, minSellingPrice: 190, sellingPrice: 240, discount: 0,
          stock: 11, minStock: 4, unit: 'Piece', arrived: true, active: true, notes: ''
        },
        {
          id: 'PRD-16', code: 'SKU-0016', barcode: '8901001016', name: 'Universal Gas Regulator Knob Set (2 Pcs)',
          categoryId: 'cat-gas-acc', subcategoryId: 'sub-burner', brand: 'MahaLaxmi Select',
          description: 'Heat-resistant ABS gas stove control knobs for 2/3/4 burner stoves.',
          specs: 'Pack: 2 Pieces | Stem: D-Type Standard',
          artType: 'spare', supplierPrice: 35, minSellingPrice: 60, sellingPrice: 90, discount: 0,
          stock: 25, minStock: 6, unit: 'Set', arrived: true, active: true, notes: ''
        },
        {
          id: 'PRD-17', code: 'SKU-0017', barcode: '8901001017', name: 'Brake Cable & Pad Combo Kit',
          categoryId: 'cat-spares', subcategoryId: 'sub-bike-spare', brand: 'Hero Spares',
          description: 'Complete front/rear inner brake wire with rubber V-brake shoes.',
          specs: 'Includes: 2 Cables + 2 Brake Pad Pairs',
          artType: 'spare', supplierPrice: 65, minSellingPrice: 100, sellingPrice: 140, discount: 0,
          stock: 2, minStock: 5, unit: 'Set', arrived: true, active: true, notes: 'Low stock for workshop'
        },
        {
          id: 'PRD-18', code: 'SKU-0018', barcode: '8901001018', name: 'Sunflame 4-Burner Glass Top Stove',
          categoryId: 'cat-stoves', subcategoryId: 'sub-4burner', brand: 'Sunflame',
          description: '4-burner toughened glass top gas stove — currently ordered from supplier.',
          specs: 'Burners: 4 Brass | Top: 7mm Toughened Glass',
          artType: 'gas-glass', supplierPrice: 3600, minSellingPrice: 4300, sellingPrice: 4950, discount: 0,
          stock: 0, minStock: 2, unit: 'Piece', arrived: false, active: true, notes: 'Will appear on public website once supplier order ORD-0002 is marked Received'
        }
      ],
      customers: [
        {
          id: 'CUST-0001', name: 'Rameshbhai Patel', mobile: '9825101122', whatsapp: '9825101122',
          email: '', address: 'Shastri Nagar, Street 3', city: 'Rajkot', state: 'Gujarat', pin: '360001',
          createdAt: '2026-11-12', active: true, notes: 'Regular family customer'
        },
        {
          id: 'CUST-0002', name: 'Kiranben Jadeja', mobile: '9879203344', whatsapp: '9879203344',
          email: '', address: 'Patel Colony, Block B', city: 'Rajkot', state: 'Gujarat', pin: '360002',
          createdAt: '2026-12-01', active: true, notes: 'Bought 2-burner stove; brings cycle for service'
        },
        {
          id: 'CUST-0003', name: 'Mahesh Solanki', mobile: '9724556677', whatsapp: '9724556677',
          email: '', address: 'Gondal Road', city: 'Rajkot', state: 'Gujarat', pin: '360004',
          createdAt: '2026-12-15', active: true, notes: ''
        },
        {
          id: 'CUST-0004', name: 'Dinesh Parmar', mobile: '9909112233', whatsapp: '9909112233',
          email: '', address: 'Bhakti Nagar', city: 'Rajkot', state: 'Gujarat', pin: '360002',
          createdAt: today, active: true, notes: ''
        }
      ],
      supplierOrders: [
        {
          id: 'ORD-0001',
          supplierName: 'Patel Cycle Distributors',
          supplierWhatsapp: '9825098250',
          status: 'Received',
          date: '2026-12-14',
          notes: 'Monthly bicycle & tube restock',
          items: [
            { productId: 'PRD-1', name: 'Hero Sprint Pro 26T MTB', qty: 4, unitCost: 5400 },
            { productId: 'PRD-11', name: 'Ralson 26" Butyl Bicycle Tube', qty: 10, unitCost: 95 }
          ]
        },
        {
          id: 'ORD-0002',
          supplierName: 'Shreeji Gas & Appliances',
          supplierWhatsapp: '9898123456',
          status: 'Ordered',
          date: '2026-12-21',
          notes: 'Sent via WhatsApp; awaiting tempo delivery',
          items: [
            { productId: 'PRD-18', name: 'Sunflame 4-Burner Glass Top Stove', qty: 3, unitCost: 3600 },
            { productId: 'PRD-15', name: 'Heavy Brass Gas Stove Burner (Large)', qty: 10, unitCost: 130 }
          ]
        },
        {
          id: 'ORD-0003',
          supplierName: 'Kishan Cycle Spares',
          supplierWhatsapp: '9979011223',
          status: 'Draft',
          date: today,
          notes: 'Low stock brake kits & tricycles',
          items: [
            { productId: 'PRD-17', name: 'Brake Cable & Pad Combo Kit', qty: 12, unitCost: 65 },
            { productId: 'PRD-6', name: 'Racer Regular Kids Tricycle', qty: 4, unitCost: 880 }
          ]
        }
      ],
      invoices: [
        {
          id: 'INV-0001',
          date: '2026-12-18',
          customerId: 'CUST-0001',
          customerName: 'Rameshbhai Patel',
          customerMobile: '9825101122',
          customerAddress: 'Shastri Nagar, Street 3, Rajkot',
          type: 'Sale',
          status: 'Active',
          items: [
            { productId: 'PRD-1', code: 'SKU-0001', name: 'Hero Sprint Pro 26T MTB', qty: 1, listedPrice: 6850, unitPrice: 6500, discount: 0, total: 6500, supplierPrice: 5400 },
            { productId: 'PRD-12', code: 'SKU-0012', name: 'Classic Brass Bicycle Ring Bell', qty: 1, listedPrice: 120, unitPrice: 120, discount: 0, total: 120, supplierPrice: 55 }
          ],
          subtotal: 6620,
          billDiscount: 0,
          extraCharges: 0,
          labourCharges: 0,
          grandTotal: 6620,
          paidAmount: 6620,
          balance: 0,
          paymentMethod: 'UPI',
          paymentStatus: 'Paid',
          notes: 'Negotiated ₹350 off on bicycle'
        },
        {
          id: 'INV-0002',
          date: '2026-12-20',
          customerId: 'CUST-0002',
          customerName: 'Kiranben Jadeja',
          customerMobile: '9879203344',
          customerAddress: 'Patel Colony, Block B, Rajkot',
          type: 'Sale',
          status: 'Active',
          items: [
            { productId: 'PRD-7', code: 'SKU-0007', name: 'Surya Flame 2-Burner Glass Top Stove', qty: 1, listedPrice: 2450, unitPrice: 2350, discount: 0, total: 2350, supplierPrice: 1650 },
            { productId: 'PRD-14', code: 'SKU-0014', name: 'Suraksha Steel-Braided Gas Pipe (1.5m)', qty: 1, listedPrice: 260, unitPrice: 250, discount: 0, total: 250, supplierPrice: 145 }
          ],
          subtotal: 2600,
          billDiscount: 0,
          extraCharges: 0,
          labourCharges: 0,
          grandTotal: 2600,
          paidAmount: 1600,
          balance: 1000,
          paymentMethod: 'Cash',
          paymentStatus: 'Partially Paid',
          notes: '₹1,000 balance promised in 3 days'
        },
        {
          id: 'INV-0003',
          date: today,
          customerId: 'CUST-0004',
          customerName: 'Dinesh Parmar',
          customerMobile: '9909112233',
          customerAddress: 'Bhakti Nagar, Rajkot',
          type: 'Sale',
          status: 'Active',
          items: [
            { productId: 'PRD-3', code: 'SKU-0003', name: 'BSA Champ 16T Kids Bicycle', qty: 1, listedPrice: 4100, unitPrice: 3950, discount: 0, total: 3950, supplierPrice: 3100 },
            { productId: 'PRD-13', code: 'SKU-0013', name: 'Heavy Cable Number Lock (1.2m)', qty: 1, listedPrice: 220, unitPrice: 200, discount: 0, total: 200, supplierPrice: 120 }
          ],
          subtotal: 4150,
          billDiscount: 50,
          extraCharges: 0,
          labourCharges: 0,
          grandTotal: 4100,
          paidAmount: 4100,
          balance: 0,
          paymentMethod: 'UPI',
          paymentStatus: 'Paid',
          notes: ''
        }
      ],
      salesReturns: [],
      repairs: [
        {
          id: 'REP-0001',
          customerId: 'CUST-0003',
          customerName: 'Mahesh Solanki',
          customerMobile: '9724556677',
          productType: 'Bicycle',
          brand: 'Hero',
          model: 'Ranger 26T',
          description: 'Red MTB with front basket',
          complaint: 'Rear tyre flat and rear brake wire snapped',
          accessoriesReceived: 'Lock key attached',
          condition: 'Used, dusty frame',
          dateReceived: '2026-12-22',
          expectedDelivery: today,
          estimatedCharges: 450,
          diagnosis: 'Rear tube punctured beyond patch; brake wire rusted',
          workDetails: 'Replaced rear tube and rear brake cable + tuned wheel alignment',
          spareParts: [
            { productId: 'PRD-11', code: 'SKU-0011', name: 'Ralson 26" Butyl Bicycle Tube', qty: 1, unitPrice: 160, isCustom: false },
            { productId: 'PRD-17', code: 'SKU-0017', name: 'Brake Cable & Pad Combo Kit', qty: 1, unitPrice: 140, isCustom: false }
          ],
          inspectionCharges: 0,
          labourCharges: 120,
          additionalCharges: 0,
          discount: 0,
          totalCost: 420,
          advancePaid: 100,
          paidAmount: 100,
          balance: 320,
          status: 'Ready for Delivery',
          invoiceId: null,
          customerNotes: 'Call before 6 PM',
          repairNotes: 'Tested brake grip'
        },
        {
          id: 'REP-0002',
          customerId: 'CUST-0002',
          customerName: 'Kiranben Jadeja',
          customerMobile: '9879203344',
          productType: 'Gas Stove',
          brand: 'Prestige',
          model: '2-Burner Steel',
          description: 'Old steel 2-burner stove',
          complaint: 'Yellow flame & low pressure on right burner',
          accessoriesReceived: 'Both pan supports',
          condition: 'Working left burner, clogged right jet',
          dateReceived: today,
          expectedDelivery: today,
          estimatedCharges: 320,
          diagnosis: 'Brass burner choked and jet nozzle blocked',
          workDetails: '',
          spareParts: [],
          inspectionCharges: 30,
          labourCharges: 80,
          additionalCharges: 0,
          discount: 0,
          totalCost: 110,
          advancePaid: 0,
          paidAmount: 0,
          balance: 110,
          status: 'Repair In Progress',
          invoiceId: null,
          customerNotes: 'Urgent dinner use',
          repairNotes: 'May need new burner if cleaning fails'
        },
        {
          id: 'REP-0003',
          customerId: 'CUST-0001',
          customerName: 'Rameshbhai Patel',
          customerMobile: '9825101122',
          productType: 'Tricycle',
          brand: 'Dash',
          model: 'Baby Push Trike',
          description: 'Blue baby tricycle',
          complaint: 'Front pedal loose and bell broken',
          accessoriesReceived: 'Push rod',
          condition: 'Good',
          dateReceived: '2026-12-19',
          expectedDelivery: '2026-12-20',
          estimatedCharges: 220,
          diagnosis: 'Pedal cotter pin worn; replaced bell',
          workDetails: 'Tightened crank & fitted new ring bell',
          spareParts: [
            { productId: 'PRD-12', code: 'SKU-0012', name: 'Classic Brass Bicycle Ring Bell', qty: 1, unitPrice: 120, isCustom: false }
          ],
          inspectionCharges: 0,
          labourCharges: 80,
          additionalCharges: 0,
          discount: 0,
          totalCost: 200,
          advancePaid: 0,
          paidAmount: 200,
          balance: 0,
          status: 'Delivered',
          invoiceId: 'INV-REP-0003',
          customerNotes: '',
          repairNotes: 'Delivered to customer'
        }
      ],
      payments: [
        { id: 'PAY-0001', date: '2026-12-18', customerId: 'CUST-0001', customerName: 'Rameshbhai Patel', targetType: 'Invoice', targetId: 'INV-0001', amount: 6620, method: 'UPI', reference: 'UPI-4352198', notes: 'Full payment' },
        { id: 'PAY-0002', date: '2026-12-20', customerId: 'CUST-0002', customerName: 'Kiranben Jadeja', targetType: 'Invoice', targetId: 'INV-0002', amount: 1600, method: 'Cash', reference: '', notes: 'Partial cash' },
        { id: 'PAY-0003', date: '2026-12-20', customerId: 'CUST-0001', customerName: 'Rameshbhai Patel', targetType: 'Repair', targetId: 'REP-0003', amount: 200, method: 'Cash', reference: '', notes: 'Repair delivery payment' },
        { id: 'PAY-0004', date: '2026-12-22', customerId: 'CUST-0003', customerName: 'Mahesh Solanki', targetType: 'Repair', targetId: 'REP-0001', amount: 100, method: 'Cash', reference: '', notes: 'Optional repair advance' },
        { id: 'PAY-0005', date: today, customerId: 'CUST-0004', customerName: 'Dinesh Parmar', targetType: 'Invoice', targetId: 'INV-0003', amount: 4100, method: 'UPI', reference: 'UPI-8891201', notes: 'Full payment' }
      ],
      expenseCategories: ['Shop Rent', 'Electricity Bill', 'Transportation', 'Maintenance', 'Shop Supplies', 'Tea & Hospitality', 'Other Expenses'],
      expenses: [
        { id: 'EXP-0001', date: '2026-12-05', category: 'Shop Rent', description: 'December Shop Rent', amount: 8500, method: 'Bank Transfer', reference: 'NEFT-1205', notes: '' },
        { id: 'EXP-0002', date: '2026-12-12', category: 'Electricity Bill', description: 'PGVCL Shop Meter Bill', amount: 1180, method: 'UPI', reference: 'PGVCL-992', notes: '' },
        { id: 'EXP-0003', date: '2026-12-19', category: 'Transportation', description: 'Tempo freight for cycle cartons', amount: 450, method: 'Cash', reference: '', notes: '' },
        { id: 'EXP-0004', date: today, category: 'Shop Supplies', description: 'Grease, oil & puncture solution', amount: 320, method: 'Cash', reference: '', notes: 'Workshop consumables' }
      ],
      stockLedger: [
        { id: 'STK-1', date: '2026-12-14', productId: 'PRD-1', productName: 'Hero Sprint Pro 26T MTB', type: 'Purchase Received', prevQty: 3, delta: 4, newQty: 7, ref: 'ORD-0001', user: 'Tushar Parekh', remarks: 'Supplier order received' },
        { id: 'STK-2', date: '2026-12-18', productId: 'PRD-1', productName: 'Hero Sprint Pro 26T MTB', type: 'Sale', prevQty: 7, delta: -1, newQty: 6, ref: 'INV-0001', user: 'Tushar Parekh', remarks: 'POS Sale' },
        { id: 'STK-3', date: '2026-12-22', productId: 'PRD-11', productName: 'Ralson 26" Butyl Bicycle Tube', type: 'Repair Consumption', prevQty: 19, delta: -1, newQty: 18, ref: 'REP-0001', user: 'Tushar Parekh', remarks: 'Used in bicycle repair' },
        { id: 'STK-4', date: today, productId: 'PRD-3', productName: 'BSA Champ 16T Kids Bicycle', type: 'Sale', prevQty: 6, delta: -1, newQty: 5, ref: 'INV-0003', user: 'Ashvin Parekh', remarks: 'POS Sale' }
      ],
      enquiries: []
    };
  }

  var state = loadState();

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        var init = createInitialState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
        return init;
      }
      var parsed = JSON.parse(raw);
      if (parsed && parsed.settings && parsed.settings.address === 'Main Bazaar Road, Near Old Bus Stand, Gujarat 360001') {
        parsed.settings.address = 'Shop 10, Sudarshan Shopping Center, Balapir Road, Opposite Adalaj Post Office, Adalaj, Gandhinagar, Gujarat, 382421';
        parsed.settings.mapsQuery = 'Shop 10, Sudarshan Shopping Center, Balapir Road, Opposite Adalaj Post Office, Adalaj, Gandhinagar, Gujarat, 382421';
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      if (parsed && Array.isArray(parsed.admins)) {
        var migrated = false;
        parsed.admins.forEach(function (adm) {
          if (adm.password === 'Tushar@4262') { adm.password = 'DemoAdmin@1'; migrated = true; }
          if (adm.password === 'Ashvin@7798') { adm.password = 'DemoAdmin@2'; migrated = true; }
        });
        if (migrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      if (parsed) {
        parsed.enquiries = Array.isArray(parsed.enquiries) ? parsed.enquiries : [];
        parsed.salesReturns = Array.isArray(parsed.salesReturns) ? parsed.salesReturns : [];
        parsed.stockLedger = Array.isArray(parsed.stockLedger) ? parsed.stockLedger : [];
        parsed.settings = parsed.settings || {};
        if (!parsed.settings.skuPrefix) parsed.settings.skuPrefix = 'SKU-';
        if (!parsed.settings.orderPrefix) parsed.settings.orderPrefix = 'ORD-';
        if (!parsed.settings.customerPrefix) parsed.settings.customerPrefix = 'CUST-';
        if (parsed.session && !parsed.session.remember && parsed.session.loggedInAdminId) {
          // Non-remembered login only lives in sessionStorage
          parsed.session.loggedInAdminId = null;
        }
      }
      return parsed;
    } catch (e) {
      return createInitialState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota issues in private browsing
    }
  }

  function resetDemoData() {
    var active = getActiveAdmin();
    var remember = !!(state.session && state.session.remember);
    state = createInitialState();
    if (active) {
      state.session.remember = remember;
      if (remember) state.session.loggedInAdminId = active.id;
      else try { sessionStorage.setItem(SESSION_ADMIN_KEY, active.id); } catch (e) {}
    }
    saveState();
  }

  function nextId(seqKey, prefix) {
    state.sequences[seqKey] = (state.sequences[seqKey] || 0) + 1;
    var num = String(state.sequences[seqKey]).padStart(4, '0');
    saveState();
    return prefix + num;
  }

  function getActiveAdmin() {
    var id = state.session && state.session.loggedInAdminId;
    if (!id) {
      try { id = sessionStorage.getItem(SESSION_ADMIN_KEY); } catch (e) { id = null; }
    }
    if (!id) return null;
    return state.admins.find(function (a) { return a.id === id; }) || null;
  }

  function loginAdmin(username, password, remember) {
    var u = String(username || '').trim().toLowerCase();
    var p = String(password || '');
    var found = state.admins.find(function (a) {
      return a.usernames.some(function (alias) { return alias.toLowerCase() === u; }) && a.password === p;
    });
    if (!found) return null;
    state.session.remember = !!remember;
    if (state.session.remember) {
      state.session.loggedInAdminId = found.id;
      try { sessionStorage.removeItem(SESSION_ADMIN_KEY); } catch (e) {}
    } else {
      state.session.loggedInAdminId = null;
      try { sessionStorage.setItem(SESSION_ADMIN_KEY, found.id); } catch (e) {}
    }
    saveState();
    return found;
  }

  function logoutAdmin() {
    state.session.loggedInAdminId = null;
    state.session.remember = false;
    try { sessionStorage.removeItem(SESSION_ADMIN_KEY); } catch (e) {}
    saveState();
  }

  function adjustStock(productId, delta, type, ref, remarks) {
    var prod = state.products.find(function (p) { return p.id === productId; });
    if (!prod) return { ok: false, error: 'Product not found' };
    var numDelta = Number(delta);
    if (!Number.isFinite(numDelta)) {
      return { ok: false, error: 'Invalid stock adjustment quantity' };
    }
    if (numDelta === 0) {
      return { ok: true, product: prod };
    }
    var prevQty = Number.isFinite(Number(prod.stock)) ? Number(prod.stock) : 0;
    var nextQty = roundMoney(prevQty + numDelta);
    if (nextQty < 0 && !state.settings.allowNegativeStock) {
      return { ok: false, error: 'Insufficient stock for ' + prod.name + ' (Available: ' + prevQty + ')' };
    }
    prod.stock = nextQty;
    if (nextQty > 0) {
      prod.arrived = true;
    }
    var admin = getActiveAdmin();
    state.stockLedger.unshift({
      id: 'STK-' + (state.stockLedger.length + 1),
      date: todayISO(),
      productId: prod.id,
      productName: prod.name,
      type: type,
      prevQty: prevQty,
      delta: numDelta,
      newQty: nextQty,
      ref: ref || '-',
      user: admin ? admin.name : 'Admin',
      remarks: remarks || ''
    });
    saveState();
    return { ok: true, product: prod };
  }

  function getReturnedQty(invoiceId, productId) {
    return (state.salesReturns || []).reduce(function (sum, sr) {
      return (sr.invoiceId === invoiceId && sr.productId === productId) ? sum + Number(sr.qty || 0) : sum;
    }, 0);
  }

  function voidInvoicePayments(invoiceId, reasonNote) {
    (state.payments || []).forEach(function (p) {
      if (p.targetType === 'Invoice' && p.targetId === invoiceId && p.status !== 'Voided') {
        p.status = 'Voided';
        p.notes = (p.notes ? p.notes + ' · ' : '') + (reasonNote || 'Voided on invoice cancellation');
      }
    });
  }

  function getCategoryName(catId) {
    var cat = state.categories.find(function (c) { return c.id === catId; });
    return cat ? cat.name : 'Uncategorized';
  }

  function getSubcategoryName(catId, subId) {
    var cat = state.categories.find(function (c) { return c.id === catId; });
    if (!cat) return '';
    var sub = (cat.subcategories || []).find(function (s) { return s.id === subId; });
    return sub ? sub.name : '';
  }

  function getPublicProducts() {
    return state.products.filter(function (p) {
      var cat = state.categories.find(function (c) { return c.id === p.categoryId; });
      return p.active && p.arrived && Number(p.stock) > 0 && (!cat || cat.active);
    });
  }

  function buildWhatsAppUrl(phone, text) {
    var digits = String(phone || state.settings.whatsapp).replace(/\D/g, '');
    if (digits.length === 10) digits = '91' + digits;
    return 'https://wa.me/' + digits + '?text=' + encodeURIComponent(text);
  }

  global.MLCStore = {
    getState: function () { return state; },
    saveState: saveState,
    resetDemoData: resetDemoData,
    nextId: nextId,
    roundMoney: roundMoney,
    safeNonNegMoney: safeNonNegMoney,
    cleanText: cleanText,
    cleanDigits: cleanDigits,
    isValidMobile: isValidMobile,
    localDateISO: localDateISO,
    formatINR: formatINR,
    formatINRCompact: formatINRCompact,
    amountInWords: amountInWords,
    renderPagination: renderPagination,
    todayISO: todayISO,
    escapeHtml: escapeHtml,
    getActiveAdmin: getActiveAdmin,
    loginAdmin: loginAdmin,
    logoutAdmin: logoutAdmin,
    adjustStock: adjustStock,
    getReturnedQty: getReturnedQty,
    voidInvoicePayments: voidInvoicePayments,
    getCategoryName: getCategoryName,
    getSubcategoryName: getSubcategoryName,
    getPublicProducts: getPublicProducts,
    buildWhatsAppUrl: buildWhatsAppUrl
  };
})(window);
