/* ============================================
   Ren Store — app.js
   ============================================ */
(function () {
  'use strict';

  /* ---------- أدوات مساعدة ---------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem('ren_' + key);
        return v === null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('ren_' + key, JSON.stringify(value)); } catch (e) { /* ignore */ }
    }
  };

  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ---------- العملات ---------- */
  const RATES = {
    USD: { rate: 1,     symbol: '$',    name: 'دولار أمريكي' },
    SAR: { rate: 3.75,  symbol: '﷼',    name: 'ريال سعودي' },
    AED: { rate: 3.67,  symbol: 'د.إ',   name: 'درهم إماراتي' },
    KWD: { rate: 0.307, symbol: 'د.ك',   name: 'دينار كويتي' },
    QAR: { rate: 3.64,  symbol: 'ر.ق',   name: 'ريال قطري' },
    BHD: { rate: 0.376, symbol: 'د.ب',   name: 'دينار بحريني' },
    OMR: { rate: 0.385, symbol: 'ر.ع',   name: 'ريال عماني' },
    EGP: { rate: 48.5,  symbol: 'ج.م',   name: 'جنيه مصري' },
    JOD: { rate: 0.709, symbol: 'د.أ',   name: 'دينار أردني' },
    TRY: { rate: 41.5,  symbol: '₺',     name: 'ليرة تركية' }
  };

  let currentCurrency = store.get('currency', 'USD');
  if (!RATES[currentCurrency]) currentCurrency = 'USD';

  function fmt(usd) {
    const c = RATES[currentCurrency];
    const val = usd * c.rate;
    const digits = (currentCurrency === 'USD' || currentCurrency === 'TRY' || currentCurrency === 'EGP') ? 2 : 3;
    const num = val.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
    return c.symbol + ' ' + num;
  }

  /* ---------- المنتجات الافتراضية ---------- */
  const DEFAULT_PRODUCTS = [
    { id: 'p1',  name: 'حساب روبلوكس مميز — نادر',   cat: 'accounts', price: 14.99, old: 29.99, emoji: '👑', stock: 8,  desc: 'حساب بعناصر نادرة ومستوى عالٍ، تسليم فوري مع ضمان كامل.' },
    { id: 'p2',  name: 'حساب روبلوكس — عادي',        cat: 'accounts', price: 5.99,  old: 11.99, emoji: '🎮', stock: 25, desc: 'حساب نظيف وآمن جاهز للعب مباشرة، مثالي للمبتدئين.' },
    { id: 'p3',  name: 'حساب بـ 10,000 Robux',        cat: 'accounts', price: 59.99, old: 99.99, emoji: '💎', stock: 5,  desc: 'حساب محمل بروبلوكس جاهز للاستخدام فورًا.' },
    { id: 'p4',  name: '400 Robux',                   cat: 'robux',    price: 4.99,  old: 7.99,  emoji: '🪙', stock: 60, desc: 'باقة ابتدائية مثالية — تُشحن لحسابك خلال دقائق.' },
    { id: 'p5',  name: '1,000 Robux',                 cat: 'robux',    price: 11.99, old: 17.99, emoji: '💰', stock: 50, desc: 'ألف روبلوكس يُشحن لحسابك خلال دقائق.' },
    { id: 'p6',  name: '2,750 Robux',                 cat: 'robux',    price: 29.99, old: 44.99, emoji: '💵', stock: 30, desc: 'باقة روبلوكس بأفضل سعر في السوق.' },
    { id: 'p7',  name: '10,000 Robux',                cat: 'robux',    price: 99.99, old: 149.99,emoji: '🏦', stock: 12, desc: 'الباقة الكبرى لعشاق الفخامة — وفرة روبلوكس بسعر مميز.' },
    { id: 'p8',  name: 'عنصر نادر — Limited',         cat: 'items',    price: 39.99, old: 69.99, emoji: '🎩', stock: 6,  desc: 'عنصر محدود الإصدار يُضاف لحسابك مباشرة.' },
    { id: 'p9',  name: 'حذاء ذهبي خاص',              cat: 'items',    price: 7.99,  old: 13.99, emoji: '👟', stock: 18, desc: 'حذاء ذهبي مميز يميز شخصيتك داخل اللعبة.' },
    { id: 'p10', name: 'عضوية VIP — شهر',            cat: 'vip',      price: 9.99,  old: 16.99, emoji: '🌟', stock: 40, desc: 'مزايا حصرية لشهر كامل: مزايا، ألوان، وخلفيات خاصة.' },
    { id: 'p11', name: 'عضوية Premium — 3 أشهر',     cat: 'vip',      price: 26.99, old: 44.99, emoji: '🏅', stock: 20, desc: 'اشتراك بريميوم لثلاثة أشهر مع رواتب روبلوكس شهرية.' },
    { id: 'p12', name: 'حساب احترافي — Season Pass',  cat: 'accounts', price: 21.99, old: 36.99, emoji: '🛡️', stock: 9,  desc: 'حساب بجميع الباسات الموسمية المفتوحة.' },
    { id: 'p13', name: 'باقة هدية — 400 Robux',       cat: 'robux',    price: 5.49,  old: 8.99,  emoji: '🎁', stock: 60, desc: 'باقة هدية مثالية لأصدقائك — تسليم فوري.' }
  ];

  let products = store.get('products', null);
  if (!Array.isArray(products) || products.length === 0) {
    products = DEFAULT_PRODUCTS.slice();
    store.set('products', products);
  }

  const CAT_NAMES = {
    accounts: 'حسابات روبلوكس',
    robux: 'روبلوكس R$',
    items: 'عناصر ومنتجات',
    vip: 'عضويات VIP'
  };

  /* ---------- عرض المنتجات ---------- */
  let activeCat = 'all';

  function renderProducts() {
    const grid = $('#productsGrid');
    const list = activeCat === 'all' ? products : products.filter(p => p.cat === activeCat);

    if (list.length === 0) {
      grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#6b678c;padding:40px 0;">لا توجد منتجات في هذا القسم حاليًا 🕐</p>';
      return;
    }

    grid.innerHTML = list.map((p, i) => {
      const badge = p.old && p.old > p.price
        ? `<span class="product-badge">وفّر ${Math.round((1 - p.price / p.old) * 100)}%</span>` : '';
      const stockCls = p.stock <= 0 ? ' out' : '';
      const stockTxt = p.stock <= 0 ? 'نفد المخزون' : `متوفر: ${p.stock}`;
      const oldPrice = p.old && p.old > p.price ? `<span class="product-old">${fmt(p.old)}</span>` : '';
      const disabled = p.stock <= 0 ? 'disabled style="opacity:.5;cursor:not-allowed;"' : '';

      return `
        <article class="product-card" style="animation-delay:${i * 0.06}s">
          <div class="product-media">
            ${badge}
            <span class="product-stock${stockCls}">${stockTxt}</span>
            <span>${p.emoji || '🎮'}</span>
          </div>
          <div class="product-body">
            <h3 class="product-name">${escapeHtml(p.name)}</h3>
            <p class="product-desc">${escapeHtml(p.desc || '')}</p>
            <div class="product-price-row">
              <span class="product-price">${fmt(p.price)}</span>
              ${oldPrice}
            </div>
            <button class="btn btn-primary product-add" data-add="${p.id}" ${disabled}>🛒 أضف للسلة</button>
          </div>
        </article>`;
    }).join('');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  $$('#filters .filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('#filters .filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCat = btn.dataset.cat;
      renderProducts();
    });
  });

  $('#productsGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    addToCart(btn.dataset.add);
  });

  /* ---------- السلة ---------- */
  let cart = store.get('cart', []);

  function saveCart() { store.set('cart', cart); }

  function addToCart(id) {
    const p = products.find(x => x.id === id);
    if (!p || p.stock <= 0) return;
    const item = cart.find(x => x.id === id);
    if (item) {
      if (item.qty >= p.stock) { toast('وصلت للحد الأقصى من المخزون ✅'); return; }
      item.qty += 1;
    } else {
      cart.push({ id: id, qty: 1 });
    }
    saveCart();
    renderCart();
    toast('أُضيف للسلة ✅ ' + p.name);
  }

  function changeQty(id, delta) {
    const item = cart.find(x => x.id === id);
    if (!item) return;
    const p = products.find(x => x.id === id);
    item.qty += delta;
    if (p && item.qty > p.stock) item.qty = p.stock;
    if (item.qty <= 0) cart = cart.filter(x => x.id !== id);
    saveCart();
    renderCart();
  }

  function removeFromCart(id) {
    cart = cart.filter(x => x.id !== id);
    saveCart();
    renderCart();
  }

  function cartTotal() {
    return cart.reduce((sum, item) => {
      const p = products.find(x => x.id === item.id);
      return sum + (p ? p.price * item.qty : 0);
    }, 0);
  }

  function renderCart() {
    const itemsEl = $('#cartItems');
    const emptyEl = $('#cartEmpty');
    const footerEl = $('#cartFooter');
    const count = cart.reduce((s, i) => s + i.qty, 0);

    $('#cartCount').textContent = count;

    if (cart.length === 0) {
      itemsEl.innerHTML = '';
      emptyEl.classList.add('show');
      footerEl.classList.add('hide');
      return;
    }

    emptyEl.classList.remove('show');
    footerEl.classList.remove('hide');

    itemsEl.innerHTML = cart.map(item => {
      const p = products.find(x => x.id === item.id);
      if (!p) return '';
      return `
        <div class="cart-item">
          <div class="cart-item-emoji">${p.emoji || '🎮'}</div>
          <div class="cart-item-info">
            <div class="cart-item-name">${escapeHtml(p.name)}</div>
            <div class="cart-item-price">${fmt(p.price * item.qty)}</div>
            <div class="qty-control" style="margin-top:6px;">
              <button class="qty-btn" data-qty="${p.id}" data-d="-1">−</button>
              <span class="qty-num">${item.qty}</span>
              <button class="qty-btn" data-qty="${p.id}" data-d="1">＋</button>
            </div>
          </div>
          <button class="cart-item-remove" data-del="${p.id}" title="حذف">🗑️</button>
        </div>`;
    }).join('');

    $('#cartTotal').textContent = fmt(cartTotal());
  }

  $('#cartItems').addEventListener('click', (e) => {
    const q = e.target.closest('[data-qty]');
    if (q) { changeQty(q.dataset.qty, Number(q.dataset.d)); return; }
    const d = e.target.closest('[data-del]');
    if (d) removeFromCart(d.dataset.del);
  });

  /* ---------- فتح/إغلاق النوافذ ---------- */
  const overlay = $('#overlay');
  const cartDrawer = $('#cartDrawer');

  function openCart() { cartDrawer.classList.add('open'); overlay.classList.add('show'); }
  function closeCart() { cartDrawer.classList.remove('open'); overlay.classList.remove('show'); }

  $('#cartOpenBtn').addEventListener('click', openCart);
  $('#cartCloseBtn').addEventListener('click', closeCart);
  overlay.addEventListener('click', closeCart);
  $('#cartShopBtn').addEventListener('click', () => {
    closeCart();
    document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
  });

  function openModal(id) { $('#' + id).classList.add('show'); }
  function closeModal(id) { $('#' + id).classList.remove('show'); }

  $$('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });

  $$('.modal').forEach(m => {
    m.addEventListener('click', (e) => { if (e.target === m) m.classList.remove('show'); });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      $$('.modal.show').forEach(m => m.classList.remove('show'));
      closeCart();
    }
  });

  /* ---------- الدفع ---------- */
  $('#checkoutBtn').addEventListener('click', () => {
    if (cart.length === 0) return;
    closeCart();
    renderCheckoutSummary();
    openModal('checkoutModal');
  });

  function renderCheckoutSummary() {
    const rows = cart.map(item => {
      const p = products.find(x => x.id === item.id);
      if (!p) return '';
      return `<div class="sum-row"><span>${escapeHtml(p.name)} × ${item.qty}</span><span>${fmt(p.price * item.qty)}</span></div>`;
    }).join('');
    $('#checkoutSummary').innerHTML =
      rows + `<div class="sum-row sum-total"><span>الإجمالي</span><span>${fmt(cartTotal())}</span></div>`;
  }

  $('#checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#coName').value.trim();
    const contact = $('#coContact').value.trim();
    const method = $('#coMethod').value;

    if (!name || !contact || !method) {
      toast('⚠️ الرجاء تعبئة جميع الحقول المطلوبة');
      return;
    }
    if (cart.length === 0) return;

    const orders = store.get('orders', []);
    const order = {
      id: 'RN-' + Date.now().toString(36).toUpperCase(),
      name: name,
      contact: contact,
      method: method,
      notes: $('#coNotes').value.trim(),
      currency: currentCurrency,
      total: cartTotal(),
      items: cart.map(item => {
        const p = products.find(x => x.id === item.id);
        return { name: p ? p.name : item.id, qty: item.qty, price: p ? p.price : 0 };
      }),
      status: 'new',
      date: new Date().toISOString()
    };
    orders.unshift(order);
    store.set('orders', orders);

    // خصم المخزون
    cart.forEach(item => {
      const p = products.find(x => x.id === item.id);
      if (p && p.stock >= item.qty) p.stock -= item.qty;
    });
    store.set('products', products);

    cart = [];
    saveCart();
    renderCart();
    renderProducts();

    $('#checkoutForm').reset();
    closeModal('checkoutModal');
    $('#successName').textContent = name;
    $('#successId').textContent = order.id;
    openModal('successModal');
    renderAdmin();
  });

  /* ---------- العملات ---------- */
  const currencySelect = $('#currencySelect');
  currencySelect.value = currentCurrency;
  currencySelect.addEventListener('change', () => {
    currentCurrency = currencySelect.value;
    store.set('currency', currentCurrency);
    renderProducts();
    renderCart();
    toast('تم تغيير العملة إلى ' + RATES[currentCurrency].name + ' ✅');
  });

  /* ---------- الزوار ---------- */
  function trackVisitor() {
    const visitors = store.get('visitors', []);
    const key = 'ren_visitor_id';
    let vid = null;
    try { vid = localStorage.getItem(key); } catch (e) { /* ignore */ }
    if (!vid) {
      vid = 'V-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
      try { localStorage.setItem(key, vid); } catch (e) { /* ignore */ }
    }

    const ua = navigator.userAgent;
    let device = 'غير معروف';
    if (/Mobile|Android|iPhone|iPad/i.test(ua)) device = 'جوال';
    else if (/Windows/i.test(ua)) device = 'كمبيوتر — Windows';
    else if (/Mac/i.test(ua)) device = 'كمبيوتر — Mac';
    else if (/Linux/i.test(ua)) device = 'كمبيوتر — Linux';

    let browser = '';
    if (/Edg\//.test(ua)) browser = 'Edge';
    else if (/Chrome\//.test(ua)) browser = 'Chrome';
    else if (/Firefox\//.test(ua)) browser = 'Firefox';
    else if (/Safari\//.test(ua)) browser = 'Safari';

    const now = new Date().toISOString();
    const idx = visitors.findIndex(v => v.id === vid);
    if (idx >= 0) {
      visitors[idx].visits += 1;
      visitors[idx].last = now;
      visitors[idx].device = device + (browser ? ' — ' + browser : '');
    } else {
      visitors.push({
        id: vid,
        name: 'زائر ' + vid.slice(-4),
        device: device + (browser ? ' — ' + browser : ''),
        visits: 1,
        first: now,
        last: now
      });
    }
    store.set('visitors', visitors);
  }

  /* ---------- لوحة الأدمن ---------- */
  const DEFAULT_USER = 'Ren12345';
  const DEFAULT_PASS = 'RenPas12';
  let auth = store.get('auth', { user: DEFAULT_USER, pass: DEFAULT_PASS });
  if (!auth.user || !auth.pass) auth = { user: DEFAULT_USER, pass: DEFAULT_PASS };
  let adminSession = store.get('session', false);

  function openAdminPanel() {
    $('#adminPanel').classList.add('show');
    $('#adminHello').textContent = auth.user;
    renderAdmin();
  }

  function closeAdminPanel() {
    $('#adminPanel').classList.remove('show');
    adminSession = false;
    store.set('session', false);
  }

  $('#adminOpenBtn').addEventListener('click', () => {
    if (adminSession) openAdminPanel();
    else openModal('adminModal');
  });
  $('#adminOpenBtn2').addEventListener('click', () => {
    if (adminSession) openAdminPanel();
    else openModal('adminModal');
  });

  $('#adminPanelClose').addEventListener('click', closeAdminPanel);
  $('#adminLogoutBtn').addEventListener('click', () => {
    closeAdminPanel();
    toast('تم تسجيل الخروج 👋');
  });

  $('#adminLoginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = $('#admUser').value.trim();
    const p = $('#admPass').value;
    const err = $('#admError');
    err.textContent = '';

    if (u === auth.user && p === auth.pass) {
      adminSession = true;
      store.set('session', true);
      $('#adminLoginForm').reset();
      closeModal('adminModal');
      openAdminPanel();
      toast('مرحبًا بك في لوحة الأدمن 👑');
    } else {
      err.textContent = '❌ اسم المستخدم أو كلمة المرور غير صحيحة';
      $('#admPass').value = '';
      $('#admPass').focus();
    }
  });

  // تبويبات اللوحة
  $$('#adminTabs .admin-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('#adminTabs .admin-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      $$('.tab-page').forEach(p => p.classList.remove('active'));
      const page = $('#tab-' + tab.dataset.tab);
      if (page) page.classList.add('active');
    });
  });

  function fmtDate(iso) {
    try {
      return new Date(iso).toLocaleString('ar-EG', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch (e) { return iso; }
  }

  function statusPill(status) {
    const map = {
      new:   ['status-new',   'جديد'],
      done:  ['status-done',  'مكتمل'],
      cancel:['status-cancel','ملغي']
    };
    const s = map[status] || map.new;
    return s[0] + '|' + s[1];
  }

  function renderAdmin() {
    const orders = store.get('orders', []);
    const visitors = store.get('visitors', []);

    // KPIs
    const revenue = orders.filter(o => o.status !== 'cancel')
      .reduce((s, o) => s + (Number(o.total) || 0), 0);
    $('#kpiRevenue').textContent = fmt(revenue);
    $('#kpiOrders').textContent = orders.length;
    $('#kpiVisitors').textContent = visitors.length;
    $('#kpiProducts').textContent = products.length;

    renderOrdersTable(orders, $('#recentOrdersTable').querySelector('tbody'), 5, false);
    renderOrdersTable(orders, $('#ordersTable').querySelector('tbody'), 0, true);
    renderVisitorsTable(visitors);
    renderProductsTable();
  }

  function renderOrdersTable(orders, tbody, limit, withActions) {
    const list = limit > 0 ? orders.slice(0, limit) : orders;

    if (list.length === 0) {
      tbody.innerHTML = '<tr class="empty-row"><td colspan="9">لا توجد طلبات بعد 🕐</td></tr>';
      if (!withActions) return;
      $('#ordersEmpty').classList.add('show');
      return;
    }
    if (withActions) $('#ordersEmpty').classList.remove('show');

    tbody.innerHTML = list.map((o, i) => {
      const [cls, label] = statusPill(o.status).split('|');
      const itemsTxt = (o.items || []).map(it => `${escapeHtml(it.name)} ×${it.qty}`).join('، ');
      const num = limit > 0 ? (i + 1) : (orders.indexOf(o) + 1);

      let cells = `
        <td>${num}</td>
        <td><b>${escapeHtml(o.name)}</b></td>`;
      if (withActions) cells += `<td>${escapeHtml(o.contact)}</td>`;
      cells += `
        <td>${itemsTxt}</td>
        <td><b>${fmt(Number(o.total) || 0)}</b></td>
        <td>${escapeHtml(o.method)}</td>
        <td><button class="status-pill ${cls}" data-status="${o.id}" title="اضغط لتغيير الحالة">${label}</button></td>
        <td>${fmtDate(o.date)}</td>`;
      if (withActions) {
        cells += `<td><div class="row-actions">
          <button class="icon-btn danger" data-delorder="${o.id}" title="حذف">🗑️</button>
        </div></td>`;
      }
      return `<tr>${cells}</tr>`;
    }).join('');
  }

  function renderVisitorsTable(visitors) {
    const tbody = $('#visitorsTable').querySelector('tbody');
    if (visitors.length === 0) {
      tbody.innerHTML = '<tr class="empty-row"><td colspan="5">لا يوجد زوار مسجّلين بعد 👀</td></tr>';
      $('#visitorsEmpty').classList.add('show');
      return;
    }
    $('#visitorsEmpty').classList.remove('show');
    const sorted = visitors.slice().sort((a, b) => new Date(b.last) - new Date(a.last));
    tbody.innerHTML = sorted.map((v, i) => `
      <tr>
        <td>${i + 1}</td>
        <td><b>${escapeHtml(v.name)}</b><br><small style="color:#6b678c;">${escapeHtml(v.id)}</small></td>
        <td>${escapeHtml(v.device)}</td>
        <td>${v.visits}</td>
        <td>${fmtDate(v.last)}</td>
      </tr>`).join('');
  }

  function renderProductsTable() {
    const tbody = $('#productsTable').querySelector('tbody');
    if (products.length === 0) {
      tbody.innerHTML = '<tr class="empty-row"><td colspan="6">لا توجد منتجات</td></tr>';
      return;
    }
    tbody.innerHTML = products.map((p, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${p.emoji || '🎮'} <b>${escapeHtml(p.name)}</b></td>
        <td>${CAT_NAMES[p.cat] || p.cat}</td>
        <td><b>${fmt(p.price)}</b></td>
        <td>${p.stock}</td>
        <td><div class="row-actions">
          <button class="icon-btn" data-edit="${p.id}" title="تعديل">✏️</button>
          <button class="icon-btn danger" data-delprod="${p.id}" title="حذف">🗑️</button>
        </div></td>
      </tr>`).join('');
  }

  // تغيير حالة الطلب / حذفه
  $('#ordersTable').addEventListener('click', (e) => {
    const s = e.target.closest('[data-status]');
    if (s) {
      const orders = store.get('orders', []);
      const o = orders.find(x => x.id === s.dataset.status);
      if (!o) return;
      o.status = o.status === 'new' ? 'done' : (o.status === 'done' ? 'cancel' : 'new');
      store.set('orders', orders);
      renderAdmin();
      toast('تم تحديث حالة الطلب ✅');
      return;
    }
    const d = e.target.closest('[data-delorder]');
    if (d) {
      if (!confirm('هل تريد حذف هذا الطلب نهائيًا؟')) return;
      const orders = store.get('orders', []).filter(x => x.id !== d.dataset.delorder);
      store.set('orders', orders);
      renderAdmin();
      toast('تم حذف الطلب 🗑️');
    }
  });

  $('#recentOrdersTable').addEventListener('click', (e) => {
    const s = e.target.closest('[data-status]');
    if (s) {
      const orders = store.get('orders', []);
      const o = orders.find(x => x.id === s.dataset.status);
      if (!o) return;
      o.status = o.status === 'new' ? 'done' : (o.status === 'done' ? 'cancel' : 'new');
      store.set('orders', orders);
      renderAdmin();
      toast('تم تحديث حالة الطلب ✅');
    }
  });

  $('#orderSearch').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    const orders = store.get('orders', []);
    const filtered = orders.filter(o =>
      o.name.toLowerCase().includes(q) ||
      o.id.toLowerCase().includes(q) ||
      o.contact.toLowerCase().includes(q)
    );
    renderOrdersTable(filtered, $('#ordersTable').querySelector('tbody'), 0, true);
  });

  $('#clearVisitorsBtn').addEventListener('click', () => {
    if (!confirm('هل تريد مسح سجل الزوار بالكامل؟')) return;
    store.set('visitors', []);
    renderAdmin();
    toast('تم مسح سجل الزوار 🗑️');
  });

  /* ---------- إدارة المنتجات ---------- */
  const productForm = $('#productForm');

  $('#addProductBtn').addEventListener('click', () => {
    productForm.hidden = !productForm.hidden;
    if (!productForm.hidden) {
      productForm.reset();
      $('#pfId').value = '';
      $('#pfName').focus();
    }
  });

  $('#pfCancel').addEventListener('click', () => {
    productForm.hidden = true;
    productForm.reset();
    $('#pfId').value = '';
  });

  productForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = $('#pfId').value;
    const name = $('#pfName').value.trim();
    const price = parseFloat($('#pfPrice').value);
    const old = parseFloat($('#pfOld').value);
    const stock = parseInt($('#pfStock').value, 10);

    if (!name || isNaN(price) || price < 0) {
      toast('⚠️ تأكد من الاسم والسعر');
      return;
    }

    const data = {
      name: name,
      cat: $('#pfCat').value,
      price: price,
      old: isNaN(old) ? null : old,
      emoji: $('#pfEmoji').value.trim() || '🎮',
      stock: isNaN(stock) ? 10 : stock,
      desc: $('#pfDesc').value.trim()
    };

    if (id) {
      const p = products.find(x => x.id === id);
      if (p) Object.assign(p, data);
      toast('تم تعديل المنتج ✏️');
    } else {
      data.id = 'p' + Date.now().toString(36);
      products.unshift(data);
      toast('تمت إضافة المنتج ✅');
    }

    store.set('products', products);
    productForm.hidden = true;
    productForm.reset();
    renderProducts();
    renderAdmin();
  });

  $('#productsTable').addEventListener('click', (e) => {
    const ed = e.target.closest('[data-edit]');
    if (ed) {
      const p = products.find(x => x.id === ed.dataset.edit);
      if (!p) return;
      productForm.hidden = false;
      $('#pfId').value = p.id;
      $('#pfName').value = p.name;
      $('#pfCat').value = p.cat;
      $('#pfPrice').value = p.price;
      $('#pfOld').value = p.old || '';
      $('#pfEmoji').value = p.emoji || '';
      $('#pfStock').value = p.stock;
      $('#pfDesc').value = p.desc || '';
      productForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const dl = e.target.closest('[data-delprod]');
    if (dl) {
      if (!confirm('هل تريد حذف هذا المنتج؟')) return;
      products = products.filter(x => x.id !== dl.dataset.delprod);
      cart = cart.filter(x => x.id !== dl.dataset.delprod);
      store.set('products', products);
      saveCart();
      renderProducts();
      renderCart();
      renderAdmin();
      toast('تم حذف المنتج 🗑️');
    }
  });

  /* ---------- الإعدادات ---------- */
  $('#settingsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = $('#setUser').value.trim();
    const p1 = $('#setPass').value;
    const p2 = $('#setPass2').value;
    const err = $('#setError');
    const ok = $('#setOk');
    err.textContent = '';
    ok.textContent = '';

    if (!u && !p1) { err.textContent = '⚠️ اكتب قيمة واحدة على الأقل للتغيير'; return; }
    if (p1 && p1 !== p2) { err.textContent = '❌ كلمتا المرور غير متطابقتين'; return; }
    if (p1 && p1.length < 4) { err.textContent = '⚠️ كلمة المرور يجب ألا تقل عن 4 أحرف'; return; }

    if (u) auth.user = u;
    if (p1) auth.pass = p1;
    store.set('auth', auth);

    $('#settingsForm').reset();
    ok.textContent = '✅ تم حفظ التغييرات بنجاح';
    toast('تم تحديث بيانات الدخول 🔐');
  });

  $('#exportDataBtn').addEventListener('click', () => {
    const data = {
      orders: store.get('orders', []),
      visitors: store.get('visitors', []),
      products: products,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ren-store-data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast('تم تصدير البيانات ⬇️');
  });

  $('#resetDataBtn').addEventListener('click', () => {
    if (!confirm('سيتم مسح جميع الطلبات. هل أنت متأكد؟')) return;
    store.set('orders', []);
    renderAdmin();
    toast('تمت إعادة ضبط الطلبات 🧹');
  });

  /* ---------- المشاركة ---------- */
  function shareInit() {
    const url = window.location.href.split('#')[0];
    const text = '👑 Ren Store — متجر رن لبيع حسابات روبلوكس والروبلوكس بأرخص الأسعار! تسوّق الآن: ';
    $('#shareWhats').href = 'https://wa.me/?text=' + encodeURIComponent(text + url);
    $('#shareTele').href = 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text);
    $('#shareCopy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(url);
        toast('تم نسخ رابط المتجر 🔗');
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        toast('تم نسخ رابط المتجر 🔗');
      }
    });
  }

  /* ---------- عناصر تفاعلية ---------- */
  $('#burgerBtn').addEventListener('click', () => {
    $('#mainNav').classList.toggle('show');
  });

  $$('#mainNav .nav-link').forEach(link => {
    link.addEventListener('click', () => {
      $('#mainNav').classList.remove('show');
      $$('#mainNav .nav-link').forEach(l => l.classList.remove('active'));
      if (link.tagName === 'A') link.classList.add('active');
    });
  });

  // جزيئات البانر
  function spawnParticles() {
    const box = $('#heroParticles');
    if (!box) return;
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      p.style.left = Math.random() * 100 + '%';
      const size = 5 + Math.random() * 8;
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.animationDuration = (9 + Math.random() * 12) + 's';
      p.style.animationDelay = (-Math.random() * 15) + 's';
      p.style.background = Math.random() > .5 ? '#8b5cf6' : '#c4b5fd';
      box.appendChild(p);
    }
  }

  // عدّادات الإحصائيات
  function animateCounters() {
    $$('.stat-num').forEach(el => {
      const target = Number(el.dataset.count) || 0;
      let current = 0;
      const step = Math.max(1, Math.ceil(target / 80));
      const timer = setInterval(() => {
        current += step;
        if (current >= target) { current = target; clearInterval(timer); }
        el.textContent = current.toLocaleString('en-US');
      }, 28);
    });
  }

  // تحديث السنة
  $('#year').textContent = new Date().getFullYear();

  /* ---------- التشغيل ---------- */
  trackVisitor();
  renderProducts();
  renderCart();
  renderAdmin();
  shareInit();
  spawnParticles();
  animateCounters();

  // استعادة الجلسة
  if (adminSession) {
    // لا نفتح اللوحة تلقائيًا — فقط نُبقي الزر جاهزًا للفتح السريع
    $('#adminOpenBtn').textContent = '⚙️ الأدمن (متصل)';
  }
})();
