/* صفحه سبد خرید */
(function () {
  'use strict';
  const P = window.PenStore;
  const itemsBox = document.getElementById('cart-items');
  const summaryBox = document.getElementById('summary-body');
  const countEl = document.getElementById('cart-items-count');
  const clearBtn = document.getElementById('clear-cart');
  let cart = null;

  function itemHTML(item) {
    const image = item.image || '/assets/images/products/parker-jotter-steel.webp';
    const unitPrice = item.unit_price != null ? item.unit_price : item.price;
    const options = item.options || [];
    const optionsHTML = options.length
      ? `<div class="cart-item__options">${options
          .map(
            (option) => `<span class="cart-item__option">${
              option.color_hex
                ? `<i class="cart-item__swatch" style="--swatch:${P.escapeHtml(option.color_hex)}"></i>`
                : ''
            }${P.escapeHtml(option.option_name)}: ${P.escapeHtml(option.value_label)}${
              option.price_delta ? ` <small>+ ${P.toFa(option.price_delta)}</small>` : ''
            }</span>`
          )
          .join('')}</div>`
      : '';
    return `
      <div class="cart-item" data-item="${item.id}">
        <a class="cart-item__media" href="/product.html?id=${encodeURIComponent(item.product_id)}">
          <img src="${P.escapeHtml(image)}" alt="${P.escapeHtml(item.name)}" width="96" height="96" loading="lazy">
        </a>
        <div class="cart-item__info">
          <div class="cart-item__brand">${P.escapeHtml(item.category_name || '')}</div>
          <div class="cart-item__name"><a href="/product.html?id=${encodeURIComponent(item.product_id)}">${P.escapeHtml(item.name)}</a></div>
          ${optionsHTML}
          <div class="cart-item__meta">
            <span>قیمت واحد: ${P.money(unitPrice)}</span>
            ${!item.is_active ? '<span class="stock-warn">غیرفعال شده</span>' : item.available < item.quantity ? `<span class="stock-warn">فقط ${P.toFa(Math.max(0, item.available))} عدد موجود است</span>` : `<span>موجودی: ${P.toFa(item.available)} عدد</span>`}
          </div>
        </div>
        <div class="cart-item__controls">
          <div class="qty" aria-label="تعداد ${P.escapeHtml(item.name)}">
            <button type="button" data-cart-qty="minus" data-id="${item.id}" aria-label="کاهش تعداد">${P.icon('minus')}</button>
            <input type="number" value="${item.quantity}" min="1" max="10" readonly aria-label="تعداد">
            <button type="button" data-cart-qty="plus" data-id="${item.id}" aria-label="افزایش تعداد" ${item.quantity >= 10 ? 'disabled' : ''}>${P.icon('plus')}</button>
          </div>
          <div class="cart-item__line">
            <strong>${P.money(item.lineTotal)}</strong>
            <span>${P.toFa(item.quantity)} عدد</span>
          </div>
          <button class="cart-item__remove" type="button" data-remove-item="${item.id}" aria-label="حذف ${P.escapeHtml(item.name)} از سبد">${P.icon('trash')}</button>
        </div>
      </div>
    `;
  }

  function renderSummary() {
    if (!cart) return;
    const percent = cart.freeShippingThreshold
      ? Math.min(100, Math.round((cart.subtotal / cart.freeShippingThreshold) * 100))
      : 100;
    summaryBox.innerHTML = `
      <div class="summary-row"><span>تعداد اقلام</span><strong>${P.toFa(cart.itemCount)} عدد</strong></div>
      <div class="summary-row"><span>جمع کالاها</span><strong>${P.money(cart.subtotal)}</strong></div>
      <div class="summary-row ${cart.shippingCost === 0 ? 'summary-row--success' : ''}">
        <span>هزینه ارسال</span>
        <strong>${cart.shippingCost === 0 ? 'رایگان' : P.money(cart.shippingCost)}</strong>
      </div>
      <div class="shipping-progress">
        <div class="shipping-progress__text">
          ${cart.freeShipping
            ? '🎉 ارسال سفارش شما رایگان است.'
            : `${P.money(cart.remainingForFreeShipping)} تا ارسال رایگان باقی مانده است.`}
        </div>
        <div class="shipping-progress__bar"><div class="shipping-progress__fill" style="width:${percent}%"></div></div>
      </div>
      <div class="summary-row summary-row--total"><span>مبلغ قابل پرداخت</span><strong>${P.money(cart.finalAmount)}</strong></div>
      <a class="btn btn--brass btn--block btn--lg" href="/checkout.html" id="checkout-link">تکمیل خرید ${P.icon('arrow')}</a>
      <div class="cart-summary__secure">${P.icon('shield')} پرداخت امن از طریق درگاه آزمایشی پن استور</div>
      <p class="cart-note">قیمت‌ها و موجودی هنگام ثبت سفارش در سرور دوباره بررسی می‌شوند. اطلاعات کارت بانکی هرگز در این فروشگاه ذخیره نمی‌شود.</p>
    `;
    const checkoutLink = document.getElementById('checkout-link');
    if (!P.state.user) {
      checkoutLink.href = '/login.html?next=' + encodeURIComponent('/checkout.html');
    }
  }

  function render() {
    if (!cart) return;
    countEl.textContent = cart.items.length ? `${P.toFa(cart.items.length)} نوع کالا` : '';
    clearBtn.hidden = cart.items.length === 0;
    if (cart.items.length === 0) {
      itemsBox.innerHTML = `
        <div class="empty-state" style="border:0;padding:56px 24px">
          <div class="empty-state__icon">${P.icon('cart')}</div>
          <h3>سبد خرید شما خالی است</h3>
          <p>هنوز قلمی انتخاب نکرده‌اید. از فروشگاه، قلم مورد علاقه خود را به سبد اضافه کنید.</p>
          <a class="btn btn--brass" href="/shop.html">شروع خرید</a>
        </div>`;
      summaryBox.innerHTML = `
        <div style="text-align:center;padding:20px 0 8px;color:var(--muted);font-size:12px">
          ${P.icon('cart')}
          <p style="margin-top:8px">با افزودن محصول، خلاصه سفارش نمایش داده می‌شود.</p>
        </div>`;
      P.updateCartBadge(0);
      return;
    }
    itemsBox.innerHTML = cart.items.map(itemHTML).join('');
    renderSummary();
    P.updateCartBadge(cart.itemCount);
    bindItems();
  }

  async function refresh() {
    try {
      const data = await P.api('/api/cart');
      cart = data.cart;
      render();
    } catch (error) {
      P.toast(error.message, 'error');
    }
  }

  function bindItems() {
    itemsBox.querySelectorAll('[data-cart-qty]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        const dir = btn.getAttribute('data-cart-qty');
        const item = cart.items.find((i) => String(i.id) === String(id));
        if (!item) return;
        const next = item.quantity + (dir === 'plus' ? 1 : -1);
        if (next < 1) return;
        btn.disabled = true;
        try {
          const data = await P.api(`/api/cart/items/${id}`, { method: 'PATCH', body: { quantity: next } });
          cart = data.cart;
          render();
        } catch (error) {
          P.toast(error.message, 'error');
          btn.disabled = false;
        }
      });
    });
    itemsBox.querySelectorAll('[data-remove-item]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-remove-item');
        btn.disabled = true;
        try {
          const data = await P.api(`/api/cart/items/${id}`, { method: 'DELETE' });
          cart = data.cart;
          render();
          P.toast('محصول از سبد حذف شد.', 'success');
        } catch (error) {
          P.toast(error.message, 'error');
          btn.disabled = false;
        }
      });
    });
  }

  clearBtn.addEventListener('click', async () => {
    if (!cart || cart.items.length === 0) return;
    if (!confirm('همه اقلام سبد خرید حذف شوند؟')) return;
    clearBtn.disabled = true;
    try {
      for (const item of cart.items) {
        await P.api(`/api/cart/items/${item.id}`, { method: 'DELETE' });
      }
      await refresh();
      P.toast('سبد خرید خالی شد.', 'success');
    } catch (error) {
      P.toast(error.message, 'error');
    } finally {
      clearBtn.disabled = false;
    }
  });

  refresh();
})();
