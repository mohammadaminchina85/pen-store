/* Payment result page */
(function () {
  'use strict';
  const P = window.PenStore;
  const status = P.query('status') || 'unknown';
  const orderNumber = P.query('order') || '';
  const refFromQuery = P.query('ref') || '';
  const card = document.getElementById('result-card');

  const MAP = {
    success: {
      tone: 'success',
      title: 'پرداخت با موفقیت انجام شد',
      text: 'سفارش شما ثبت و پرداخت آن تأیید شد. موجودی محصولات به‌صورت نهایی از انبار کسر شد و سفارش برای آماده‌سازی در صف قرار گرفت.',
      icon: '<path d="m5 12 4.5 4.5L19 7"/>',
    },
    'already-paid': {
      tone: 'success',
      title: 'این سفارش قبلاً پرداخت شده است',
      text: 'تراکنش شما پیش‌تر با موفقیت تأیید شده و موجودی فقط یک بار کسر شده است. نیازی به پرداخت دوباره نیست.',
      icon: '<path d="m5 12 4.5 4.5L19 7"/>',
    },
    'already-processed': {
      tone: 'success',
      title: 'این تراکنش قبلاً پردازش شده است',
      text: 'سرور این تراکنش را قبلاً ثبت کرده است؛ عملیات تکراری انجام نشد و موجودی تغییر نکرد.',
      icon: '<path d="m5 12 4.5 4.5L19 7"/>',
    },
    failed: {
      tone: 'danger',
      title: 'پرداخت انجام نشد',
      text: 'تراکنش ناموفق بود و مبلغی از حساب شما کسر نشده است. موجودی رزروشده سفارش آزاد شد و می‌توانید دوباره تلاش کنید.',
      icon: '<path d="m6 6 12 12M18 6 6 18"/>',
    },
    cancelled: {
      tone: 'danger',
      title: 'پرداخت لغو شد',
      text: 'شما پرداخت را لغو کردید. سفارش لغو و موجودی رزروشده آزاد شد. در صورت تمایل می‌توانید سفارش جدیدی ثبت کنید.',
      icon: '<path d="m6 6 12 12M18 6 6 18"/>',
    },
    'payment-failed': {
      tone: 'danger',
      title: 'تأیید پرداخت انجام نشد',
      text: 'پرداخت در درگاه اعلام موفقیت کرد اما تأیید نهایی سمت سرور انجام نشد. اگر مبلغی کسر شده باشد، طبق رویه بانکی بازگردانده می‌شود.',
      icon: '<path d="m12 3 9 17H3L12 3Z"/><path d="M12 9v5M12 17.5v.5"/>',
    },
  };

  function view(config, details, actions) {
    card.innerHTML = `
      <div class="result-icon result-icon--${config.tone}">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${config.icon}</svg>
      </div>
      <h1>${P.escapeHtml(config.title)}</h1>
      <p>${P.escapeHtml(config.text)}</p>
      ${details ? `<div class="result-details">${details}</div>` : ''}
      <div class="result-actions">${actions}</div>
      <p class="result-note">این تراکنش در «درگاه آزمایشی پن استور» انجام شده و به بانک واقعی متصل نیست.</p>
    `;
  }

  function detailRow(label, value, ltr) {
    return `<div class="result-details__row"><span>${P.escapeHtml(label)}</span><strong class="${ltr ? 'ltr' : ''}">${value}</strong></div>`;
  }

  async function init() {
    const config = MAP[status] || {
      tone: 'warning',
      title: 'وضعیت پرداخت نامشخص است',
      text: 'نتیجه تراکنش در آدرس صفحه مشخص نشده است. وضعیت سفارش را از حساب کاربری بررسی کنید.',
      icon: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/>',
    };

    let order = null;
    if (orderNumber) {
      try {
        const data = await P.api(`/api/orders/${encodeURIComponent(orderNumber)}`);
        order = data.order;
      } catch {
        /* order may belong to a guest session or user may be logged out */
      }
    }

    let details = '';
    if (orderNumber) {
      details += detailRow('شماره سفارش', P.escapeHtml(orderNumber), true);
    }
    if (order) {
      details += detailRow('مبلغ', P.money(order.final_amount));
      details += detailRow('وضعیت سفارش', P.statusBadge(order.status));
      const payment = (order.payments || []).find((p) => p.status === 'paid') || (order.payments || [])[0];
      if (payment && payment.reference_id) {
        details += detailRow('کد پیگیری پرداخت', P.escapeHtml(payment.reference_id), true);
      }
      details += detailRow('تاریخ', P.formatDate(order.created_at, true));
    } else if (refFromQuery) {
      details += detailRow('کد پیگیری پرداخت', P.escapeHtml(refFromQuery), true);
    }

    const canRetry = order && order.status === 'pending_payment' && order.payment_status !== 'paid';
    const actions = [];
    if (order) {
      actions.push(`<a class="btn btn--brass" href="/order.html?number=${encodeURIComponent(order.order_number)}">مشاهده سفارش</a>`);
    }
    if (canRetry) {
      actions.push('<button class="btn btn--outline" type="button" id="retry-payment">تلاش دوباره برای پرداخت</button>');
    }
    actions.push('<a class="btn btn--ghost" href="/shop.html">ادامه خرید</a>');
    if (!P.state.user) {
      actions.push('<a class="btn btn--ghost" href="/login.html?next=%2Faccount.html">ورود به حساب</a>');
    }

    view(config, details, actions.join(''));

    const retry = document.getElementById('retry-payment');
    if (retry && order) {
      retry.addEventListener('click', async () => {
        P.setLoading(retry, true, 'در حال انتقال…');
        try {
          const data = await P.api('/api/payments/request', { method: 'POST', body: { orderId: order.id } });
          location.href = data.paymentUrl;
        } catch (error) {
          P.toast(error.message, 'error');
          P.setLoading(retry, false);
        }
      });
    }
  }

  P.ready.then(init);
})();
