/* Sandbox payment gateway (standalone) */
(function () {
  'use strict';
  const P = window.PenStore;
  const authority = P.query('authority');
  const body = document.getElementById('gateway-body');

  function errorView(message) {
    body.innerHTML = `
      <div class="gateway__status">
        <div style="width:64px;height:64px;border-radius:50%;background:#fbecea;color:#a9433b;display:grid;place-items:center;margin:0 auto 16px">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m6 6 12 12M18 6 6 18"/></svg>
        </div>
        <h2 style="font-size:16px;margin-bottom:6px;color:#222">تراکنش قابل نمایش نیست</h2>
        <p style="font-size:12px;color:#888;margin-bottom:18px">${P.escapeHtml(message)}</p>
        <a class="btn" href="/cart.html">بازگشت به فروشگاه</a>
      </div>`;
  }

  async function pay(result) {
    const buttons = body.querySelectorAll('button[data-result]');
    buttons.forEach((b) => (b.disabled = true));
    const clicked = body.querySelector(`[data-result="${result}"]`);
    if (clicked) P.setLoading(clicked, true, 'در حال پردازش…');
    try {
      const data = await P.api('/api/payments/callback', {
        method: 'POST',
        body: { authority, result },
      });
      const outcome = data.outcome;
      const orderNumber = outcome.orderNumber || '';
      const params = new URLSearchParams();
      params.set('status', outcome.outcome);
      if (orderNumber) params.set('order', orderNumber);
      if (outcome.referenceId) params.set('ref', outcome.referenceId);
      if (outcome.error) params.set('error', outcome.error);
      location.href = `/payment-result.html?${params.toString()}`;
    } catch (error) {
      buttons.forEach((b) => (b.disabled = false));
      if (clicked) P.setLoading(clicked, false);
      P.toast(error.message, 'error');
    }
  }

  function render(payment) {
    if (payment.status === 'paid') {
      body.innerHTML = `
        <div class="gateway__status">
          <div style="width:64px;height:64px;border-radius:50%;background:#e8f2ec;color:#2f7254;display:grid;place-items:center;margin:0 auto 16px">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m5 12 4.5 4.5L19 7"/></svg>
          </div>
          <h2 style="font-size:16px;margin-bottom:6px;color:#222">این تراکنش قبلاً پرداخت شده است</h2>
          <p style="font-size:12px;color:#888;margin-bottom:18px">شماره سفارش: <span class="ltr" style="direction:ltr;display:inline-block">${P.escapeHtml(payment.orderNumber)}</span></p>
          <a class="btn" href="/payment-result.html?status=already-paid&order=${encodeURIComponent(payment.orderNumber)}">مشاهده نتیجه</a>
        </div>`;
      return;
    }
    if (payment.status !== 'pending') {
      body.innerHTML = `
        <div class="gateway__status">
          <div style="width:64px;height:64px;border-radius:50%;background:#fbf1dc;color:#9a6a1f;display:grid;place-items:center;margin:0 auto 16px">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/></svg>
          </div>
          <h2 style="font-size:16px;margin-bottom:6px;color:#222">این تراکنش در وضعیت «${P.escapeHtml(payment.status)}» است</h2>
          <p style="font-size:12px;color:#888;margin-bottom:18px">امکان پرداخت مجدد از این صفحه وجود ندارد.</p>
          <a class="btn" href="/account.html">سفارش‌های من</a>
        </div>`;
      return;
    }

    body.innerHTML = `
      <div class="gateway__body">
        <div class="gateway__info">
          <h2>اطلاعات تراکنش</h2>
          <div class="gateway__amount">${P.toFa(payment.amount)} <small>تومان</small></div>
          <div class="gateway__rows">
            <div class="gateway__row"><span>شماره سفارش</span><strong class="ltr">${P.escapeHtml(payment.orderNumber)}</strong></div>
            <div class="gateway__row"><span>شناسه تراکنش</span><strong class="ltr" style="font-size:10px">${P.escapeHtml(payment.authority)}</strong></div>
            <div class="gateway__row"><span>زمان ایجاد</span><strong>${P.formatDate(payment.createdAt, true)}</strong></div>
            <div class="gateway__row"><span>درگاه</span><strong>Sandbox Gateway</strong></div>
          </div>
        </div>

        <div class="gateway__actions">
          <h2>تأیید پرداخت آزمایشی</h2>
          <p>یکی از نتایج زیر را انتخاب کنید تا رفتار درگاه در سناریوهای مختلف بررسی شود.</p>

          <div class="gateway__card-mock" aria-hidden="true">
            <div class="gateway__card-mock-row"><span class="chip"></span><span>SANDBOX CARD</span></div>
            <div class="gateway__card-mock-row"><strong>4242 •••• •••• 1234</strong></div>
            <div class="gateway__card-mock-row"><span>PEN STORE TEST</span><span>۱۲/۳۰</span></div>
          </div>

          <button class="btn btn--brass btn--block" type="button" data-result="success">پرداخت موفق (شبیه‌سازی)</button>
          <button class="btn btn--outline btn--block" type="button" data-result="failed">پرداخت ناموفق (شبیه‌سازی)</button>
          <button class="btn btn--ghost btn--block" type="button" data-result="cancel">لغو پرداخت و بازگشت</button>

          <p style="font-size:10px;color:#999;text-align:center;margin-top:12px">
            هیچ فیلد کارت بانکی در این صفحه وجود ندارد؛ دکمه‌ها فقط نتیجه تراکنش را به سرور اعلام می‌کنند.
          </p>
        </div>
      </div>
    `;
    body.querySelectorAll('[data-result]').forEach((btn) => {
      btn.addEventListener('click', () => pay(btn.getAttribute('data-result')));
    });
  }

  async function init() {
    if (!authority) {
      errorView('شناسه تراکنش (authority) در آدرس وجود ندارد.');
      return;
    }
    try {
      const data = await P.api(`/api/payments/sandbox/${encodeURIComponent(authority)}`);
      render(data.payment);
    } catch (error) {
      errorView(error.message);
    }
  }

  init();
})();
