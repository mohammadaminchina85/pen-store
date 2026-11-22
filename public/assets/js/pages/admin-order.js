/* Admin order detail + status change */
(function () {
  'use strict';
  const A = window.Admin;
  const id = new URLSearchParams(location.search).get('id');
  let order = null;

  const NEXT_STATUSES = {
    pending_payment: ['cancelled'],
    paid: ['processing', 'cancelled'],
    processing: ['shipped', 'cancelled'],
    shipped: ['delivered'],
    delivered: [],
    cancelled: [],
  };

  function statusOptions() {
    const allowed = NEXT_STATUSES[order.status] || [];
    if (!allowed.length) return '';
    return allowed
      .map((s) => `<option value="${s}">${A.escapeHtml((A.ORDER_STATUS[s] || {}).label || s)}</option>`)
      .join('');
  }

  function itemRow(item) {
    return `<div class="admin-order-item">
      <img src="${A.escapeHtml(item.product_image || '/assets/images/products/parker-jotter-steel.webp')}" alt="" width="42" height="42" style="width:42px;height:42px;border-radius:7px;object-fit:cover;background:var(--cream);border:1px solid var(--line)" data-product-image="${item.product_id}">
      <div class="admin-order-item__name">
        <strong>${A.escapeHtml(item.product_name)}</strong>
        ${item.options_text ? `<span class="admin-order-item__options">${A.escapeHtml(item.options_text)}</span>` : ''}
        <span>${A.toFa(item.quantity)} عدد × ${A.money(item.unit_price)}</span>
      </div>
      <b>${A.money(item.subtotal)}</b>
    </div>`;
  }

  function paymentRow(p) {
    return `<tr>
      <td><span class="ltr" style="font-size:9.5px">${A.escapeHtml(p.authority)}</span></td>
      <td>${A.money(p.amount)}</td>
      <td>${A.statusBadge(p.status, A.PAYMENT_STATUS)}</td>
      <td class="ltr" style="font-size:9.5px">${A.escapeHtml(p.reference_id || '—')}</td>
      <td style="font-size:10px;color:var(--muted);white-space:nowrap">${A.formatDate(p.created_at, true)}</td>
    </tr>`;
  }

  function historyRow(h) {
    const item = A.ORDER_STATUS[h.status] || { label: h.status };
    return `<div class="timeline__item is-done">
      <span class="timeline__dot">${A.icons.check}</span>
      <div class="timeline__body">
        <strong>${A.escapeHtml(item.label)}</strong>
        <span>${A.formatDate(h.created_at, true)}</span>
        ${h.note ? `<p>${A.escapeHtml(h.note)}</p>` : ''}
      </div>
    </div>`;
  }

  function render() {
    document.title = `سفارش ${order.order_number} | مدیریت پن استور`;
    document.getElementById('order-title').textContent = `سفارش ${order.order_number}`;
    document.getElementById('order-subtitle').textContent =
      `ثبت‌شده در ${A.formatDate(order.created_at, true)} — ${A.toFa(order.item_count)} قلم کالا`;
    const body = document.getElementById('admin-order-body');
    const options = statusOptions();
    const customer = `${order.user_first_name || ''} ${order.user_last_name || ''}`.trim();

    body.innerHTML = `
      <div class="admin-detail-grid">
        <div style="display:grid;gap:16px">
          <section class="admin-card">
            <div class="admin-card__head">
              <h3>اقلام سفارش</h3>
              <div style="display:flex;gap:6px;flex-wrap:wrap">${A.statusBadge(order.status)}${A.statusBadge(order.payment_status, A.PAYMENT_STATUS)}</div>
            </div>
            <div class="admin-card__body admin-card__body--flush">
              ${order.items.map(itemRow).join('')}
            </div>
            <div class="admin-card__body" style="border-top:1px solid var(--line)">
              <div class="summary-row"><span>جمع کالاها</span><strong>${A.money(order.total_amount)}</strong></div>
              <div class="summary-row"><span>هزینه ارسال</span><strong>${order.shipping_cost === 0 ? 'رایگان' : A.money(order.shipping_cost)}</strong></div>
              <div class="summary-row summary-row--total"><span>مبلغ نهایی</span><strong>${A.money(order.final_amount)}</strong></div>
            </div>
          </section>

          <section class="admin-card">
            <div class="admin-card__head"><h3>تراکنش‌های پرداخت</h3></div>
            <div class="table-wrap">
              <table class="admin-table" style="min-width:560px">
                <thead><tr><th>شناسه تراکنش</th><th>مبلغ</th><th>وضعیت</th><th>کد پیگیری</th><th>تاریخ</th></tr></thead>
                <tbody>
                  ${order.payments.length ? order.payments.map(paymentRow).join('') : '<tr><td colspan="5" class="table-empty">تراکنشی برای این سفارش ثبت نشده است.</td></tr>'}
                </tbody>
              </table>
            </div>
          </section>

          <section class="admin-card">
            <div class="admin-card__head"><h3>تاریخچه وضعیت</h3></div>
            <div class="admin-card__body">
              <div class="timeline">
                ${order.history.map(historyRow).join('')}
              </div>
            </div>
          </section>
        </div>

        <aside style="display:grid;gap:16px">
          ${options ? `<section class="admin-card">
            <div class="admin-card__head"><h3>تغییر وضعیت سفارش</h3></div>
            <form class="admin-card__body" id="status-form" style="display:grid;gap:12px">
              <div class="form-error" id="status-error" role="alert"></div>
              <div class="field">
                <label class="field__label" for="new-status">وضعیت جدید</label>
                <select class="select" id="new-status" required>${options}</select>
              </div>
              <div class="field">
                <label class="field__label" for="status-note">یادداشت (اختیاری)</label>
                <input class="input" id="status-note" maxlength="300" placeholder="مثلاً: تحویل به پست — کد رهگیری…">
              </div>
              <button class="btn btn--brass" type="submit" id="save-status">ثبت تغییر وضعیت</button>
              <p style="font-size:9.5px;color:var(--muted);line-height:1.9">
                تغییر وضعیت در تاریخچه سفارش ثبت می‌شود. برای لغو سفارش پرداخت‌شده، بازگشت وجه باید خارج از سیستم انجام شود.
              </p>
            </form>
          </section>` : `<section class="admin-card">
            <div class="admin-card__body" style="font-size:11px;color:var(--muted);line-height:2">
              این سفارش در وضعیت «${A.escapeHtml((A.ORDER_STATUS[order.status] || {}).label || order.status)}» قرار دارد و تغییر وضعیت بعدی برای آن تعریف نشده است.
            </div>
          </section>`}

          <section class="admin-card">
            <div class="admin-card__head"><h3>اطلاعات مشتری</h3></div>
            <div class="admin-card__body">
              <div class="admin-info-list">
                <div class="admin-info-list__row"><span>نام</span><strong>${A.escapeHtml(customer || '—')}</strong></div>
                <div class="admin-info-list__row"><span>ایمیل</span><strong class="ltr">${A.escapeHtml(order.user_email || '—')}</strong></div>
                <div class="admin-info-list__row"><span>گیرنده</span><strong>${A.escapeHtml(order.recipient_name)}</strong></div>
                <div class="admin-info-list__row"><span>موبایل</span><strong class="ltr">${A.escapeHtml(order.phone)}</strong></div>
                <div class="admin-info-list__row"><span>استان / شهر</span><strong>${A.escapeHtml(order.province)}، ${A.escapeHtml(order.city)}</strong></div>
                <div class="admin-info-list__row"><span>نشانی</span><strong style="max-width:200px">${A.escapeHtml(order.address)}</strong></div>
                <div class="admin-info-list__row"><span>کد پستی</span><strong class="ltr">${A.escapeHtml(order.postal_code)}</strong></div>
                ${order.description ? `<div class="admin-info-list__row"><span>توضیحات</span><strong style="max-width:200px">${A.escapeHtml(order.description)}</strong></div>` : ''}
              </div>
            </div>
          </section>

          <section class="admin-card">
            <div class="admin-card__body" style="font-size:10px;line-height:2;color:var(--muted)">
              ${A.icons.alert} این نسخه دانشگاهی است؛ پرداخت‌ها در درگاه شبیه‌سازی‌شده انجام شده‌اند و اطلاعات کارت بانکی در سیستم وجود ندارد.
            </div>
          </section>
        </aside>
      </div>
    `;

    order.items.forEach(async (item) => {
      try {
        const data = await A.api(`/api/products/${item.product_id}`);
        const img = body.querySelector(`[data-product-image="${item.product_id}"]`);
        if (img && data.product && data.product.image) {
          img.src = data.product.image;
          img.alt = data.product.name;
        }
      } catch {
        /* ignore */
      }
    });

    const form = document.getElementById('status-form');
    if (form) {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const status = document.getElementById('new-status').value;
        const note = document.getElementById('status-note').value.trim();
        const errorBox = document.getElementById('status-error');
        A.hideFormError(errorBox);
        if (status === 'cancelled' && !confirm('این سفارش لغو شود؟ در صورت پرداخت‌شدن، بازگشت وجه باید دستی انجام شود.')) {
          return;
        }
        const btn = document.getElementById('save-status');
        A.setLoading(btn, true, 'در حال ذخیره…');
        try {
          await A.api(`/api/admin/orders/${order.id}/status`, { method: 'PATCH', body: { status, note } });
          A.toast('وضعیت سفارش به‌روزرسانی شد.', 'success');
          await load();
        } catch (error) {
          A.showFormError(errorBox, error.message);
          A.toast(error.message, 'error');
          A.setLoading(btn, false);
        }
      });
    }
  }

  async function load() {
    try {
      const data = await A.api(`/api/admin/orders/${encodeURIComponent(id)}`);
      order = data.order;
      render();
    } catch (error) {
      document.getElementById('admin-order-body').innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">${A.icons.alert}</div>
          <h3>سفارش پیدا نشد</h3>
          <p>${A.escapeHtml(error.message)}</p>
          <a class="btn" href="/admin/orders.html">بازگشت به فهرست سفارش‌ها</a>
        </div>`;
    }
  }

  A.ready.then(() => {
    if (!id) {
      location.replace('/admin/orders.html');
      return;
    }
    return load();
  }).catch(() => {});
})();
