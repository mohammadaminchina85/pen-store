/* ============================================================
   PEN STORE — کد مشترک پنل مدیریت
   منو، جدول‌ها و کارهای تکراری صفحات مدیر
   ============================================================ */
(function () {
  'use strict';
  const P = window.PenStore;

  const A = {
    grid: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    box: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></svg>',
    tag: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 12V4h8l10 10-8 8L3 12Z"/><circle cx="7.5" cy="7.5" r="1.4"/></svg>',
    receipt: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3Z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
    wallet: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2Z"/><circle cx="16" cy="14" r="1.2"/></svg>',
    layers: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></svg>',
    users: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.4 6-5.4s6 2.1 6 5.4"/><path d="M16 5.2a3 3 0 0 1 0 5.6M18 20c0-2.4-.8-4.1-2.2-5.1"/></svg>',
    plus: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    edit: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L20 8l-4-4L4 16v4Z"/><path d="m13 7 4 4"/></svg>',
    trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M9 7V5h6v2M6.5 7l.8 13h9.4l.8-13"/><path d="M10 11v5M14 11v5"/></svg>',
    eye: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    external: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5"/></svg>',
    logout: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4"/><path d="M16 8l4 4-4 4M20 12H9"/></svg>',
    menu: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    arrow: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m11 18-6-6 6-6"/></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7"/></svg>',
    clock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    truck: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/></svg>',
    card: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19"/></svg>',
    alert: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3 2 20h20L12 3Z"/><path d="M12 9v5M12 17.5v.5"/></svg>',
  };

  const NAV = [
    { href: '/admin/dashboard.html', label: 'داشبورد', icon: 'grid' },
    { href: '/admin/products.html', label: 'محصولات', icon: 'box' },
    { href: '/admin/categories.html', label: 'دسته‌بندی‌ها', icon: 'tag' },
    { href: '/admin/orders.html', label: 'سفارش‌ها', icon: 'receipt' },
    { href: '/admin/payments.html', label: 'پرداخت‌ها', icon: 'wallet' },
    { href: '/admin/inventory.html', label: 'موجودی انبار', icon: 'layers' },
    { href: '/admin/customers.html', label: 'مشتریان', icon: 'users' },
  ];

  function sidebarHTML(path, user) {
    const items = NAV.map((item) => {
      const active = path === item.href ? ' is-active' : '';
      return `<a class="admin-nav__link${active}" href="${item.href}">${A[item.icon]}<span>${item.label}</span></a>`;
    }).join('');
    return `
      <a class="admin-brand" href="/admin/dashboard.html">
        <img src="/assets/logo.svg" alt="">
        <span><span class="admin-brand__name">PEN STORE</span><span class="admin-brand__sub">پنل مدیریت</span></span>
      </a>
      <nav class="admin-nav" aria-label="منوی مدیریت">
        <div class="admin-nav__label">مدیریت فروشگاه</div>
        ${items}
        <div class="admin-nav__label">سایر</div>
        <a class="admin-nav__link" href="/admin/product-form.html">${A.plus}<span>افزودن محصول</span></a>
        <a class="admin-nav__link" href="/" target="_blank" rel="noopener">${A.external}<span>مشاهده فروشگاه</span></a>
      </nav>
      <div class="admin-sidebar__foot">
        <div style="display:flex;align-items:center;gap:7px;margin-bottom:8px">
          <span style="width:7px;height:7px;border-radius:50%;background:#69b98d"></span>
          متصل به پایگاه داده SQLite
        </div>
        PEN STORE Admin v1.0 — پروژه دانشگاهی<br>
        <button type="button" class="admin-logout" data-admin-logout>${A.logout}<span>خروج از حساب</span></button>
      </div>
    `;
  }

  function topbarHTML(user) {
    const title = document.body.dataset.adminTitle || 'پنل مدیریت';
    const subtitle = document.body.dataset.adminSubtitle || '';
    const initials = `${(user.first_name || '').charAt(0)}${(user.last_name || '').charAt(0)}`;
    return `
      <button class="admin-topbar__toggle" type="button" data-admin-menu aria-label="باز کردن منو">${A.menu}</button>
      <div class="admin-topbar__title">
        <h1>${P.escapeHtml(title)}</h1>
        <span>${P.escapeHtml(subtitle)}</span>
      </div>
      <div class="admin-topbar__actions">
        <a class="btn btn--outline btn--sm" href="/" target="_blank" rel="noopener" style="min-height:34px;font-size:10.5px">${A.external} فروشگاه</a>
        <div class="admin-user">
          <span class="admin-user__avatar">${P.escapeHtml(initials)}</span>
          <div><strong>${P.escapeHtml(user.first_name + ' ' + user.last_name)}</strong><span>مدیر فروشگاه</span></div>
        </div>
      </div>
    `;
  }

  function injectLayout(user) {
    const sidebar = document.querySelector('[data-admin-sidebar]');
    const topbar = document.querySelector('[data-admin-topbar]');
    if (sidebar) sidebar.innerHTML = sidebarHTML(location.pathname, user);
    if (topbar) topbar.innerHTML = topbarHTML(user);

    const backdrop = document.createElement('div');
    backdrop.className = 'admin-sidebar__backdrop';
    backdrop.setAttribute('data-admin-backdrop', '');
    document.body.appendChild(backdrop);

    const toggle = document.querySelector('[data-admin-menu]');
    if (toggle && sidebar) {
      const close = () => {
        sidebar.classList.remove('is-open');
        backdrop.classList.remove('is-open');
      };
      toggle.addEventListener('click', () => {
        sidebar.classList.add('is-open');
        backdrop.classList.add('is-open');
      });
      backdrop.addEventListener('click', close);
      sidebar.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
    }

    document.querySelectorAll('[data-admin-logout]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('از حساب مدیریت خارج می‌شوید؟')) return;
        try {
          await P.api('/api/auth/logout', { method: 'POST' });
        } catch {
          /* ignore */
        }
        location.href = '/admin/login.html';
      });
    });
  }

  const ready = P.ready.then(async () => {
    const user = P.state.user;
    if (!user || user.role !== 'admin') {
      const next = encodeURIComponent(location.pathname + location.search);
      location.replace(`/admin/login.html?next=${next}`);
      throw new Error('ADMIN_AUTH_REQUIRED');
    }
    injectLayout(user);
    const flash = sessionStorage.getItem('pen:admin-flash');
    if (flash) {
      sessionStorage.removeItem('pen:admin-flash');
      P.toast(flash, 'success');
    }
    return user;
  });

  function flash(message) {
    sessionStorage.setItem('pen:admin-flash', message);
  }

  function debounce(fn, delay) {
    let timer;
    return function () {
      const args = arguments;
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(null, args), delay || 350);
    };
  }

  function queryParams() {
    return new URLSearchParams(location.search);
  }

  function tablePagination(pagination, buildUrl) {
    if (!pagination || pagination.totalPages <= 1) {
      return `<div class="table-pagination"><span>${P.toFa(pagination ? pagination.total : 0)} مورد</span></div>`;
    }
    const pages = [];
    for (let i = 1; i <= pagination.totalPages; i += 1) {
      if (i === 1 || i === pagination.totalPages || Math.abs(i - pagination.page) <= 1) pages.push(i);
    }
    const parts = [];
    let last = 0;
    pages.forEach((p) => {
      if (last && p - last > 1) parts.push('<span class="is-disabled">…</span>');
      parts.push(
        p === pagination.page
          ? `<span class="is-active">${P.toFa(p)}</span>`
          : `<a href="${buildUrl(p)}">${P.toFa(p)}</a>`
      );
      last = p;
    });
    return `<div class="table-pagination">
      <span>صفحه ${P.toFa(pagination.page)} از ${P.toFa(pagination.totalPages)} — ${P.toFa(pagination.total)} مورد</span>
      <div class="table-pagination__pages">${parts.join('')}</div>
    </div>`;
  }

  async function confirmDelete(message) {
    return window.confirm(message || 'این مورد حذف شود؟ این عملیات قابل بازگشت نیست.');
  }

  window.Admin = {
    ready,
    icons: A,
    nav: NAV,
    debounce,
    queryParams,
    tablePagination,
    confirmDelete,
    flash,
    api: P.api,
    money: P.money,
    toFa: P.toFa,
    formatDate: P.formatDate,
    escapeHtml: P.escapeHtml,
    toast: P.toast,
    statusBadge: P.statusBadge,
    setLoading: P.setLoading,
    showFormError: P.showFormError,
    hideFormError: P.hideFormError,
    ORDER_STATUS: P.ORDER_STATUS,
    PAYMENT_STATUS: P.PAYMENT_STATUS,
  };
})();
