/* صفحه جزئیات محصول */
(function () {
  'use strict';
  const P = window.PenStore;
  const id = P.query('id');
  let product = null;
  let quantity = 1;
  let selectedOptions = new Map();

  function setMeta() {
    document.title = `${product.name} | پن استور`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', product.description.slice(0, 160));
    const crumb = document.getElementById('breadcrumb-name');
    if (crumb) crumb.textContent = product.name;
  }

  function renderGallery() {
    const images = product.images && product.images.length ? product.images : [{ image: product.image, alt: product.name }];
    const main = document.getElementById('gallery-main');
    const thumbs = document.getElementById('gallery-thumbs');
    main.classList.remove('skeleton');
    main.innerHTML = `<img src="${P.escapeHtml(images[0].image)}" alt="${P.escapeHtml(images[0].alt || product.name)}" width="700" height="700" fetchpriority="high">`;
    if (images.length <= 1) {
      thumbs.innerHTML = '';
      return;
    }
    thumbs.innerHTML = images
      .map(
        (img, index) => `
        <button type="button" class="product-gallery__thumb ${index === 0 ? 'is-active' : ''}" data-thumb="${index}" aria-label="تصویر ${P.toFa(index + 1)}">
          <img src="${P.escapeHtml(img.image)}" alt="${P.escapeHtml(img.alt || product.name)}" loading="lazy" width="78" height="78">
        </button>`
      )
      .join('');
    thumbs.querySelectorAll('[data-thumb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const index = Number(btn.getAttribute('data-thumb'));
        const img = images[index];
        main.querySelector('img').src = img.image;
        main.querySelector('img').alt = img.alt || product.name;
        thumbs.querySelectorAll('[data-thumb]').forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });
  }

  function selectedPriceDelta() {
    let delta = 0;
    for (const option of product.options || []) {
      const selectedId = selectedOptions.get(option.id);
      const value = (option.values || []).find((item) => item.id === selectedId);
      if (value) delta += Number(value.price_delta) || 0;
    }
    return delta;
  }

  function selectedOptionIds() {
    return [...selectedOptions.values()].filter(Boolean);
  }

  function optionValueHTML(option, value, selectedId) {
    const checked = value ? value.id === selectedId : !selectedId;
    const label = value ? value.label : 'بدون ترجیح';
    const hex = value && value.color_hex ? value.color_hex : '';
    const delta = value ? Number(value.price_delta) || 0 : 0;
    const countClass = option.kind === 'page_count' ? 'option-swatch--count' : '';
    return `
      <label class="option-swatch ${countClass} ${checked ? 'is-selected' : ''} ${value ? '' : 'option-swatch--none'}" style="--swatch:${P.escapeHtml(hex || '#d9d2c3')}">
        <input class="option-swatch__input" type="radio" name="product-option-${option.id}" value="${value ? value.id : ''}" ${checked ? 'checked' : ''}>
        ${value && hex ? '<span class="option-swatch__dot" aria-hidden="true"></span>' : ''}
        <span class="option-swatch__text">
          ${P.escapeHtml(label)}
          ${delta ? `<small>+ ${P.toFa(delta)} تومان</small>` : ''}
        </span>
      </label>`;
  }

  function renderOptionsHTML() {
    if (!product.options || product.options.length === 0) return '';
    return `
      <div class="product-options" id="product-options">
        ${product.options
          .map((option) => {
            const selectedId = selectedOptions.get(option.id);
            const selectedValue = (option.values || []).find((value) => value.id === selectedId);
            return `
              <div class="product-option" data-option-group="${option.id}">
                <div class="product-option__head">
                  <span class="product-option__label">
                    ${P.escapeHtml(option.name)}
                    ${option.is_required === 1 ? '<span class="req">*</span>' : '<small>(اختیاری)</small>'}
                  </span>
                  <span class="product-option__selected" data-option-selected="${option.id}">
                    ${selectedValue ? P.escapeHtml(selectedValue.label) : 'بدون انتخاب'}
                  </span>
                </div>
                <div class="product-option__values" role="radiogroup" aria-label="${P.escapeHtml(option.name)}">
                  ${(option.values || []).map((value) => optionValueHTML(option, value, selectedId)).join('')}
                  ${option.is_required === 1 ? '' : optionValueHTML(option, null, selectedId)}
                </div>
              </div>`;
          })
          .join('')}
      </div>`;
  }

  function updatePriceDisplay() {
    const priceEl = document.getElementById('product-price');
    const noteEl = document.getElementById('product-price-note');
    if (!priceEl) return;
    const delta = selectedPriceDelta();
    priceEl.innerHTML = `${P.toFa(product.price + delta)} <small>تومان</small>`;
    if (noteEl) {
      noteEl.textContent = delta
        ? `شامل ${P.toFa(delta)} تومان برای گزینه‌های انتخاب‌شده`
        : 'قیمت شامل مالیات و بسته‌بندی است.';
    }
  }

  function bindOptions() {
    const box = document.getElementById('product-options');
    if (!box) return;
    box.addEventListener('change', (event) => {
      const input = event.target.closest('input[type="radio"]');
      if (!input) return;
      const group = input.closest('[data-option-group]');
      const optionId = Number(group.getAttribute('data-option-group'));
      if (input.value) selectedOptions.set(optionId, Number(input.value));
      else selectedOptions.delete(optionId);

      group.querySelectorAll('.option-swatch').forEach((label) => {
        const radio = label.querySelector('input[type="radio"]');
        label.classList.toggle('is-selected', Boolean(radio && radio.checked));
      });
      const option = (product.options || []).find((item) => item.id === optionId);
      const selectedValue = option
        ? (option.values || []).find((value) => value.id === selectedOptions.get(optionId))
        : null;
      const selectedLabel = group.querySelector('[data-option-selected]');
      if (selectedLabel) selectedLabel.textContent = selectedValue ? selectedValue.label : 'بدون انتخاب';
      updatePriceDisplay();
    });
    updatePriceDisplay();
  }

  function renderInfo() {
    const available = Number(product.available != null ? product.available : product.stock - product.reserved);
    const out = available <= 0;
    const specs = [];
    if (product.material) specs.push({ label: 'جنس بدنه', value: product.material });
    if (product.ink_color) specs.push({ label: 'رنگ جوهر', value: product.ink_color });
    if (product.tip_size) specs.push({ label: 'سایز نوک', value: product.tip_size });
    specs.push({
      label: 'ضمانت',
      value: product.warranty_months ? `${P.toFa(product.warranty_months)} ماه` : 'ندارد',
    });
    const specItems = specs
      .map(
        (item) =>
          `<div class="product-specs__item"><span>${item.label}</span><strong>${P.escapeHtml(item.value)}</strong></div>`
      )
      .join('');
    const info = document.getElementById('product-info');
    info.innerHTML = `
      <div class="product-info__brand">
        <span>${P.escapeHtml(product.brand || 'پن استور')}</span>
        <span style="width:4px;height:4px;border-radius:50%;background:var(--line-strong)"></span>
        <span style="color:var(--muted)">${P.escapeHtml(product.category_name)}</span>
      </div>
      <h1>${P.escapeHtml(product.name)}</h1>
      <div class="product-info__meta">
        <span class="product-info__rating">${P.icon('star')} ${P.toFa(product.sold_count || 0)} خرید موفق</span>
        <span>کد محصول: <span class="ltr">PEN-${String(product.id).padStart(4, '0')}</span></span>
        <span>${product.warranty_months ? `${P.toFa(product.warranty_months)} ماه ضمانت` : 'بدون ضمانت'}</span>
      </div>
      <div class="product-info__price-row">
        <div>
          <div class="product-info__price" id="product-price">${P.toFa(product.price)} <small>تومان</small></div>
          <div class="product-info__warranty" id="product-price-note">${P.icon('shield')} قیمت شامل مالیات و بسته‌بندی است.</div>
        </div>
        <div>
          ${out ? '<span class="badge badge--danger">ناموجود</span>' : available <= 3 ? `<span class="badge badge--warning">تنها ${P.toFa(available)} عدد در انبار</span>` : '<span class="badge badge--success">موجود در انبار</span>'}
        </div>
      </div>
      <p class="product-info__desc">${P.escapeHtml(product.description)}</p>
      ${renderOptionsHTML()}
      <div class="product-specs">
        ${specItems}
      </div>
      <div class="buy-box">
        <div class="buy-box__row">
          <div class="qty" aria-label="تعداد">
            <button type="button" data-qty="minus" aria-label="کاهش تعداد" ${out ? 'disabled' : ''}>${P.icon('minus')}</button>
            <input type="number" id="qty-input" value="1" min="1" max="${Math.max(1, Math.min(10, available))}" readonly aria-label="تعداد محصول">
            <button type="button" data-qty="plus" aria-label="افزایش تعداد" ${out ? 'disabled' : ''}>${P.icon('plus')}</button>
          </div>
          <button class="btn btn--lg" type="button" id="add-to-cart" ${out ? 'disabled' : ''}>
            ${P.icon('cart')} افزودن به سبد خرید
          </button>
        </div>
        <div class="buy-box__row" style="margin-top:10px">
          <button class="btn btn--outline btn--block" type="button" id="buy-now" ${out ? 'disabled' : ''}>خرید سریع</button>
        </div>
        <div class="buy-box__note">
          ${P.icon('check')} ارسال رایگان برای سفارش‌های بالای ${P.toFa(2000000)} تومان
        </div>
      </div>
      <div class="product-trust">
        <div class="product-trust__item">${P.icon('shield')}<span>ضمانت اصالت<br>کالای اورجینال</span></div>
        <div class="product-trust__item">${P.icon('truck')}<span>ارسال سریع<br>بسته‌بندی ایمن</span></div>
        <div class="product-trust__item">${P.icon('refresh')}<span>۷ روز ضمانت<br>بازگشت کالا</span></div>
      </div>
    `;
    bindOptions();
    bindBuyBox(available);
    renderTabs();
  }

  function renderTabs() {
    const desc = document.getElementById('tab-desc');
    const specs = document.getElementById('tab-specs');
    desc.innerHTML = `
      <h3>درباره ${P.escapeHtml(product.name)}</h3>
      <p>${P.escapeHtml(product.description)}</p>
      <h3>تجربه نوشتن</h3>
      <p>این محصول برای استفاده روزمره و طولانی‌مدت انتخاب شده است. وزن متعادل، جنس بدنه و کیفیت نوک آن با استانداردهای پن استور برای یک تجربه نوشتن روان هماهنگ است.</p>
      <ul>
        <li>مناسب استفاده روزمره، محل کار و هدیه</li>
        <li>بسته‌بندی ایمن و ارسال با ضمانت سلامت کالا</li>
        <li>پشتیبانی از طریق حساب کاربری و پیگیری سفارش</li>
      </ul>
    `;
    specs.innerHTML = `
      <table style="width:100%;border-collapse:collapse;font-size:13px">
        <tbody>
          <tr><td style="padding:10px 0;color:var(--muted);width:40%">برند</td><td style="padding:10px 0;font-weight:600">${P.escapeHtml(product.brand || '—')}</td></tr>
          <tr><td style="padding:10px 0;color:var(--muted)">دسته‌بندی</td><td style="padding:10px 0;font-weight:600">${P.escapeHtml(product.category_name)}</td></tr>
          <tr><td style="padding:10px 0;color:var(--muted)">جنس بدنه</td><td style="padding:10px 0;font-weight:600">${P.escapeHtml(product.material || '—')}</td></tr>
          ${product.ink_color ? `<tr><td style="padding:10px 0;color:var(--muted)">رنگ جوهر</td><td style="padding:10px 0;font-weight:600">${P.escapeHtml(product.ink_color)}</td></tr>` : ''}
          ${product.tip_size ? `<tr><td style="padding:10px 0;color:var(--muted)">سایز نوک</td><td style="padding:10px 0;font-weight:600">${P.escapeHtml(product.tip_size)}</td></tr>` : ''}
          ${(product.options || [])
            .map(
              (option) =>
                `<tr><td style="padding:10px 0;color:var(--muted)">${P.escapeHtml(option.name)}</td><td style="padding:10px 0;font-weight:600">${(option.values || []).map((value) => P.escapeHtml(value.label)).join('، ') || '—'}</td></tr>`
            )
            .join('')}
          <tr><td style="padding:10px 0;color:var(--muted)">مدت ضمانت</td><td style="padding:10px 0;font-weight:600">${product.warranty_months ? `${P.toFa(product.warranty_months)} ماه` : 'ندارد'}</td></tr>
        </tbody>
      </table>
    `;
    document.getElementById('product-sections').hidden = false;
  }

  function bindTabs() {
    const tabs = document.querySelectorAll('[data-tab]');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => {
          t.classList.toggle('is-active', t === tab);
          t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
        });
        ['desc', 'specs', 'ship'].forEach((key) => {
          const panel = document.getElementById(`tab-${key}`);
          if (panel) panel.hidden = key !== tab.getAttribute('data-tab');
        });
      });
    });
  }

  function bindBuyBox(available) {
    const input = document.getElementById('qty-input');
    const max = Math.max(1, Math.min(10, available));
    document.querySelectorAll('[data-qty]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dir = btn.getAttribute('data-qty');
        quantity = Math.max(1, Math.min(max, quantity + (dir === 'plus' ? 1 : -1)));
        input.value = quantity;
      });
    });
    const addBtn = document.getElementById('add-to-cart');
    const buyBtn = document.getElementById('buy-now');

    async function add(goCheckout) {
      const missing = (product.options || []).find(
        (option) => option.is_required === 1 && !selectedOptions.has(option.id)
      );
      if (missing) {
        P.toast(`انتخاب «${missing.name}» الزامی است.`, 'error');
        return;
      }
      if (goCheckout) P.setLoading(buyBtn, true, 'در حال انتقال…');
      else P.setLoading(addBtn, true, 'در حال افزودن…');
      try {
        const data = await P.api('/api/cart/items', {
          method: 'POST',
          body: { productId: product.id, quantity, optionValueIds: selectedOptionIds() },
        });
        P.updateCartBadge(data.cart.itemCount);
        if (goCheckout) {
          location.href = '/checkout.html';
          return;
        }
        P.toast('محصول به سبد خرید اضافه شد.', 'success');
      } catch (error) {
        P.toast(error.message, 'error');
      } finally {
        if (goCheckout) P.setLoading(buyBtn, false);
        else P.setLoading(addBtn, false);
      }
    }

    addBtn.addEventListener('click', () => add(false));
    buyBtn.addEventListener('click', () => add(true));
  }

  function renderSimilar() {
    const section = document.getElementById('similar-section');
    const grid = document.getElementById('similar-grid');
    if (!product.similar || product.similar.length === 0) {
      section.hidden = true;
      return;
    }
    P.renderProducts(grid, product.similar);
    section.hidden = false;
  }

  async function load() {
    if (!id) {
      document.getElementById('product-info').innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">${P.icon('search')}</div>
          <h3>محصولی انتخاب نشده است</h3>
          <p>برای مشاهده جزئیات، یکی از محصولات فروشگاه را انتخاب کنید.</p>
          <a class="btn" href="/shop.html">رفتن به فروشگاه</a>
        </div>`;
      return;
    }
    try {
      const data = await P.api(`/api/products/${encodeURIComponent(id)}`);
      product = data.product;
      selectedOptions = new Map();
      for (const option of product.options || []) {
        if (option.is_required === 1 && option.values && option.values.length) {
          selectedOptions.set(option.id, option.values[0].id);
        }
      }
      setMeta();
      renderGallery();
      renderInfo();
      renderSimilar();
      bindTabs();
    } catch (error) {
      document.getElementById('product-layout').innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <div class="empty-state__icon">${P.icon('close')}</div>
          <h3>محصول پیدا نشد</h3>
          <p>${P.escapeHtml(error.message)}</p>
          <a class="btn" href="/shop.html">بازگشت به فروشگاه</a>
        </div>`;
    }
  }

  load();
})();
