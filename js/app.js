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
    USD: { rate: 1,     symbol: '$',    name: 'دولار أمريكي',   nameEn: 'US Dollar' },
    SAR: { rate: 3.75,  symbol: '﷼',    name: 'ريال سعودي',    nameEn: 'Saudi Riyal' },
    AED: { rate: 3.67,  symbol: 'د.إ',   name: 'درهم إماراتي',  nameEn: 'UAE Dirham' },
    KWD: { rate: 0.307, symbol: 'د.ك',   name: 'دينار كويتي',   nameEn: 'Kuwaiti Dinar' },
    QAR: { rate: 3.64,  symbol: 'ر.ق',   name: 'ريال قطري',     nameEn: 'Qatari Riyal' },
    BHD: { rate: 0.376, symbol: 'د.ب',   name: 'دينار بحريني',  nameEn: 'Bahraini Dinar' },
    OMR: { rate: 0.385, symbol: 'ر.ع',   name: 'ريال عماني',    nameEn: 'Omani Rial' },
    EGP: { rate: 48.5,  symbol: 'ج.م',   name: 'جنيه مصري',     nameEn: 'Egyptian Pound' },
    JOD: { rate: 0.709, symbol: 'د.أ',   name: 'دينار أردني',   nameEn: 'Jordanian Dinar' },
    TRY: { rate: 41.5,  symbol: '₺',     name: 'ليرة تركية',    nameEn: 'Turkish Lira' },
    EUR: { rate: 0.92,  symbol: '€',     name: 'يورو',          nameEn: 'Euro' },
    GBP: { rate: 0.79,  symbol: '£',     name: 'جنيه إسترليني', nameEn: 'British Pound' },
    JPY: { rate: 155,   symbol: '¥',     name: 'ين ياباني',     nameEn: 'Japanese Yen', dec: 0 },
    CAD: { rate: 1.38,  symbol: 'C$',    name: 'دولار كندي',    nameEn: 'Canadian Dollar' },
    AUD: { rate: 1.52,  symbol: 'A$',    name: 'دولار أسترالي', nameEn: 'Australian Dollar' },
    INR: { rate: 84,    symbol: '₹',     name: 'روبية هندية',   nameEn: 'Indian Rupee', dec: 0 },
    PKR: { rate: 278,   symbol: '₨',     name: 'روبية باكستانية', nameEn: 'Pakistani Rupee', dec: 0 },
    IDR: { rate: 16500, symbol: 'Rp',    name: 'روبية إندونيسية', nameEn: 'Indonesian Rupiah', dec: 0 },
    MYR: { rate: 4.45,  symbol: 'RM',    name: 'رينغيت ماليزي', nameEn: 'Malaysian Ringgit' },
    NGN: { rate: 1650,  symbol: '₦',     name: 'نايرا نيجيرية', nameEn: 'Nigerian Naira', dec: 0 },
    ZAR: { rate: 18.2,  symbol: 'R',     name: 'راند جنوب أفريقي', nameEn: 'South African Rand' },
    KRW: { rate: 1380,  symbol: '₩',     name: 'وون كوري',      nameEn: 'Korean Won', dec: 0 }
  };

  let currentCurrency = store.get('currency', 'USD');
  if (!RATES[currentCurrency]) currentCurrency = 'USD';

  let lang = store.get('lang', 'ar');
  if (lang !== 'en') lang = 'ar';

  function fmt(usd) {
    const c = RATES[currentCurrency];
    const val = usd * c.rate;
    let digits = c.dec;
    if (digits === undefined) {
      digits = (currentCurrency === 'USD' || currentCurrency === 'TRY' || currentCurrency === 'EGP' ||
                currentCurrency === 'CAD' || currentCurrency === 'AUD' || currentCurrency === 'ZAR' ||
                currentCurrency === 'MYR' || currentCurrency === 'EUR' || currentCurrency === 'GBP') ? 2 : 3;
    }
    const num = val.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
    return c.symbol + ' ' + num;
  }

  /* ---------- الترجمة (عربي / إنجليزي) ---------- */
  const I18N = {
    ar: {
      'strip.1': '🔥 عروض حصرية — أرخص أسعار روبلوكس في السوق 🔥',
      'strip.2': '⚡ تسليم فوري خلال دقائق ⚡',
      'strip.3': '🛡️ دفع آمن 100% 🛡️',
      'strip.4': '👑 Ren Store — متجرك الموثوق 👑',
      'nav.home': 'الرئيسية', 'nav.products': 'المنتجات', 'nav.why': 'لماذا نحن؟',
      'nav.pay': 'طرق الدفع', 'nav.contact': 'تواصل معنا', 'nav.admin': '⚙️ لوحة الأدمن',
      'hero.tag': '✨ المتجر الأول والأفخم في عالم روبلوكس ✨',
      'hero.sub': 'حيث تبدأ المغامرة',
      'hero.desc': 'اكتشف عالمًا فاخرًا من <strong>حسابات روبلوكس</strong> و<strong>الروبلوكس</strong> و<strong>العناصر النادرة</strong> — بأسعار لا تُنافس، وتسليم فوري، وضمان كامل على كل عملية شراء. نُقدّم لك تجربة تسوق راقية من البداية حتى لحظة استلام طلبك. 👑',
      'hero.cta1': '🛍️ تسوّق الآن', 'hero.cta2': '💬 تواصل معنا',
      'stat.1': 'طلب مُسلّم', 'stat.2': 'زيارات المتجر', 'stat.3': 'زائر فريد',
      'card.title': 'Roblox Plus', 'card.price': 'من <b>$3.55</b> فقط', 'card.badge': 'الأكثر مبيعًا 🔥',
      'chip.1': '🎮 حسابات مميزة', 'chip.2': '💎 عناصر نادرة', 'chip.3': '⚡ تسليم فوري',
      'feat.1': 'تسليم فوري', 'feat.2': 'ضمان كامل', 'feat.3': 'دعم 24/7', 'feat.4': 'أرخص الأسعار', 'feat.5': 'دفع آمن',
      'sec.prod.title': '🛍️ منتجاتنا', 'sec.prod.title2': 'الفخمة',
      'sec.prod.desc': 'تشكيلة مختارة بعناية من أفضل ما قدّمه عالم روبلوكس — بجودة لا تُضاهى',
      'filt.all': 'الكل', 'filt.accounts': 'حسابات روبلوكس', 'filt.robux': 'روبلوكس R$',
      'filt.items': 'عناصر ومنتجات', 'filt.vip': 'عضويات VIP',
      'sec.why.title': '👑 لماذا', 'sec.why.title2': '؟',
      'sec.why.desc': 'لأننا نؤمن أن العميل يستحق الأفضل — وهذا وعدنا الذي نوفي به كل يوم',
      'why.1.t': 'تسليم فوري', 'why.1.d': 'يصلك طلبك خلال دقائق من إتمام الدفع مباشرة، بدون انتظار.',
      'why.2.t': 'ضمان واستبدال', 'why.2.d': 'إذا واجهت أي مشكلة في المنتج، نستبدله أو نعيد لك المبلغ كاملًا.',
      'why.3.t': 'جودة مضمونة', 'why.3.d': 'كل منتجاتنا مُختبرة ومضمونة 100% — جودة تليق باسمك.',
      'why.4.t': 'دعم دائم', 'why.4.d': 'فريقنا جاهز لخدمتك على مدار الساعة عبر واتساب وتيليجرام.',
      'why.5.t': 'معاملات آمنة', 'why.5.d': 'جميع طرق الدفعنا مشفرة وآمنة — بياناتك عندنا في أمان تام.',
      'why.6.t': 'أسعار منافسة', 'why.6.d': 'نضمن لك أرخص الأسعار في السوق، وإلا فنحن نُعادل لك الفرق.',
      'sec.pay.title': '💳 طرق', 'sec.pay.title2': 'الدفع',
      'sec.pay.desc': 'ادفع بالطريقة التي تناسبك — كلها آمنة ومشفرة بالكامل',
      'pay.bank': 'تحويل بنكي',
      'pay.note': '🔒 جميع المعاملات محمية بتشفير SSL 256-bit — بياناتك لا تُخزَّن أبدًا على خوادمنا.',
      'sec.rev.title': '⭐ آراء', 'sec.rev.title2': 'عملائنا',
      'sec.rev.desc': 'آلاف العملاء وثقوا بنا — وهذا ما قالوه عنا',
      'rev.1.t': '"أسرع متجر تعاملت معه! وصلني الحساب خلال دقيقتين والسعر ممتاز جدًا."',
      'rev.1.a': '— عبدالله، السعودية',
      'rev.2.t': '"خدمة العملاء راقية جدًا وردوا علي بسرعة. أنصح فيه بكل ثقة 👌"',
      'rev.2.a': '— سارة، الإمارات',
      'rev.3.t': '"أفضل أسعار لقيتها، والمنتج مطابق تمامًا للوصف. تجربة رائعة."',
      'rev.3.a': '— محمد، الكويت',
      'sec.contact.title': '📩 تواصل', 'sec.contact.title2': 'معنا',
      'sec.contact.desc': 'فريقنا جاهز للرد على استفساراتك في أي وقت',
      'contact.wa': 'واتساب', 'contact.wa.s': 'رد فوري',
      'contact.tg': 'تيليجرام', 'contact.tg.s': 'دعم فني',
      'contact.mail': 'البريد الإلكتروني',
      'foot.about': 'متجرك الأول لبيع حسابات روبلوكس والروبلوكس والعناصر بأسعار منافسة وجودة لا تُضاهى. 👑',
      'foot.quick': 'روابط سريعة', 'foot.cats': 'الأقسام',
      'foot.share': 'مشاركة المتجر', 'foot.sharetext': 'انشر المتجر لصديقك 👇',
      'foot.copy': '🔗 نسخ الرابط',
      'foot.rights': 'Ren Store — جميع الحقوق محفوظة 💜',
      'foot.admin': '⚙️ دخول الأدمن',
      'cart.title': '🛒 سلة التسوق', 'cart.empty': 'سلتك فارغة حاليًا',
      'cart.total': 'المجموع', 'cart.checkout': 'إتمام الشراء ✨',
      'co.title': '🧾 إتمام الشراء',
      'co.name': 'الاسم الكامل', 'co.name.ph': 'اكتب اسمك هنا',
      'co.contact': 'وسيلة التواصل (واتساب / تيليجرام)', 'co.contact.ph': 'رقم الواتساب أو معرف التيليجرام',
      'co.method': 'طريقة الدفع', 'co.method.ph': '— اختر طريقة الدفع —',
      'co.notes': 'ملاحظات (اختياري)', 'co.notes.ph': 'أي تفاصيل إضافية...',
      'co.submit': '✅ تأكيد الطلب',
      'ok.title': 'تم استلام طلبك بنجاح!',
      'ok.text': 'شكرًا لك <b>{name}</b> — رقم طلبك <b>{id}</b>.<br>سنتواصل معك قريبًا عبر وسيلتك المُدخلة لتسليم الطلب.',
      'ok.btn': 'حسنًا',
      'adm.title': 'دخول إدارة المتجر', 'adm.sub': 'لوحة تحكم Ren Store — للمسؤول فقط',
      'adm.user': 'اسم المستخدم', 'adm.user.ph': 'اسم المستخدم',
      'adm.pass': 'كلمة المرور', 'adm.pass.ph': 'كلمة المرور',
      'adm.submit': 'دخول اللوحة ⚙️', 'adm.logout': 'خروج',
      'adm.err': '❌ اسم المستخدم أو كلمة المرور غير صحيحة',
      'btn.add': '🛒 أضف للسلة', 'btn.out': 'نفد المخزون', 'btn.in': 'متوفر',
      'save': '💾 حفظ المنتج', 'cancel': 'إلغاء',
      't.added': 'أُضيف للسلة ✅', 't.max': 'وصلت للحد الأقصى من المخزون ✅',
      't.currency': 'تم تغيير العملة إلى {cur} ✅', 't.copied': 'تم نسخ رابط المتجر 🔗',
      't.login': 'مرحبًا بك في لوحة الأدمن 👑', 't.logout': 'تم تسجيل الخروج 👋',
      't.order': 'تم استلام طلبك بنجاح ✅',
      'form.req': '⚠️ الرجاء تعبئة جميع الحقول المطلوبة',
      'empty.cat': 'لا توجد منتجات في هذا القسم حاليًا 🕐'
    },
    en: {
      'strip.1': '🔥 Exclusive deals — Lowest Roblox prices in the market 🔥',
      'strip.2': '⚡ Instant delivery within minutes ⚡',
      'strip.3': '🛡️ 100% Secure payment 🛡️',
      'strip.4': '👑 Ren Store — Your trusted store 👑',
      'nav.home': 'Home', 'nav.products': 'Products', 'nav.why': 'Why Us?',
      'nav.pay': 'Payment Methods', 'nav.contact': 'Contact Us', 'nav.admin': '⚙️ Admin Panel',
      'hero.tag': '✨ The first & finest store in the Roblox world ✨',
      'hero.sub': 'Where the adventure begins',
      'hero.desc': 'Discover a luxurious world of <strong>Roblox accounts</strong>, <strong>Robux</strong> and <strong>rare items</strong> — unbeatable prices, instant delivery, and full warranty on every purchase. We offer you a premium shopping experience from start to finish. 👑',
      'hero.cta1': '🛍️ Shop Now', 'hero.cta2': '💬 Contact Us',
      'stat.1': 'Orders Delivered', 'stat.2': 'Store Visits', 'stat.3': 'Unique Visitors',
      'card.title': 'Roblox Plus', 'card.price': 'From <b>$3.55</b> only', 'card.badge': 'Best Seller 🔥',
      'chip.1': '🎮 Premium Accounts', 'chip.2': '💎 Rare Items', 'chip.3': '⚡ Instant Delivery',
      'feat.1': 'Instant Delivery', 'feat.2': 'Full Warranty', 'feat.3': '24/7 Support', 'feat.4': 'Lowest Prices', 'feat.5': 'Secure Payment',
      'sec.prod.title': '🛍️ Our', 'sec.prod.title2': 'Products',
      'sec.prod.desc': 'A carefully curated selection of the best Roblox has to offer — unmatched quality',
      'filt.all': 'All', 'filt.accounts': 'Roblox Accounts', 'filt.robux': 'Robux R$',
      'filt.items': 'Items & Products', 'filt.vip': 'VIP Memberships',
      'sec.why.title': '👑 Why', 'sec.why.title2': '?',
      'sec.why.desc': 'Because we believe customers deserve the best — and that is our promise, every day',
      'why.1.t': 'Instant Delivery', 'why.1.d': 'Your order arrives within minutes of payment, no waiting.',
      'why.2.t': 'Warranty & Exchange', 'why.2.d': 'If you face any issue with a product, we replace it or refund you fully.',
      'why.3.t': 'Guaranteed Quality', 'why.3.d': 'All our products are tested and 100% guaranteed — quality that fits your name.',
      'why.4.t': 'Always-On Support', 'why.4.d': 'Our team is ready to serve you 24/7 via WhatsApp and Telegram.',
      'why.5.t': 'Safe Transactions', 'why.5.d': 'All our payment methods are encrypted and secure — your data is fully protected.',
      'why.6.t': 'Competitive Prices', 'why.6.d': 'We guarantee the lowest prices in the market, or we match the difference.',
      'sec.pay.title': '💳 Payment', 'sec.pay.title2': 'Methods',
      'sec.pay.desc': 'Pay the way that suits you — all fully secure and encrypted',
      'pay.bank': 'Bank Transfer',
      'pay.note': '🔒 All transactions are protected with 256-bit SSL encryption — your data is never stored on our servers.',
      'sec.rev.title': '⭐ Customer', 'sec.rev.title2': 'Reviews',
      'sec.rev.desc': 'Thousands of customers trusted us — here is what they say',
      'rev.1.t': '"Fastest store I\'ve dealt with! Got my account in 2 minutes and the price is great."',
      'rev.1.a': '— Abdullah, Saudi Arabia',
      'rev.2.t': '"Customer service is very classy and they replied quickly. Highly recommended 👌"',
      'rev.2.a': '— Sara, UAE',
      'rev.3.t': '"Best prices I found, and the product matched the description exactly. Great experience."',
      'rev.3.a': '— Mohammed, Kuwait',
      'sec.contact.title': '📩 Contact', 'sec.contact.title2': 'Us',
      'sec.contact.desc': 'Our team is ready to answer your questions anytime',
      'contact.wa': 'WhatsApp', 'contact.wa.s': 'Instant reply',
      'contact.tg': 'Telegram', 'contact.tg.s': 'Tech support',
      'contact.mail': 'Email',
      'foot.about': 'Your first store for Roblox accounts, Robux and items at competitive prices and unmatched quality. 👑',
      'foot.quick': 'Quick Links', 'foot.cats': 'Categories',
      'foot.share': 'Share The Store', 'foot.sharetext': 'Share the store with your friend 👇',
      'foot.copy': '🔗 Copy Link',
      'foot.rights': 'Ren Store — All rights reserved 💜',
      'foot.admin': '⚙️ Admin Login',
      'cart.title': '🛒 Shopping Cart', 'cart.empty': 'Your cart is empty',
      'cart.total': 'Total', 'cart.checkout': 'Checkout ✨',
      'co.title': '🧾 Checkout',
      'co.name': 'Full Name', 'co.name.ph': 'Enter your name',
      'co.contact': 'Contact (WhatsApp / Telegram)', 'co.contact.ph': 'WhatsApp number or Telegram username',
      'co.method': 'Payment Method', 'co.method.ph': '— Choose payment method —',
      'co.notes': 'Notes (optional)', 'co.notes.ph': 'Any extra details...',
      'co.submit': '✅ Confirm Order',
      'ok.title': 'Your order was received!',
      'ok.text': 'Thank you <b>{name}</b> — your order ID is <b>{id}</b>.<br>We will contact you soon via your provided contact to deliver the order.',
      'ok.btn': 'OK',
      'adm.title': 'Store Admin Login', 'adm.sub': 'Ren Store control panel — authorized only',
      'adm.user': 'Username', 'adm.user.ph': 'Username',
      'adm.pass': 'Password', 'adm.pass.ph': 'Password',
      'adm.submit': 'Enter Panel ⚙️', 'adm.logout': 'Logout',
      'adm.err': '❌ Incorrect username or password',
      'btn.add': '🛒 Add to Cart', 'btn.out': 'Out of Stock', 'btn.in': 'In Stock',
      'save': '💾 Save Product', 'cancel': 'Cancel',
      't.added': 'Added to cart ✅', 't.max': 'Reached maximum stock ✅',
      't.currency': 'Currency changed to {cur} ✅', 't.copied': 'Store link copied 🔗',
      't.login': 'Welcome to the admin panel 👑', 't.logout': 'Logged out 👋',
      't.order': 'Your order was received successfully ✅',
      'form.req': '⚠️ Please fill in all required fields',
      'empty.cat': 'No products in this section yet 🕐'
    }
  };

  function t(key, vars) {
    let s = (I18N[lang] && I18N[lang][key]) || (I18N.ar[key]) || key;
    if (vars) Object.keys(vars).forEach(k => { s = s.replace('{' + k + '}', vars[k]); });
    return s;
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      el.innerHTML = t(el.dataset.i18nHtml);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      el.placeholder = t(el.dataset.i18nPh);
    });
    const lbl = document.getElementById('langLabel');
    if (lbl) lbl.textContent = lang === 'ar' ? 'EN' : 'عربي';
    store.set('lang', lang);
  }

  /* ---------- المنتجات الافتراضية ---------- */
  const DEFAULT_PRODUCTS = [
    { id: 'p1',  name: 'حساب روبلوكس مميز — نادر', nameEn: 'Premium Roblox Account — Rare', cat: 'accounts', price: 14.99, old: 29.99, emoji: '👑', stock: 8,  desc: 'حساب بعناصر نادرة ومستوى عالٍ، تسليم فوري مع ضمان كامل.', descEn: 'Account with rare items and high level, instant delivery with full warranty.' },
    { id: 'p2',  name: 'حساب روبلوكس — عادي', nameEn: 'Roblox Account — Standard', cat: 'accounts', price: 5.99,  old: 11.99, emoji: '🎮', stock: 25, desc: 'حساب نظيف وآمن جاهز للعب مباشرة، مثالي للمبتدئين.', descEn: 'Clean and safe account ready to play, perfect for beginners.' },
    { id: 'p3',  name: 'حساب بـ 10,000 Robux', nameEn: 'Account with 10,000 Robux', cat: 'accounts', price: 59.99, old: 99.99, emoji: '💎', stock: 5,  desc: 'حساب محمل بروبلوكس جاهز للاستخدام فورًا.', descEn: 'Account loaded with Robux, ready for immediate use.' },
    { id: 'p4',  name: '400 Robux', nameEn: '400 Robux', cat: 'robux',    price: 4.99,  old: 7.99,  emoji: '🪙', stock: 60, desc: 'باقة ابتدائية مثالية — تُشحن لحسابك خلال دقائق.', descEn: 'Perfect starter pack — delivered to your account in minutes.' },
    { id: 'p5',  name: '1,000 Robux', nameEn: '1,000 Robux', cat: 'robux',    price: 11.99, old: 17.99, emoji: '💰', stock: 50, desc: 'ألف روبلوكس يُشحن لحسابك خلال دقائق.', descEn: 'One thousand Robux delivered to your account in minutes.' },
    { id: 'p6',  name: '2,750 Robux', nameEn: '2,750 Robux', cat: 'robux',    price: 29.99, old: 44.99, emoji: '💵', stock: 30, desc: 'باقة روبلوكس بأفضل سعر في السوق.', descEn: 'Robux pack at the best price in the market.' },
    { id: 'p7',  name: '10,000 Robux', nameEn: '10,000 Robux', cat: 'robux',    price: 99.99, old: 149.99,emoji: '🏦', stock: 12, desc: 'الباقة الكبرى لعشاق الفخامة — وفرة روبلوكس بسعر مميز.', descEn: 'The big pack for luxury lovers — tons of Robux at a special price.' },
    { id: 'p8',  name: 'عنصر نادر — Limited', nameEn: 'Rare Item — Limited', cat: 'items',    price: 39.99, old: 69.99, emoji: '🎩', stock: 6,  desc: 'عنصر محدود الإصدار يُضاف لحسابك مباشرة.', descEn: 'Limited edition item added to your account directly.' },
    { id: 'p9',  name: 'حذاء ذهبي خاص', nameEn: 'Special Golden Shoes', cat: 'items',    price: 7.99,  old: 13.99, emoji: '👟', stock: 18, desc: 'حذاء ذهبي مميز يميز شخصيتك داخل اللعبة.', descEn: 'Special golden shoes that make your character stand out.' },
    { id: 'p10', name: 'عضوية VIP — شهر', nameEn: 'VIP Membership — 1 Month', cat: 'vip',      price: 9.99,  old: 16.99, emoji: '🌟', stock: 40, desc: 'مزايا حصرية لشهر كامل: مزايا، ألوان، وخلفيات خاصة.', descEn: 'Exclusive perks for a full month: badges, colors and special backgrounds.' },
    { id: 'p11', name: 'عضوية Plus — 3 أشهر', nameEn: 'Plus Membership — 3 Months', cat: 'vip',      price: 26.99, old: 44.99, emoji: '🏅', stock: 20, desc: 'اشتراك Plus لثلاثة أشهر مع رواتب روبلوكس شهرية.', descEn: 'Plus subscription for three months with monthly Robux stipends.' },
    { id: 'p12', name: 'حساب احترافي — Season Pass', nameEn: 'Pro Account — Season Pass', cat: 'accounts', price: 21.99, old: 36.99, emoji: '🛡️', stock: 9,  desc: 'حساب بجميع الباسات الموسمية المفتوحة.', descEn: 'Account with all season passes unlocked.' },
    { id: 'p13', name: 'باقة هدية — 400 Robux', nameEn: 'Gift Pack — 400 Robux', cat: 'robux',    price: 5.49,  old: 8.99,  emoji: '🎁', stock: 60, desc: 'باقة هدية مثالية لأصدقائك — تسليم فوري.', descEn: 'Perfect gift pack for your friends — instant delivery.' }
  ];

  let products = store.get('products', null);
  if (!Array.isArray(products) || products.length === 0) {
    products = DEFAULT_PRODUCTS.slice();
    store.set('products', products);
  }
  // إثراء المنتجات المخزنة سابقًا بحقول الترجمة الناقصة (nameEn / descEn)
  products = products.map(p => {
    const d = DEFAULT_PRODUCTS.find(x => x.id === p.id);
    if (!d) return p;
    return Object.assign({}, d, p, {
      nameEn: p.nameEn || d.nameEn,
      descEn: p.descEn || d.descEn
    });
  });
  store.set('products', products);

  const CAT_NAMES = {
    accounts: { ar: 'حسابات روبلوكس', en: 'Roblox Accounts' },
    robux: { ar: 'روبلوكس R$', en: 'Robux R$' },
    items: { ar: 'عناصر ومنتجات', en: 'Items & Products' },
    vip: { ar: 'عضويات VIP', en: 'VIP Memberships' }
  };

  function pName(p) { return (lang === 'en' && p.nameEn) ? p.nameEn : p.name; }
  function pDesc(p) { return (lang === 'en' && p.descEn) ? p.descEn : (p.desc || ''); }
  function catName(c) { return CAT_NAMES[c] ? CAT_NAMES[c][lang] : c; }

  /* ---------- عرض المنتجات ---------- */
  let activeCat = 'all';

  function renderProducts() {
    const grid = $('#productsGrid');
    const list = activeCat === 'all' ? products : products.filter(p => p.cat === activeCat);

    if (list.length === 0) {
      grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#6b678c;padding:40px 0;">' + t('empty.cat') + '</p>';
      return;
    }

    grid.innerHTML = list.map((p, i) => {
      const badge = p.old && p.old > p.price
        ? `<span class="product-badge">-${Math.round((1 - p.price / p.old) * 100)}%</span>` : '';
      const stockCls = p.stock <= 0 ? ' out' : '';
      const stockTxt = p.stock <= 0 ? t('btn.out') : t('btn.in') + ': ' + p.stock;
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
            <h3 class="product-name">${escapeHtml(pName(p))}</h3>
            <p class="product-desc">${escapeHtml(pDesc(p))}</p>
            <div class="product-price-row">
              <span class="product-price">${fmt(p.price)}</span>
              ${oldPrice}
            </div>
            <button class="btn btn-primary product-add" data-add="${p.id}" ${disabled}>${t('btn.add')}</button>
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
      if (item.qty >= p.stock) { toast(t('t.max')); return; }
      item.qty += 1;
    } else {
      cart.push({ id: id, qty: 1 });
    }
    saveCart();
    renderCart();
    toast(t('t.added') + ' — ' + pName(p));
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
            <div class="cart-item-name">${escapeHtml(pName(p))}</div>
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
      return `<div class="sum-row"><span>${escapeHtml(pName(p))} × ${item.qty}</span><span>${fmt(p.price * item.qty)}</span></div>`;
    }).join('');
    $('#checkoutSummary').innerHTML =
      rows + `<div class="sum-row sum-total"><span>${t('cart.total')}</span><span>${fmt(cartTotal())}</span></div>`;
  }

  $('#checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#coName').value.trim();
    const contact = $('#coContact').value.trim();
    const method = $('#coMethod').value;

    if (!name || !contact || !method) {
      toast(t('form.req'));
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
    $('#successText').innerHTML = t('ok.text', { name: name, id: order.id });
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
    toast(t('t.currency', { cur: lang === 'en' ? RATES[currentCurrency].nameEn : RATES[currentCurrency].name }));
  });

  /* ---------- تغيير اللغة ---------- */
  $('#langBtn').addEventListener('click', () => {
    lang = lang === 'ar' ? 'en' : 'ar';
    applyLang();
    renderProducts();
    renderCart();
    renderCheckoutSummary();
    renderAdmin();
    toast(lang === 'en' ? 'Language changed to English 🌐' : 'تم تغيير اللغة إلى العربية 🌐');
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
    toast(t('t.logout'));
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
      toast(t('t.login'));
    } else {
      err.textContent = t('adm.err');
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

    // KPIs — أرقام حقيقية (عالمية من العدّاد + محلي)
    const revenue = orders.filter(o => o.status !== 'cancel')
      .reduce((s, o) => s + (Number(o.total) || 0), 0);
    $('#kpiRevenue').textContent = fmt(revenue);
    $('#kpiOrders').textContent = orders.length;
    $('#kpiVisitors').textContent = Number(globalStats.unique || 0).toLocaleString('en-US');
    $('#kpiVisits').textContent = Number(globalStats.visits || 0).toLocaleString('en-US');
    $('#kpiProducts').textContent = products.length;

    renderOrdersTable(orders, $('#recentOrdersTable').querySelector('tbody'), 5, false);
    renderOrdersTable(orders, $('#ordersTable').querySelector('tbody'), 0, true);
    renderVisitorsTable(buildVisitorList());
    renderProductsTable();
    renderStats();
  }

  // دمج الزوار العالميين (من العدّاد) مع السجل المحلي
  function buildVisitorList() {
    const map = new Map();
    (globalStats.recent || []).forEach(r => {
      if (!r || !r.id) return;
      const e = map.get(r.id) || { id: r.id, name: 'زائر ' + String(r.id).slice(-4), device: '', visits: 0, last: 0, src: '' };
      e.visits += 1;
      if (Number(r.t) > e.last) {
        e.last = Number(r.t);
        e.device = r.dev || '';
        e.src = r.src || '';
      }
      map.set(r.id, e);
    });
    store.get('visitors', []).forEach(v => {
      const e = map.get(v.id) || { id: v.id, name: v.name, device: '', visits: 0, last: 0, src: '' };
      e.name = v.name || e.name;
      e.visits = Math.max(e.visits, Number(v.visits) || 0);
      const lt = new Date(v.last).getTime();
      if (lt > e.last) { e.last = lt; e.device = v.device || e.device; }
      map.set(v.id, e);
    });
    return Array.from(map.values())
      .sort((a, b) => b.last - a.last)
      .map(v => ({ ...v, lastIso: v.last ? new Date(v.last).toISOString() : null }));
  }

  // تحديث سريع للزوار والكيبيات بدون إعادة رسم اللوحة كاملة
  function renderVisitorsLive() {
    const tbody = $('#visitorsTable') && $('#visitorsTable').querySelector('tbody');
    if (!tbody) return;
    renderVisitorsTable(buildVisitorList());
    const kv = $('#kpiVisitors'), kp = $('#kpiVisits');
    if (kv) kv.textContent = Number(globalStats.unique || 0).toLocaleString('en-US');
    if (kp) kp.textContent = Number(globalStats.visits || 0).toLocaleString('en-US');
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
    tbody.innerHTML = visitors.map((v, i) => {
      const when = v.lastIso || v.last;
      const deviceTxt = [v.device, v.src && v.src !== v.device ? 'من: ' + v.src : '']
        .filter(Boolean).join('<br>');
      return `
      <tr>
        <td>${i + 1}</td>
        <td><b>${escapeHtml(v.name || 'زائر')}</b><br><small style="color:#6b678c;">${escapeHtml(v.id)}</small></td>
        <td>${deviceTxt || 'غير معروف'}</td>
        <td>${Number(v.visits) || 0}</td>
        <td>${when ? fmtDate(when) : '—'}</td>
      </tr>`;
    }).join('');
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
        <td>${catName(p.cat)}</td>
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
        toast(t('t.copied'));
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        toast(t('t.copied'));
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

  /* ---------- إحصائيات حقيقية (طلبات + زيارات عالمية) ---------- */
  const GLOBAL_STATS_URL = 'https://mantledb.sh/v2/ren-store-darvis/stats';
  let globalStats = { visits: 0, unique: 0, recent: [] };

  function animateCounters() { renderStats(); }

  function renderStats() {
    const orders = store.get('orders', []).length;
    const so = $('#statOrders'), sv = $('#statVisits'), su = $('#statUnique');
    if (so) so.textContent = Number(orders).toLocaleString('en-US');
    if (sv) sv.textContent = Number(globalStats.visits || 0).toLocaleString('en-US');
    if (su) su.textContent = Number(globalStats.unique || 0).toLocaleString('en-US');
  }

  async function loadGlobalStats() {
    try {
      const res = await fetch(GLOBAL_STATS_URL, { cache: 'no-store' });
      if (res.ok) {
        const d = await res.json();
        if (d && typeof d === 'object') {
          globalStats = {
            visits: Number(d.visits) || 0,
            unique: Number(d.unique) || 0,
            recent: Array.isArray(d.recent) ? d.recent : []
          };
        }
      }
    } catch (e) { /* بدون إنترنت — نكتفي بالمحلي */ }
    renderStats();
    renderVisitorsLive();
  }

  function getVisitorId() {
    let vid = null;
    try { vid = localStorage.getItem('ren_visitor_id'); } catch (e) { /* ignore */ }
    if (!vid) {
      vid = 'V-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
      try { localStorage.setItem('ren_visitor_id', vid); } catch (e) { /* ignore */ }
    }
    return vid;
  }

  function deviceInfo() {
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
    return device + (browser ? ' — ' + browser : '');
  }

  function visitSource() {
    try {
      const ref = document.referrer;
      if (!ref) return 'رابط مباشر / بحث';
      const h = new URL(ref).hostname.replace('www.', '');
      if (/google\./.test(h)) return 'بحث جوجل';
      if (/bing\./.test(h)) return 'بحث بينج';
      if (/duckduckgo/.test(h)) return 'بحث DuckDuckGo';
      if (/youtube/.test(h)) return 'يوتيوب';
      if (/facebook/.test(h)) return 'فيسبوك';
      if (/twitter|x\.com/.test(h)) return 'تويتر / X';
      if (/instagram/.test(h)) return 'انستقرام';
      if (/t\.me|telegram/.test(h)) return 'تيليجرام';
      if (/whatsapp/.test(h)) return 'واتساب';
      if (/github/.test(h)) return 'جيت هب';
      return h;
    } catch (e) { return 'مباشر'; }
  }

  // تسجيل زيارة واحدة لكل جلسة متصفح
  async function recordVisit() {
    let already = false;
    try { already = sessionStorage.getItem('ren_visit_recorded') === '1'; } catch (e) { /* ignore */ }
    if (already) return;
    try { sessionStorage.setItem('ren_visit_recorded', '1'); } catch (e) { /* ignore */ }

    const vid = getVisitorId();
    let d = null;
    try {
      const res = await fetch(GLOBAL_STATS_URL, { cache: 'no-store' });
      if (res.ok) d = await res.json();
    } catch (e) { /* ignore */ }
    if (!d || typeof d !== 'object') d = {};
    d.visits = (Number(d.visits) || 0) + 1;
    if (!Array.isArray(d.ids)) d.ids = [];
    if (d.ids.indexOf(vid) === -1) {
      d.ids.push(vid);
      if (d.ids.length > 800) d.ids.shift();
      d.unique = (Number(d.unique) || 0) + 1;
    }
    if (!Array.isArray(d.recent)) d.recent = [];
    d.recent.unshift({
      id: vid,
      t: Date.now(),
      dev: deviceInfo(),
      src: visitSource(),
      page: location.pathname.replace(/^\//, '') || 'index.html'
    });
    if (d.recent.length > 40) d.recent.length = 40;
    d.updated = Date.now();

    globalStats = {
      visits: Number(d.visits) || 0,
      unique: Number(d.unique) || 0,
      recent: d.recent
    };
    renderStats();
    renderVisitorsLive();

    try {
      await fetch(GLOBAL_STATS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(d)
      });
    } catch (e) { /* فشل الحفظ — الأرقام المحلية تبقى صحيحة */ }
  }

  // تحديث السنة
  $('#year').textContent = new Date().getFullYear();

  /* ---------- التشغيل ---------- */
  applyLang();
  trackVisitor();
  renderProducts();
  renderCart();
  renderAdmin();
  shareInit();
  spawnParticles();
  animateCounters();

  // تسجيل الزيارة العالمية + جلب الأرقام الحقيقية
  recordVisit();
  loadGlobalStats();

  // تحديث تلقائي للعدد كل دقيقة (وأسرع عند فتح لوحة الأدمن)
  setInterval(() => {
    if (document.hidden) return;
    loadGlobalStats();
  }, 60000);
  setInterval(() => {
    const panel = $('#adminPanel');
    if (panel && panel.classList.contains('show') && !document.hidden) loadGlobalStats();
  }, 15000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) loadGlobalStats();
  });

  // استعادة الجلسة
  if (adminSession) {
    // لا نفتح اللوحة تلقائيًا — فقط نُبقي الزر جاهزًا للفتح السريع
    $('#adminOpenBtn').textContent = '⚙️ الأدمن (متصل)';
  }
})();
