/* ============================================================
   PEN STORE — کد مشترک فرانت‌اند
   هدر، فوتر، سبد و کارهای تکراری همه صفحات
   ============================================================ */
(function () {
  'use strict';

  const state = {
    user: null,
    cartCount: 0,
    initialized: false,
  };

  const ICONS = {
    search: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
    user: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>',
    cart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/></svg>',
    menu: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m11 18-6-6 6-6"/></svg>',
    chevron: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m15 6-6 6 6 6"/></svg>',
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7"/></svg>',
    shield: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
    truck: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/></svg>',
    refresh: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M6.1 8a7 7 0 0 1 11.4-1L20 12M4 12l2.5 5a7 7 0 0 0 11.4-1"/></svg>',
    card: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19"/><path d="M6.5 15h4"/></svg>',
    star: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.8 2.8 5.9 6.4.9-4.7 4.5 1.2 6.4-5.7-3.1-5.7 3.1 1.2-6.4L2.8 9.6l6.4-.9L12 2.8Z"/></svg>',
    heart: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 7a4 4 0 0 1 7 3.7C19 15.6 12 20 12 20Z"/></svg>',
    plus: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h16M9 7V5h6v2M6.5 7l.8 13h9.4l.8-13"/><path d="M10 11v5M14 11v5"/></svg>',
    phone: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h4l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2C10.6 21 3 13.4 3 5a2 2 0 0 1 2-2Z"/></svg>',
    mail: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
    pin: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    clock: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    logout: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4"/><path d="M16 8l4 4-4 4M20 12H9"/></svg>',
    box: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></svg>',
    spark: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/></svg>',
  };

  function icon(name) {
    return ICONS[name] || '';
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  async function api(path, options) {
    const opts = Object.assign({ headers: {} }, options || {});
    opts.headers = Object.assign({ Accept: 'application/json' }, opts.headers);
    if (opts.body && !(opts.body instanceof FormData)) {
      opts.headers['Content-Type'] = 'application/json';
      if (typeof opts.body !== 'string') opts.body = JSON.stringify(opts.body);
    }
    const response = await fetch(path, opts);
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    if (!response.ok || !payload || payload.ok === false) {
      const error = new Error(
        (payload && payload.error && payload.error.message) || 'خطا در ارتباط با سرور. دوباره تلاش کنید.'
      );
      error.status = response.status;
      error.code = payload && payload.error ? payload.error.code : 'NETWORK_ERROR';
      error.details = payload && payload.error ? payload.error.details : null;
      throw error;
    }
    return payload.data;
  }

  const faNumber = new Intl.NumberFormat('fa-IR');
  function toFa(value) {
    if (value == null || Number.isNaN(Number(value))) return '۰';
    return faNumber.format(Number(value));
  }
  function money(value) {
    return `${toFa(Math.round(Number(value) || 0))} تومان`;
  }
  function formatDate(value, withTime) {
    if (!value) return '—';
    const normalized = String(value).includes('T') ? value : String(value).replace(' ', 'T') + 'Z';
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) return String(value);
    try {
      return new Intl.DateTimeFormat('fa-IR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
      }).format(date);
    } catch {
      return date.toLocaleDateString('fa-IR');
    }
  }

  const ORDER_STATUS = {
    pending_payment: { label: 'در انتظار پرداخت', class: 'warning', icon: 'clock' },
    paid: { label: 'پرداخت‌شده', class: 'info', icon: 'card' },
    processing: { label: 'در حال آماده‌سازی', class: 'info', icon: 'box' },
    shipped: { label: 'ارسال‌شده', class: 'brass', icon: 'truck' },
    delivered: { label: 'تحویل‌شده', class: 'success', icon: 'check' },
    cancelled: { label: 'لغوشده', class: 'danger', icon: 'close' },
    payment_cancelled: { label: 'پرداخت لغوشده', class: 'danger', icon: 'close' },
    payment_failed: { label: 'پرداخت ناموفق', class: 'danger', icon: 'close' },
  };
  const PAYMENT_STATUS = {
    unpaid: { label: 'پرداخت‌نشده', class: 'warning' },
    paid: { label: 'پرداخت‌شده', class: 'success' },
    failed: { label: 'ناموفق', class: 'danger' },
    cancelled: { label: 'لغوشده', class: 'neutral' },
    pending: { label: 'در انتظار', class: 'warning' },
  };

  function statusBadge(status, map) {
    const table = map || ORDER_STATUS;
    const item = table[status] || { label: status || '—', class: 'neutral' };
    return `<span class="badge badge--${item.class}">${escapeHtml(item.label)}</span>`;
  }

  function orderStatusLabel(status) {
    return (ORDER_STATUS[status] && ORDER_STATUS[status].label) || status;
  }
  function paymentStatusLabel(status) {
    return (PAYMENT_STATUS[status] && PAYMENT_STATUS[status].label) || status;
  }

  function toast(message, type) {
    let stack = document.querySelector('.toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      stack.setAttribute('role', 'status');
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    const el = document.createElement('div');
    el.className = `toast toast--${type || 'info'}`;
    const iconName = type === 'error' ? 'close' : type === 'success' ? 'check' : 'spark';
    el.innerHTML = `<span class="toast__icon">${icon(iconName)}</span><span class="toast__text">${escapeHtml(message)}</span><button class="toast__close" aria-label="بستن">${icon('close')}</button>`;
    stack.appendChild(el);
    const remove = () => {
      el.classList.add('is-out');
      setTimeout(() => el.remove(), 260);
    };
    el.querySelector('.toast__close').addEventListener('click', remove);
    setTimeout(remove, type === 'error' ? 6500 : 4000);
  }

  function updateCartBadge(count) {
    state.cartCount = Number(count) || 0;
    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      el.textContent = toFa(state.cartCount);
      el.hidden = state.cartCount === 0;
    });
  }

  async function refreshCartCount() {
    try {
      const data = await api('/api/cart/count');
      updateCartBadge(data.count);
    } catch {
      /* silent */
    }
  }

  function headerHTML() {
    const path = location.pathname;
    const isActive = (target) =>
      target === '/' ? path === '/' : path.startsWith(target) ? ' is-active' : '';
    return `
      <div class="announce">
        <div class="container announce__inner">
          <div class="announce__group">
            <span class="announce__item">${icon('truck')} ارسال رایگان برای خرید بالای ${toFa(2000000)} تومان</span>
            <span class="announce__sep"></span>
            <span class="announce__item">${icon('shield')} ضمانت اصالت کالا</span>
          </div>
          <div class="announce__group">
            <span class="announce__item announce__item--gold">${icon('phone')} ۰۲۱-۹۱۰۰۲۲۳۳</span>
          </div>
        </div>
      </div>
      <div class="container header__inner">
        <button class="icon-btn nav-toggle" type="button" data-open-menu aria-label="منوی اصلی">${icon('menu')}</button>
        <a class="brand" href="/" aria-label="پن استور — صفحه اصلی">
          <img class="brand__mark" src="/assets/logo.svg" alt="" width="42" height="42">
          <span class="brand__text">
            <span class="brand__name">PEN STORE</span>
            <span class="brand__sub">بوتیک قلم، خودکار و دفتر</span>
          </span>
        </a>
        <nav class="main-nav" aria-label="ناوبری اصلی">
          <a class="main-nav__link${isActive('/')}" href="/">خانه</a>
          <a class="main-nav__link${isActive('/shop')}" href="/shop.html">فروشگاه</a>
          <a class="main-nav__link" href="/shop.html?category=luxury">قلم لوکس</a>
          <a class="main-nav__link" href="/shop.html?category=classic">قلم جوهر</a>
          <a class="main-nav__link" href="/shop.html?category=notebooks">دفتر</a>
          <a class="main-nav__link" href="/shop.html?category=promotional">تبلیغاتی</a>
          <a class="main-nav__link" href="/#about">درباره ما</a>
        </nav>
        <div class="header__actions">
          <button class="icon-btn" type="button" data-open-search aria-label="جستجو">${icon('search')}</button>
          <a class="header__login" href="/login.html" data-account-link aria-label="حساب کاربری">
            ${icon('user')}<span data-account-label>ورود / ثبت‌نام</span>
          </a>
          <a class="icon-btn" href="/cart.html" aria-label="سبد خرید">
            ${icon('cart')}<span class="icon-btn__badge" data-cart-count hidden>۰</span>
          </a>
        </div>
      </div>
      <div class="search-panel" data-search-panel>
        <div class="container">
          <form action="/shop.html" method="get" role="search">
            <span style="color:var(--muted-2);display:inline-flex">${icon('search')}</span>
            <input type="search" name="q" placeholder="نام قلم، دفتر، برند یا دسته‌بندی را جستجو کنید…" aria-label="جستجوی محصولات" autocomplete="off">
            <button class="btn btn--sm" type="submit">جستجو</button>
          </form>
          <div class="search-panel__hint">
            <span>جستجوهای پرطرفدار:</span>
            <a href="/shop.html?q=پارکر">پارکر</a>
            <a href="/shop.html?q=لامی">لامی</a>
            <a href="/shop.html?q=واترمن">واترمن</a>
            <a href="/shop.html?category=classic">قلم جوهر</a>
            <a href="/shop.html?category=notebooks">دفتر</a>
          </div>
        </div>
      </div>
    `;
  }

  function footerHTML() {
    return `
      <div class="container">
        <div class="footer__top">
          <div class="footer__brand">
            <a class="brand" href="/">
              <img class="brand__mark" src="/assets/logo.svg" alt="" width="42" height="42">
              <span class="brand__text">
                <span class="brand__name">PEN STORE</span>
                <span class="brand__sub">بوتیک قلم، خودکار و دفتر</span>
              </span>
            </a>
            <p class="footer__about">
              پن استور مجموعه‌ای منتخب از خودکار، قلم جوهر، دفتر یادداشت و ست‌های هدیه از برندهای شناخته‌شده است؛
              با تأکید بر اصالت کالا، تجربه خرید ساده و بسته‌بندی شایسته. این فروشگاه یک پروژه
              دانشگاهی درس پایگاه داده است.
            </p>
            <div class="footer__pay">
              ${icon('shield')} پرداخت این نسخه از طریق «درگاه آزمایشی پن استور» انجام می‌شود؛
              هیچ اطلاعات کارت بانکی دریافت یا ذخیره نمی‌شود.
            </div>
          </div>
          <div>
            <h3 class="footer__title">دسترسی سریع</h3>
            <div class="footer__links">
              <a href="/shop.html">همه محصولات</a>
              <a href="/shop.html?category=everyday">خودکار روزمره</a>
              <a href="/shop.html?category=luxury">قلم لوکس و هدیه</a>
              <a href="/shop.html?category=classic">قلم کلاسیک و جوهر</a>
              <a href="/shop.html?category=notebooks">دفتر و دفترچه</a>
              <a href="/shop.html?category=colorful">رنگی و فانتزی</a>
            </div>
          </div>
          <div>
            <h3 class="footer__title">حساب من</h3>
            <div class="footer__links">
              <a href="/login.html">ورود به حساب</a>
              <a href="/register.html">ثبت‌نام</a>
              <a href="/account.html">سفارش‌های من</a>
              <a href="/cart.html">سبد خرید</a>
              <a href="/admin/login.html">ورود مدیر</a>
            </div>
          </div>
          <div>
            <h3 class="footer__title">تماس با ما</h3>
            <div class="footer__contact">
              <div class="footer__contact-item">${icon('pin')}<div><strong>نشانی</strong>تهران، خیابان ولیعصر، کوچه بهار، پلاک ۱۲</div></div>
              <div class="footer__contact-item">${icon('phone')}<div><strong>تلفن</strong><span class="ltr">۰۲۱-۹۱۰۰۲۲۳۳</span></div></div>
              <div class="footer__contact-item">${icon('mail')}<div><strong>ایمیل</strong><span class="ltr">hello@penstore.ir</span></div></div>
              <div class="footer__contact-item">${icon('clock')}<div><strong>ساعات پاسخگویی</strong>شنبه تا پنجشنبه، ۹ تا ۱۸</div></div>
            </div>
          </div>
        </div>
        <div class="footer__bottom">
          <span>© ۱۴۰۵ پن استور — تمامی حقوق محفوظ است. ساخته‌شده برای پروژه دانشگاهی پایگاه داده.</span>
          <span>طراحی و پیاده‌سازی: <a href="/#about">تیم پن استور</a></span>
        </div>
      </div>
    `;
  }

  function mobileNavHTML() {
    return `
      <div class="mobile-nav__backdrop" data-close-menu></div>
      <div class="mobile-nav__panel" role="dialog" aria-modal="true" aria-label="منوی موبایل">
        <div class="mobile-nav__head">
          <a class="brand" href="/">
            <img class="brand__mark" src="/assets/logo.svg" alt="" width="38" height="38">
            <span class="brand__text"><span class="brand__name">PEN STORE</span><span class="brand__sub">بوتیک قلم</span></span>
          </a>
          <button class="icon-btn" type="button" data-close-menu aria-label="بستن منو">${icon('close')}</button>
        </div>
        <div class="mobile-nav__links">
          <a href="/">خانه <span>${icon('chevron')}</span></a>
          <a href="/shop.html">فروشگاه <span>${icon('chevron')}</span></a>
          <a href="/shop.html?category=everyday">خودکار روزمره <span>${icon('chevron')}</span></a>
          <a href="/shop.html?category=luxury">قلم لوکس و هدیه <span>${icon('chevron')}</span></a>
          <a href="/shop.html?category=classic">قلم کلاسیک و جوهر <span>${icon('chevron')}</span></a>
          <a href="/shop.html?category=colorful">رنگی و فانتزی <span>${icon('chevron')}</span></a>
          <a href="/shop.html?category=promotional">تبلیغاتی <span>${icon('chevron')}</span></a>
        </div>
        <div class="mobile-nav__foot">
          <a class="btn btn--outline btn--block" href="/login.html" data-account-link>${icon('user')} ورود / ثبت‌نام</a>
          <a class="btn btn--brass btn--block" href="/cart.html">${icon('cart')} سبد خرید (<span data-cart-count>۰</span>)</a>
        </div>
      </div>
    `;
  }

  function initLayout() {
    const headerHost = document.querySelector('[data-site-header]');
    if (headerHost) {
      headerHost.className = 'site-header';
      headerHost.innerHTML = headerHTML();
    }
    const footerHost = document.querySelector('[data-site-footer]');
    if (footerHost) {
      footerHost.className = 'site-footer';
      footerHost.innerHTML = footerHTML();
    }
    let mobile = document.querySelector('[data-mobile-nav]');
    if (!mobile) {
      mobile = document.createElement('div');
      mobile.className = 'mobile-nav';
      mobile.setAttribute('data-mobile-nav', '');
      mobile.innerHTML = mobileNavHTML();
      document.body.appendChild(mobile);
    }

    document.querySelectorAll('[data-open-menu]').forEach((btn) =>
      btn.addEventListener('click', () => {
        mobile.classList.add('is-open');
        document.body.classList.add('no-scroll');
      })
    );
    mobile.querySelectorAll('[data-close-menu]').forEach((btn) =>
      btn.addEventListener('click', () => {
        mobile.classList.remove('is-open');
        document.body.classList.remove('no-scroll');
      })
    );

    const panel = document.querySelector('[data-search-panel]');
    const searchToggle = document.querySelector('[data-open-search]');
    if (panel && searchToggle) {
      searchToggle.addEventListener('click', () => {
        const open = panel.classList.toggle('is-open');
        if (open) {
          const input = panel.querySelector('input');
          setTimeout(() => input && input.focus(), 60);
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          panel.classList.remove('is-open');
          mobile.classList.remove('is-open');
          document.body.classList.remove('no-scroll');
        }
      });
    }

    const header = document.querySelector('.site-header');
    if (header) {
      const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    const newsletter = document.querySelector('[data-newsletter]');
    if (newsletter) {
      newsletter.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = newsletter.querySelector('input');
        if (!input || !input.value.trim()) return;
        toast('ایمیل شما ثبت شد. این خبرنامه در نسخه دانشگاهی شبیه‌سازی شده است.', 'success');
        input.value = '';
      });
    }
  }

  function applyUser(user) {
    state.user = user || null;
    document.querySelectorAll('[data-account-link]').forEach((el) => {
      el.setAttribute('href', user ? '/account.html' : '/login.html');
    });
    document.querySelectorAll('[data-account-label]').forEach((el) => {
      el.textContent = user ? `${user.first_name} عزیز` : 'ورود / ثبت‌نام';
    });
    document.querySelectorAll('[data-account-name]').forEach((el) => {
      el.textContent = user ? `${user.first_name} ${user.last_name}` : 'مهمان';
    });
  }

  async function loadSession() {
    try {
      const data = await api('/api/auth/me');
      applyUser(data.user);
    } catch {
      applyUser(null);
    }
  }

  function productCard(product) {
    const available = Number(
      product.available != null ? product.available : (product.stock || 0) - (product.reserved || 0)
    );
    const isOut = available <= 0 || product.is_active === 0;
    const isLow = !isOut && available <= 3;
    const image = product.image || '/assets/images/products/parker-jotter-steel.webp';
    const href = `/product.html?id=${encodeURIComponent(product.id)}`;
    return `
      <article class="product-card">
        <a class="product-card__media" href="${href}" aria-label="${escapeHtml(product.name)}">
          <img src="${escapeHtml(image)}" alt="${escapeHtml(product.name)}" loading="lazy" width="450" height="450">
          <span class="product-card__badges">
            ${product.is_featured ? '<span class="badge badge--brass">منتخب بوتیک</span>' : ''}
            ${isOut ? '<span class="badge badge--neutral">ناموجود</span>' : isLow ? `<span class="badge badge--warning">تنها ${toFa(available)} عدد</span>` : ''}
          </span>
        </a>
        <div class="product-card__body">
          <div class="product-card__brand">
            <span>${escapeHtml(product.brand || 'پن استور')}</span>
            <span class="product-card__rating">${toFa(product.sold_count || 0)} خرید</span>
          </div>
          <h3 class="product-card__name"><a href="${href}">${escapeHtml(product.name)}</a></h3>
          <div class="product-card__foot">
            <div>
              <div class="product-card__price">${toFa(product.price)} <small>تومان</small></div>
              <div class="product-card__stock ${isOut ? 'is-out' : isLow ? 'is-low' : ''}">
                ${isOut ? 'در حال حاضر ناموجود' : isLow ? 'آخرین موجودی' : 'موجود در انبار'}
              </div>
            </div>
            <button class="icon-btn" type="button" data-add-to-cart="${product.id}" ${isOut ? 'disabled' : ''} aria-label="افزودن ${escapeHtml(product.name)} به سبد خرید" style="background:var(--cream);width:38px;height:38px">
              ${icon('plus')}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderProducts(container, items) {
    if (!container) return;
    if (!items || items.length === 0) {
      container.innerHTML = '';
      return;
    }
    container.innerHTML = items.map(productCard).join('');
  }

  function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    items.forEach((el) => observer.observe(el));
  }

  function bindGlobalAddToCart() {
    document.addEventListener('click', async (event) => {
      const btn = event.target.closest('[data-add-to-cart]');
      if (!btn) return;
      event.preventDefault();
      if (btn.disabled) return;
      const productId = Number(btn.getAttribute('data-add-to-cart'));
      const original = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner" style="border-color:rgba(11,20,36,.2);border-top-color:var(--ink)"></span>';
      try {
        const data = await api('/api/cart/items', {
          method: 'POST',
          body: { productId, quantity: 1 },
        });
        updateCartBadge(data.cart.itemCount);
        toast('محصول به سبد خرید اضافه شد.', 'success');
      } catch (error) {
        toast(error.message, 'error');
        if (error.status === 409) refreshCartCount();
      } finally {
        btn.disabled = false;
        btn.innerHTML = original;
      }
    });
  }

  function setLoading(button, loading, loadingText) {
    if (!button) return;
    if (loading) {
      button.dataset.original = button.innerHTML;
      button.disabled = true;
      button.innerHTML = `<span class="spinner"></span> ${escapeHtml(loadingText || 'لطفاً صبر کنید…')}`;
    } else {
      button.disabled = false;
      if (button.dataset.original) button.innerHTML = button.dataset.original;
    }
  }

  function showFormError(el, message) {
    if (!el) return;
    el.innerHTML = `${icon('close')}<span>${escapeHtml(message)}</span>`;
    el.classList.add('is-visible');
  }
  function hideFormError(el) {
    if (!el) return;
    el.classList.remove('is-visible');
  }

  function query(name) {
    return new URLSearchParams(location.search).get(name);
  }

  function toEnglishDigits(value) {
    return String(value == null ? '' : value)
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  }

  let markReady;
  const ready = new Promise((resolve) => {
    markReady = resolve;
  });

  async function init() {
    if (state.initialized) return;
    state.initialized = true;
    initLayout();
    bindGlobalAddToCart();
    initReveal();
    await Promise.all([loadSession(), refreshCartCount()]);
    document.documentElement.classList.add('js-ready');
    markReady();
  }

  window.PenStore = {
    api,
    icon,
    escapeHtml,
    toFa,
    money,
    formatDate,
    toast,
    updateCartBadge,
    refreshCartCount,
    productCard,
    renderProducts,
    statusBadge,
    orderStatusLabel,
    paymentStatusLabel,
    ORDER_STATUS,
    PAYMENT_STATUS,
    setLoading,
    showFormError,
    hideFormError,
    query,
    toEnglishDigits,
    ready,
    state,
    applyUser,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
