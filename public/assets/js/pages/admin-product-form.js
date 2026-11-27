/* ساخت و ویرایش محصول */
(function () {
  'use strict';
  const A = window.Admin;
  const id = new URLSearchParams(location.search).get('id');
  const isEdit = Boolean(id);
  const form = document.getElementById('product-form');
  const errorBox = document.getElementById('form-error');
  let product = null;

  const $ = (sel) => document.querySelector(sel);
  const OPTION_KIND_LABELS = {
    body_color: 'رنگ بدنه',
    ink_color: 'رنگ جوهر',
    page_count: 'تعداد برگ',
  };
  const OPTION_KIND_ORDER = ['body_color', 'ink_color', 'page_count'];
  let optionGroups = [];

  function normalizeOptionsFromProduct() {
    optionGroups = (product.options || []).map((group) => ({
      name: group.name || '',
      slug: group.slug || '',
      kind: group.kind || 'body_color',
      isRequired: group.is_required === 1,
      values: (group.values || [])
        .filter((value) => value.is_active !== 0)
        .map((value) => ({
          label: value.label || '',
          value: value.value || '',
          colorHex: value.color_hex || '',
          priceDelta: Number(value.price_delta) || 0,
        })),
    }));
  }

  function readOptionGroups() {
    const box = $('#options-editor');
    if (!box) return [];
    return [...box.querySelectorAll('[data-option-group]')].map((groupEl) => {
      const head = groupEl.querySelector('.admin-option-group__head');
      return {
        name: (head.querySelector('[data-field="name"]').value || '').trim(),
        slug: (head.querySelector('[data-field="slug"]').value || '').trim(),
        kind: head.querySelector('[data-field="kind"]').value,
        isRequired: head.querySelector('[data-field="isRequired"]').checked,
        values: [...groupEl.querySelectorAll('[data-value]')].map((valueEl) => ({
          label: (valueEl.querySelector('[data-field="label"]').value || '').trim(),
          value: (valueEl.querySelector('[data-field="value"]').value || '').trim(),
          colorHex: (valueEl.querySelector('[data-field="colorHex"]')?.value || '').trim(),
          priceDelta: Number(valueEl.querySelector('[data-field="priceDelta"]').value) || 0,
        })),
      };
    });
  }

  function optionValueTemplate(value, groupIndex, valueIndex, groupKind) {
    const isColor = groupKind === 'body_color' || groupKind === 'ink_color';
    const labelPlaceholder = groupKind === 'page_count' ? 'برچسب؛ مثلاً ۸۰ برگ' : 'برچسب؛ مثلاً مشکی';
    const valuePlaceholder = groupKind === 'page_count' ? 'slug؛ مثلاً 80' : 'slug؛ اختیاری';
    return `<div class="admin-option-value ${isColor ? '' : 'admin-option-value--no-color'}" data-value data-index="${valueIndex}">
      <input class="input" data-field="label" maxlength="40" placeholder="${labelPlaceholder}" value="${A.escapeHtml(value.label)}" aria-label="برچسب مقدار">
      <input class="input ltr" data-field="value" maxlength="60" placeholder="${valuePlaceholder}" value="${A.escapeHtml(value.value)}" aria-label="شناسه مقدار">
      ${isColor ? `<input class="input ltr" data-field="colorHex" maxlength="7" placeholder="#1b1b1b" value="${A.escapeHtml(value.colorHex)}" aria-label="کد رنگ">` : ''}
      <input class="input" type="number" min="0" step="1000" data-field="priceDelta" placeholder="اختلاف قیمت" value="${Number(value.priceDelta) || 0}" aria-label="اختلاف قیمت">
      <button class="admin-option-value__remove" type="button" data-remove-value="${groupIndex}:${valueIndex}" aria-label="حذف مقدار">×</button>
    </div>`;
  }

  function optionGroupTemplate(group, groupIndex) {
    return `<div class="admin-option-group" data-option-group data-index="${groupIndex}">
      <div class="admin-option-group__head">
        <input class="input" data-field="name" maxlength="40" placeholder="نام گروه؛ مثلاً رنگ بدنه" value="${A.escapeHtml(group.name)}" aria-label="نام گروه گزینه">
        <select class="select" data-field="kind" aria-label="نوع گزینه">
          ${Object.entries(OPTION_KIND_LABELS)
            .map(([kind, label]) => `<option value="${kind}" ${group.kind === kind ? 'selected' : ''}>${label}</option>`)
            .join('')}
        </select>
        <input class="input ltr" data-field="slug" maxlength="60" placeholder="slug؛ اختیاری" value="${A.escapeHtml(group.slug)}" aria-label="شناسه گروه">
        <label class="checkbox"><input type="checkbox" data-field="isRequired" ${group.isRequired ? 'checked' : ''}> <span>الزامی</span></label>
        <button class="btn btn--ghost btn--sm" type="button" data-remove-group="${groupIndex}">حذف گروه</button>
      </div>
      <div class="admin-option-values">
        ${(group.values || []).map((value, valueIndex) => optionValueTemplate(value, groupIndex, valueIndex, group.kind)).join('')}
      </div>
      <button class="btn btn--ghost btn--sm admin-option-group__add" type="button" data-add-value="${groupIndex}">افزودن مقدار</button>
    </div>`;
  }

  function renderOptionsEditor() {
    const box = $('#options-editor');
    if (!box) return;
    if (!optionGroups.length) {
      box.innerHTML = '<div class="admin-options__empty">هنوز گزینه‌ای تعریف نشده است. این محصول بدون گزینه سفارشی فروخته می‌شود.</div>';
      return;
    }
    box.innerHTML = optionGroups.map((group, index) => optionGroupTemplate(group, index)).join('');
  }

  function addOptionGroup() {
    optionGroups = readOptionGroups();
    if (optionGroups.length >= OPTION_KIND_ORDER.length) {
      A.toast('حداکثر یک گروه رنگ بدنه، یک گروه رنگ جوهر و یک گروه تعداد برگ برای هر محصول مجاز است.', 'error');
      return;
    }
    const usedKinds = new Set(optionGroups.map((group) => group.kind));
    const kind = OPTION_KIND_ORDER.find((item) => !usedKinds.has(item));
    optionGroups.push({
      name: OPTION_KIND_LABELS[kind],
      slug: '',
      kind,
      isRequired: true,
      values: [{ label: '', value: '', colorHex: '', priceDelta: 0 }],
    });
    renderOptionsEditor();
  }

  function bindOptionsEditor() {
    $('#add-option-group').addEventListener('click', addOptionGroup);
    const box = $('#options-editor');
    box.addEventListener('click', (event) => {
      const target = event.target.closest('button');
      if (!target) return;

      if (target.hasAttribute('data-remove-group')) {
        optionGroups = readOptionGroups();
        optionGroups.splice(Number(target.getAttribute('data-remove-group')), 1);
        renderOptionsEditor();
        return;
      }

      if (target.hasAttribute('data-add-value')) {
        optionGroups = readOptionGroups();
        const groupIndex = Number(target.getAttribute('data-add-value'));
        optionGroups[groupIndex].values.push({ label: '', value: '', colorHex: '', priceDelta: 0 });
        renderOptionsEditor();
        return;
      }

      if (target.hasAttribute('data-remove-value')) {
        optionGroups = readOptionGroups();
        const [groupIndex, valueIndex] = target
          .getAttribute('data-remove-value')
          .split(':')
          .map(Number);
        if (optionGroups[groupIndex].values.length <= 1) {
          A.toast('هر گروه گزینه باید حداقل یک مقدار داشته باشد.', 'error');
          return;
        }
        optionGroups[groupIndex].values.splice(valueIndex, 1);
        renderOptionsEditor();
      }
    });
  }

  function updatePreview() {
    const name = $('#name').value.trim();
    const price = Number($('#price').value) || 0;
    const brand = $('#brand').value.trim();
    const image = $('#image').value.trim();
    const preview = $('#image-preview');
    if (image) {
      preview.innerHTML = `<img src="${A.escapeHtml(image)}" alt="">`;
      const img = preview.querySelector('img');
      if (img) img.addEventListener('error', () => { img.style.display = 'none'; });
    } else {
      preview.textContent = 'بدون تصویر';
    }
    const card = $('#card-preview');
    if (!name) {
      card.textContent = 'پس از وارد کردن نام و قیمت، پیش‌نمایش اینجا نمایش داده می‌شود.';
      return;
    }
    card.innerHTML = `<div style="border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--paper)">
      ${image ? `<img src="${A.escapeHtml(image)}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;background:var(--cream)">` : ''}
      <div style="padding:10px 12px">
        <div style="font-size:9px;color:var(--muted)">${A.escapeHtml(brand || 'پن استور')}</div>
        <div style="font-size:11.5px;font-weight:700;line-height:1.7;margin:2px 0 6px">${A.escapeHtml(name)}</div>
        <div style="font-size:12px;font-weight:800">${A.money(price)}</div>
      </div>
    </div>`;
  }

  async function loadCategories() {
    const select = $('#categoryId');
    try {
      const data = await A.api('/api/admin/categories');
      select.innerHTML = '<option value="">انتخاب دسته…</option>' +
        (data.categories || [])
          .map((c) => `<option value="${c.id}">${A.escapeHtml(c.name)}</option>`)
          .join('');
      if (product) select.value = String(product.category_id);
    } catch (error) {
      select.innerHTML = '<option value="">دریافت دسته‌ها انجام نشد</option>';
      A.toast(error.message, 'error');
    }
  }

  function fill() {
    $('#name').value = product.name || '';
    $('#slug').value = product.slug || '';
    $('#brand').value = product.brand || '';
    $('#material').value = product.material || '';
    $('#inkColor').value = product.ink_color || '';
    $('#tipSize').value = product.tip_size || '';
    $('#price').value = product.price ?? '';
    $('#stock').value = product.stock ?? 0;
    $('#warrantyMonths').value = product.warranty_months ?? 12;
    $('#description').value = product.description || '';
    $('#image').value = product.image || '';
    const gallery = (product.images || [])
      .map((img) => img.image)
      .filter((img) => img !== product.image);
    $('#images').value = gallery.join('\n');
    $('#isActive').checked = product.is_active === 1;
    $('#isFeatured').checked = product.is_featured === 1;
    normalizeOptionsFromProduct();
    renderOptionsEditor();
    $('#form-title').textContent = `ویرایش محصول: ${product.name}`;
    $('#form-subtitle').textContent = `شناسه محصول: PEN-${String(product.id).padStart(4, '0')}`;
    $('#form-mode').textContent = 'ویرایش';
    $('#delete-product').hidden = false;
    updatePreview();
  }

  async function upload(file) {
    const formData = new FormData();
    formData.append('image', file);
    const label = document.querySelector('.file-btn span');
    label.textContent = 'در حال بارگذاری…';
    try {
      const data = await A.api('/api/admin/upload', { method: 'POST', body: formData });
      $('#image').value = data.url;
      updatePreview();
      A.toast('تصویر بارگذاری شد.', 'success');
    } catch (error) {
      A.toast(error.message, 'error');
    } finally {
      label.textContent = 'بارگذاری فایل تصویر (JPG/PNG/WebP، حداکثر ۳ مگابایت)';
    }
  }

  async function submit(event) {
    event.preventDefault();
    A.setLoading($('#save-product'), true, 'در حال ذخیره…');
    A.hideFormError(errorBox);
    const payload = {
      name: $('#name').value.trim(),
      categoryId: Number($('#categoryId').value),
      description: $('#description').value.trim(),
      price: Number($('#price').value),
      stock: Number($('#stock').value),
      image: $('#image').value.trim(),
      brand: $('#brand').value.trim(),
      material: $('#material').value.trim(),
      inkColor: $('#inkColor').value.trim(),
      tipSize: $('#tipSize').value.trim(),
      warrantyMonths: Number($('#warrantyMonths').value) || 0,
      isActive: $('#isActive').checked,
      isFeatured: $('#isFeatured').checked,
      slug: $('#slug').value.trim(),
      images: $('#images').value.split('\n').map((s) => s.trim()).filter(Boolean),
      options: readOptionGroups(),
    };
    try {
      if (isEdit) {
        await A.api(`/api/admin/products/${id}`, { method: 'PUT', body: payload });
        A.flash('محصول با موفقیت به‌روزرسانی شد.');
      } else {
        await A.api('/api/admin/products', { method: 'POST', body: payload });
        A.flash('محصول جدید ایجاد شد.');
      }
      location.href = '/admin/products.html';
    } catch (error) {
      A.setLoading($('#save-product'), false);
      if (error.details && error.details.length) {
        A.showFormError(errorBox, error.details.map((d) => d.message).join(' — '));
      } else {
        A.showFormError(errorBox, error.message);
      }
      A.toast(error.message, 'error');
    }
  }

  async function init() {
    if (isEdit) {
      try {
        const data = await A.api(`/api/admin/products/${id}`);
        product = data.product;
      } catch (error) {
        A.toast(error.message, 'error');
        location.href = '/admin/products.html';
        return;
      }
    }
    await loadCategories();
    if (product) fill();
    else {
      renderOptionsEditor();
      updatePreview();
    }
    bindOptionsEditor();

    $('#image').addEventListener('input', updatePreview);
    $('#name').addEventListener('input', updatePreview);
    $('#price').addEventListener('input', updatePreview);
    $('#brand').addEventListener('input', updatePreview);
    $('#image-file').addEventListener('change', (event) => {
      const file = event.target.files && event.target.files[0];
      if (file) upload(file);
    });
    form.addEventListener('submit', submit);

    const deleteBtn = $('#delete-product');
    if (deleteBtn && isEdit) {
      deleteBtn.addEventListener('click', async () => {
        if (!(await A.confirmDelete('این محصول حذف شود؟ اگر در سفارشی استفاده شده باشد فقط غیرفعال می‌شود.'))) return;
        try {
          const result = await A.api(`/api/admin/products/${id}`, { method: 'DELETE' });
          A.flash(result.message || 'محصول حذف شد.');
          location.href = '/admin/products.html';
        } catch (error) {
          A.toast(error.message, 'error');
        }
      });
    }
  }

  A.ready.then(init).catch(() => {});
})();
