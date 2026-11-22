/* Order detail + tracking */
(function () {
  'use strict';
  const P = window.PenStore;
  const number = P.query('number');
  let order = null;

  function historyLabel(status) {
    const item = P.ORDER_STATUS[status];
    return item ? item.label : status;
  }

  function renderMain() {
    const canPay = order.status === 'pending_payment' && order.payment_status !== 'paid';
    const canCancel = order.status === 'pending_payment';
    const tracking = (order.history || []).find((h) => h.status === 'shipped');
    const main = document.getElementById('order-main');
    main.innerHTML = `
      <div class="info-card">
        <div class="order-detail__head" style="margin:0;padding:0;border:0">
          <div>
            <div class="order-detail__date">شماره سفارش</div>
            <div class="order-detail__number">${P.escapeHtml(order.order_number)}</div>
            <div class="order-detail__date">ثبت‌شده در ${P.formatDate(order.created_at, true)}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${P.statusBadge(order.status)}
            ${P.statusBadge(order.payment_status, P.PAYMENT_STATUS)}
          </div>
        </div>
      </div>

      ${tracking ? `<div class="info-card" style="background:var(--cream)">
        <h3>${P.icon('truck')} اطلاعات ارسال</h3>
        <div class="info-list">
          <div class="info-list__row"><span>وضعیت</span><strong>${P.escapeHtml(tracking.note || 'سفارش تحویل پست شده است.')}</strong></div>
          <div class="info-list__row"><span>تاریخ ارسال</span><strong>${P.formatDate(tracking.created_at, true)}</strong></div>
        </div>
      </div>` : ''}

      <div class="order-items" style="margin-bottom:18px">
        <div class="order-items__head">اقلام سفارش (${P.toFa(order.items.length)} ردیف)</div>
        ${order.items
          .map(
            (item) => `
            <div class="order-item">
              <img src="${P.escapeHtml(item.product_image || '/assets/images/products/parker-jotter-steel.webp')}" alt="" width="52" height="52" loading="lazy" data-product-image="${item.product_id}">
              <div class="order-item__info">
                <strong>${P.escapeHtml(item.product_name)}</strong>
                ${item.options_text ? `<span class="order-item__options">${P.escapeHtml(item.options_text)}</span>` : ''}
                <span>${P.toFa(item.quantity)} عدد × ${P.money(item.unit_price)}</span>
              </div>
              <div class="order-item__total">${P.money(item.subtotal)}</div>
            </div>`
          )
          .join('')}
      </div>

      <div class="info-card">
        <h3>${P.icon('box')} تاریخچه وضعیت</h3>
        <div class="timeline">
          ${(order.history || [])
            .map((h, index) => {
              const isLast = index === (order.history || []).length - 1;
              return `<div class="timeline__item ${isLast ? 'is-current' : 'is-done'}">
                <span class="timeline__dot">${P.icon(isLast ? 'clock' : 'check')}</span>
                <div class="timeline__body">
                  <strong>${P.escapeHtml(historyLabel(h.status))}</strong>
                  <span>${P.formatDate(h.created_at, true)}</span>
                  ${h.note ? `<p>${P.escapeHtml(h.note)}</p>` : ''}
                </div>
              </div>`;
            })
            .join('')}
        </div>
      </div>

      <div class="info-card">
        <h3>${P.icon('card')} خلاصه مالی</h3>
        <div class="summary-row"><span>جمع کالاها</span><strong>${P.money(order.total_amount)}</strong></div>
        <div class="summary-row"><span>هزینه ارسال</span><strong>${order.shipping_cost === 0 ? 'رایگان' : P.money(order.shipping_cost)}</strong></div>
        <div class="summary-row summary-row--total"><span>مبلغ نهایی</span><strong>${P.money(order.final_amount)}</strong></div>
      </div>

      ${canPay || canCancel ? `<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">
        ${canPay ? `<button class="btn btn--brass btn--lg" type="button" id="pay-order" style="flex:1;min-width:200px">پرداخت سفارش ${P.icon('arrow')}</button>` : ''}
        ${canCancel ? `<button class="btn btn--danger" type="button" id="cancel-order">لغو سفارش</button>` : ''}
      </div>` : ''}
    `;

    // تصویر محصول از API جزئیات (items فقط نام و قیمت تاریخی دارند)
    order.items.forEach(async (item) => {
      try {
        const data = await P.api(`/api/products/${item.product_id}`);
        const img = main.querySelector(`[data-product-image="${item.product_id}"]`);
        if (img && data.product && data.product.image) {
          img.src = data.product.image;
          img.alt = data.product.name;
        }
      } catch {
        /* ignore */
      }
    });

    const payBtn = document.getElementById('pay-order');
    if (payBtn) {
      payBtn.addEventListener('click', async () => {
        P.setLoading(payBtn, true, 'در حال انتقال به درگاه…');
        try {
          const data = await P.api('/api/payments/request', { method: 'POST', body: { orderId: order.id } });
          location.href = data.paymentUrl;
        } catch (error) {
          P.toast(error.message, 'error');
          P.setLoading(payBtn, false);
        }
      });
    }
    const cancelBtn = document.getElementById('cancel-order');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', async () => {
        if (!confirm('این سفارش لغو شود؟ موجودی رزروشده آزاد می‌شود.')) return;
        P.setLoading(cancelBtn, true, 'در حال لغو…');
        try {
          await P.api(`/api/orders/${order.id}/cancel`, { method: 'POST' });
          P.toast('سفارش لغو شد.', 'success');
          await load();
        } catch (error) {
          P.toast(error.message, 'error');
          P.setLoading(cancelBtn, false);
        }
      });
    }
  }

  function renderSide() {
    const side = document.getElementById('order-side');
    const payment = (order.payments || [])[0];
    side.innerHTML = `
      <div class="info-card">
        <h3>${P.icon('pin')} آدرس تحویل</h3>
        <div class="info-list">
          <div class="info-list__row"><span>گیرنده</span><strong>${P.escapeHtml(order.recipient_name)}</strong></div>
          <div class="info-list__row"><span>موبایل</span><strong class="ltr">${P.escapeHtml(order.phone)}</strong></div>
          <div class="info-list__row"><span>استان / شهر</span><strong>${P.escapeHtml(order.province)}، ${P.escapeHtml(order.city)}</strong></div>
          <div class="info-list__row"><span>نشانی</span><strong style="max-width:220px">${P.escapeHtml(order.address)}</strong></div>
          <div class="info-list__row"><span>کد پستی</span><strong class="ltr">${P.escapeHtml(order.postal_code)}</strong></div>
          ${order.description ? `<div class="info-list__row"><span>توضیحات</span><strong style="max-width:220px">${P.escapeHtml(order.description)}</strong></div>` : ''}
        </div>
      </div>

      <div class="info-card">
        <h3>${P.icon('card')} اطلاعات پرداخت</h3>
        ${payment ? `<div class="info-list">
          <div class="info-list__row"><span>وضعیت</span><strong>${P.statusBadge(payment.status, P.PAYMENT_STATUS)}</strong></div>
          <div class="info-list__row"><span>مبلغ</span><strong>${P.money(payment.amount)}</strong></div>
          <div class="info-list__row"><span>درگاه</span><strong>آزمایشی پن استور</strong></div>
          <div class="info-list__row"><span>شناسه تراکنش</span><strong class="ltr" style="font-size:9.5px">${P.escapeHtml(payment.authority)}</strong></div>
          ${payment.reference_id ? `<div class="info-list__row"><span>کد پیگیری</span><strong class="ltr">${P.escapeHtml(payment.reference_id)}</strong></div>` : ''}
          <div class="info-list__row"><span>تاریخ</span><strong>${P.formatDate(payment.created_at, true)}</strong></div>
        </div>` : `<p style="font-size:11.5px;color:var(--muted)">هنوز تراکنشی برای این سفارش ثبت نشده است.</p>`}
        <div style="margin-top:14px;padding:9px 11px;background:var(--cream);border-radius:9px;font-size:10px;line-height:1.9;color:var(--muted)">
          ${P.icon('shield')} این پرداخت در یک درگاه شبیه‌سازی‌شده انجام شده و هیچ داده کارت بانکی ذخیره نمی‌شود.
        </div>
      </div>

      <div class="info-card">
        <h3>${P.icon('user')} پشتیبانی</h3>
        <p style="font-size:11.5px;color:var(--muted);line-height:2">برای هر سؤال درباره این سفارش، شماره سفارش را در تماس با پشتیبانی اعلام کنید.</p>
        <div class="info-list" style="margin-top:10px">
          <div class="info-list__row"><span>تلفن</span><strong class="ltr">۰۲۱-۹۱۰۰۲۲۳۳</strong></div>
          <div class="info-list__row"><span>ایمیل</span><strong class="ltr" style="font-size:10px">support@penstore.ir</strong></div>
        </div>
      </div>
    `;
  }

  async function load() {
    try {
      const data = await P.api(`/api/orders/${encodeURIComponent(number)}`);
      order = data.order;
      document.title = `سفارش ${order.order_number} | پن استور`;
      renderMain();
      renderSide();
    } catch (error) {
      document.getElementById('order-detail').innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <div class="empty-state__icon">${P.icon('box')}</div>
          <h3>سفارش پیدا نشد</h3>
          <p>${P.escapeHtml(error.message)}</p>
          <a class="btn btn--outline" href="/account.html">بازگشت به حساب</a>
        </div>`;
    }
  }

  async function init() {
    await P.ready;
    if (!P.state.user) {
      location.replace('/login.html?next=' + encodeURIComponent(location.pathname + location.search));
      return;
    }
    if (!number) {
      document.getElementById('order-detail').innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <div class="empty-state__icon">${P.icon('search')}</div>
          <h3>شماره سفارش مشخص نیست</h3>
          <p>از صفحه حساب کاربری، سفارش موردنظر را انتخاب کنید.</p>
          <a class="btn" href="/account.html">سفارش‌های من</a>
        </div>`;
      return;
    }
    await load();
  }

  init();
})();
