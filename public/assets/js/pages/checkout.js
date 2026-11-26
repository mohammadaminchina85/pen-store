/* صفحه تسویه‌حساب */
(function () {
  'use strict';
  const P = window.PenStore;
  const provinces = [
    'آذربایجان شرقی', 'آذربایجان غربی', 'اردبیل', 'اصفهان', 'البرز', 'ایلام', 'بوشهر',
    'تهران', 'چهارمحال و بختیاری', 'خراسان جنوبی', 'خراسان رضوی', 'خراسان شمالی', 'خوزستان',
    'زنجان', 'سمنان', 'سیستان و بلوچستان', 'فارس', 'قزوین', 'قم', 'کردستان', 'کرمان',
    'کرمانشاه', 'کهگیلویه و بویراحمد', 'گلستان', 'گیلان', 'لرستان', 'مازندران', 'مرکزی',
    'هرمزگان', 'همدان', 'یزد',
  ];
  const form = document.getElementById('checkout-form');
  const errorBox = document.getElementById('checkout-error');
  const submitBtn = document.getElementById('submit-order');
  let cart = null;
  let createdOrder = null;

  function fillProvinces() {
    const select = document.getElementById('province');
    select.insertAdjacentHTML(
      'beforeend',
      provinces.map((p) => `<option value="${P.escapeHtml(p)}">${P.escapeHtml(p)}</option>`).join('')
    );
  }

  function renderSummary() {
    const itemsBox = document.getElementById('summary-items');
    const totalsBox = document.getElementById('summary-totals');
    if (!cart || cart.items.length === 0) {
      itemsBox.innerHTML = '<p class="muted" style="font-size:12px">سبد خرید خالی است.</p>';
      totalsBox.innerHTML = '';
      return;
    }
    itemsBox.innerHTML = cart.items
      .map((item) => {
        const unitPrice = item.unit_price != null ? item.unit_price : item.price;
        const optionsText = (item.options || [])
          .map((option) => `${option.option_name}: ${option.value_label}`)
          .join('، ');
        return `
        <div class="order-summary__item">
          <img src="${P.escapeHtml(item.image)}" alt="${P.escapeHtml(item.name)}" width="46" height="46" loading="lazy">
          <div>
            <strong>${P.escapeHtml(item.name)}</strong>
            ${optionsText ? `<span class="order-summary__options">${P.escapeHtml(optionsText)}</span>` : ''}
            <span>${P.toFa(item.quantity)} × ${P.money(unitPrice)}</span>
          </div>
          <b>${P.money(item.lineTotal)}</b>
        </div>`;
      })
      .join('');
    totalsBox.innerHTML = `
      <div class="summary-row"><span>جمع کالاها</span><strong>${P.money(cart.subtotal)}</strong></div>
      <div class="summary-row ${cart.shippingCost === 0 ? 'summary-row--success' : ''}"><span>هزینه ارسال</span><strong>${cart.shippingCost === 0 ? 'رایگان' : P.money(cart.shippingCost)}</strong></div>
      <div class="summary-row summary-row--total"><span>مبلغ نهایی</span><strong>${P.money(cart.finalAmount)}</strong></div>
      <div style="margin-top:8px;padding:9px 11px;background:var(--cream);border-radius:9px;font-size:10px;color:var(--muted);line-height:1.9">
        ${P.toFa(cart.itemCount)} قلم در ${P.toFa(cart.items.length)} ردیف سفارش
      </div>
    `;
  }

  function clearErrors() {
    P.hideFormError(errorBox);
    document.querySelectorAll('[data-error-for]').forEach((el) => {
      el.classList.remove('is-visible');
      el.textContent = '';
    });
    document.querySelectorAll('#checkout-form .input, #checkout-form .select, #checkout-form .textarea').forEach((el) => {
      el.removeAttribute('aria-invalid');
    });
  }

  function setFieldError(field, message) {
    const el = document.querySelector(`[data-error-for="${field}"]`);
    if (el) {
      el.textContent = message;
      el.classList.add('is-visible');
    }
    const input = document.getElementById(field);
    if (input) input.setAttribute('aria-invalid', 'true');
  }

  function values() {
    return {
      recipientName: document.getElementById('recipientName').value.trim(),
      phone: P.toEnglishDigits(document.getElementById('phone').value.trim()),
      email: document.getElementById('email').value.trim().toLowerCase(),
      province: document.getElementById('province').value,
      city: document.getElementById('city').value.trim(),
      address: document.getElementById('address').value.trim(),
      postalCode: P.toEnglishDigits(document.getElementById('postalCode').value.trim()),
      description: document.getElementById('description').value.trim(),
    };
  }

  function validate(data) {
    const errors = [];
    if (data.recipientName.length < 3) errors.push(['recipientName', 'نام گیرنده را کامل وارد کنید.']);
    if (!/^09\d{9}$/.test(data.phone)) errors.push(['phone', 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.']);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.push(['email', 'ایمیل معتبر نیست.']);
    if (!data.province) errors.push(['province', 'استان را انتخاب کنید.']);
    if (data.city.length < 2) errors.push(['city', 'نام شهر را وارد کنید.']);
    if (data.address.length < 10) errors.push(['address', 'نشانی کامل را وارد کنید (حداقل ۱۰ کاراکتر).']);
    if (!/^\d{10}$/.test(data.postalCode)) errors.push(['postalCode', 'کد پستی باید دقیقاً ۱۰ رقم باشد.']);
    return errors;
  }

  async function submit(event) {
    event.preventDefault();
    if (!cart || cart.items.length === 0) {
      P.toast('سبد خرید شما خالی است.', 'error');
      return;
    }
    clearErrors();
    const data = values();
    const errors = validate(data);
    if (errors.length) {
      errors.forEach(([field, message]) => setFieldError(field, message));
      P.showFormError(errorBox, 'لطفاً خطاهای مشخص‌شده را برطرف کنید.');
      const first = document.getElementById(errors[0][0]);
      if (first) {
        first.focus();
        first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    P.setLoading(submitBtn, true, 'در حال ثبت سفارش…');
    try {
      const orderData = await P.api('/api/orders', { method: 'POST', body: data });
      createdOrder = orderData.order;
      P.updateCartBadge(0);
      P.setLoading(submitBtn, true, 'در حال انتقال به درگاه…');
      try {
        const pay = await P.api('/api/payments/request', {
          method: 'POST',
          body: { orderId: createdOrder.id },
        });
        location.href = pay.paymentUrl;
      } catch (payError) {
        P.toast('سفارش ثبت شد اما انتقال به درگاه انجام نشد. از صفحه سفارش دوباره تلاش کنید.', 'error');
        setTimeout(() => {
          location.href = `/order.html?number=${encodeURIComponent(createdOrder.order_number)}`;
        }, 900);
      }
    } catch (error) {
      P.setLoading(submitBtn, false);
      if (createdOrder) {
        location.href = `/order.html?number=${encodeURIComponent(createdOrder.order_number)}`;
        return;
      }
      if (error.details && error.details.length) {
        error.details.forEach((d) => setFieldError(d.field, d.message));
        P.showFormError(errorBox, 'برخی فیلدها نیاز به اصلاح دارند.');
      } else {
        P.showFormError(errorBox, error.message);
      }
      if (error.status === 401) {
        setTimeout(() => {
          location.href = '/login.html?next=' + encodeURIComponent('/checkout.html');
        }, 900);
      }
    }
  }

  async function init() {
    await P.ready;
    if (!P.state.user) {
      location.replace('/login.html?next=' + encodeURIComponent('/checkout.html'));
      return;
    }
    fillProvinces();
    const user = P.state.user;
    document.getElementById('recipientName').value = `${user.first_name} ${user.last_name}`;
    document.getElementById('phone').value = user.phone || '';
    document.getElementById('email').value = user.email || '';

    try {
      const data = await P.api('/api/cart');
      cart = data.cart;
      if (!cart.items.length) {
        document.getElementById('checkout-layout').innerHTML = `
          <div class="empty-state" style="grid-column:1/-1">
            <div class="empty-state__icon">${P.icon('cart')}</div>
            <h3>سبد خرید شما خالی است</h3>
            <p>برای تکمیل خرید ابتدا محصولی به سبد اضافه کنید.</p>
            <a class="btn btn--brass" href="/shop.html">رفتن به فروشگاه</a>
          </div>`;
        return;
      }
      renderSummary();
      form.addEventListener('submit', submit);
    } catch (error) {
      P.toast(error.message, 'error');
    }
  }

  init();
})();
