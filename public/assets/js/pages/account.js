/* صفحه حساب کاربری */
(function () {
  'use strict';
  const P = window.PenStore;
  const list = document.getElementById('orders-list');

  function renderUser(user) {
    const initials = `${(user.first_name || '').charAt(0)}${(user.last_name || '').charAt(0)}`;
    document.querySelectorAll('[data-avatar]').forEach((el) => (el.textContent = initials || '—'));
    document.querySelectorAll('[data-account-name]').forEach((el) => (el.textContent = `${user.first_name} ${user.last_name}`));
    document.querySelectorAll('[data-account-email]').forEach((el) => (el.textContent = user.email));
    const welcome = document.querySelector('[data-welcome]');
    if (welcome) welcome.textContent = `سلام ${user.first_name} عزیز!`;
  }

  function renderStats(orders) {
    const paid = orders.filter((o) => o.payment_status === 'paid');
    const total = paid.reduce((sum, o) => sum + Number(o.final_amount || 0), 0);
    const box = document.getElementById('account-stats');
    box.innerHTML = `
      <div class="account-stat"><strong>${P.toFa(orders.length)}</strong><span>کل سفارش‌ها</span></div>
      <div class="account-stat"><strong>${P.toFa(paid.length)}</strong><span>سفارش پرداخت‌شده</span></div>
      <div class="account-stat"><strong>${P.money(total)}</strong><span>مجموع خرید</span></div>
    `;
  }

  function orderRow(order) {
    const canPay = order.status === 'pending_payment' && order.payment_status !== 'paid';
    return `
      <div class="order-row" data-order="${order.id}">
        <div>
          <div class="order-row__main">
            <span class="order-row__number">${P.escapeHtml(order.order_number)}</span>
            ${P.statusBadge(order.status)}
            ${P.statusBadge(order.payment_status, P.PAYMENT_STATUS)}
          </div>
          <div class="order-row__meta">
            <span>${P.formatDate(order.created_at, true)}</span>
            <span>${P.toFa(order.item_count)} قلم</span>
            <span>${P.escapeHtml(order.province)}، ${P.escapeHtml(order.city)}</span>
            ${order.reference_id ? `<span class="ltr">${P.escapeHtml(order.reference_id)}</span>` : ''}
          </div>
        </div>
        <div class="order-row__amount">
          <strong>${P.money(order.final_amount)}</strong>
          <span>مبلغ نهایی</span>
        </div>
        <div class="order-row__actions">
          <a class="btn btn--outline btn--sm" href="/order.html?number=${encodeURIComponent(order.order_number)}">جزئیات و پیگیری</a>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${canPay ? `<button class="btn btn--brass btn--sm" type="button" data-pay="${order.id}">پرداخت سفارش</button>` : ''}
            ${order.status === 'pending_payment' ? `<button class="btn btn--danger btn--sm" type="button" data-cancel="${order.id}">لغو سفارش</button>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  function bindActions() {
    list.querySelectorAll('[data-pay]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-pay');
        P.setLoading(btn, true, 'در حال انتقال…');
        try {
          const data = await P.api('/api/payments/request', { method: 'POST', body: { orderId: Number(id) } });
          location.href = data.paymentUrl;
        } catch (error) {
          P.toast(error.message, 'error');
          P.setLoading(btn, false);
        }
      });
    });
    list.querySelectorAll('[data-cancel]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('این سفارش لغو شود؟ موجودی رزروشده آزاد می‌شود.')) return;
        const id = btn.getAttribute('data-cancel');
        P.setLoading(btn, true, 'در حال لغو…');
        try {
          await P.api(`/api/orders/${id}/cancel`, { method: 'POST' });
          P.toast('سفارش لغو شد.', 'success');
          await loadOrders();
        } catch (error) {
          P.toast(error.message, 'error');
          P.setLoading(btn, false);
        }
      });
    });
  }

  async function loadOrders() {
    try {
      const data = await P.api('/api/orders');
      const orders = data.orders || [];
      renderStats(orders);
      if (orders.length === 0) {
        list.innerHTML = `
          <div class="empty-state">
            <div class="empty-state__icon">${P.icon('box')}</div>
            <h3>هنوز سفارشی ثبت نکرده‌اید</h3>
            <p>اولین قلم خود را انتخاب کنید؛ سفارش‌ها و وضعیت ارسال آن‌ها اینجا نمایش داده می‌شود.</p>
            <a class="btn btn--brass" href="/shop.html">شروع خرید</a>
          </div>`;
        return;
      }
      list.innerHTML = orders.map(orderRow).join('');
      bindActions();
    } catch (error) {
      list.innerHTML = `<div class="empty-state"><h3>دریافت سفارش‌ها انجام نشد</h3><p>${P.escapeHtml(error.message)}</p></div>`;
    }
  }

  async function init() {
    await P.ready;
    if (!P.state.user) {
      location.replace('/login.html?next=' + encodeURIComponent('/account.html'));
      return;
    }
    if (P.state.user.role === 'admin') {
      location.replace('/admin/dashboard.html');
      return;
    }
    renderUser(P.state.user);
    document.getElementById('logout-btn').addEventListener('click', async () => {
      try {
        await P.api('/api/auth/logout', { method: 'POST' });
        P.applyUser(null);
        P.toast('از حساب خود خارج شدید.', 'success');
        setTimeout(() => (location.href = '/'), 500);
      } catch (error) {
        P.toast(error.message, 'error');
      }
    });
    await loadOrders();
  }

  init();
})();
