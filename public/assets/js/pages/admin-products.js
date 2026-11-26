/* فهرست محصولات مدیریت */
(function () {
  'use strict';
  const A = window.Admin;
  const params = new URLSearchParams(location.search);
  const state = {
    q: params.get('q') || '',
    categoryId: params.get('categoryId') || '',
    lowStock: params.get('lowStock') === '5',
    page: Math.max(1, parseInt(params.get('page') || '1', 10) || 1),
  };

  function url(overrides) {
    const merged = Object.assign({}, state, overrides || {});
    const sp = new URLSearchParams();
    if (merged.q) sp.set('q', merged.q);
    if (merged.categoryId) sp.set('categoryId', merged.categoryId);
    if (merged.lowStock) sp.set('lowStock', '5');
    if (merged.page > 1) sp.set('page', String(merged.page));
    return `/admin/products.html${sp.toString() ? '?' + sp.toString() : ''}`;
  }

  function row(p) {
    const available = p.available != null ? p.available : p.stock - p.reserved;
    const stockClass = available <= 0 ? 'stock-pill--out' : available <= 5 ? 'stock-pill--low' : 'stock-pill--ok';
    return `<tr>
      <td>
        <div class="admin-table__product">
          <img src="${A.escapeHtml(p.image)}" alt="" width="40" height="40" loading="lazy">
          <div><strong>${A.escapeHtml(p.name)}</strong><span>${A.escapeHtml(p.brand || '—')} · PEN-${String(p.id).padStart(4, '0')}</span></div>
        </div>
      </td>
      <td>${A.escapeHtml(p.category_name)}</td>
      <td>${A.money(p.price)}</td>
      <td>${A.toFa(p.stock)}</td>
      <td>${A.toFa(p.reserved)}</td>
      <td><span class="stock-pill ${stockClass}">${A.toFa(available)} عدد</span></td>
      <td>
        ${p.is_active ? '<span class="badge badge--success">فعال</span>' : '<span class="badge badge--neutral">غیرفعال</span>'}
        ${p.is_featured ? '<span class="badge badge--brass">منتخب</span>' : ''}
      </td>
      <td>
        <div class="table-actions">
          <a class="icon-btn" href="/product.html?id=${p.id}" target="_blank" rel="noopener" aria-label="مشاهده در سایت">${A.icons.eye}</a>
          <a class="icon-btn" href="/admin/product-form.html?id=${p.id}" aria-label="ویرایش">${A.icons.edit}</a>
          <button class="icon-btn danger" type="button" data-delete="${p.id}" data-name="${A.escapeHtml(p.name)}" aria-label="حذف">${A.icons.trash}</button>
        </div>
      </td>
    </tr>`;
  }

  async function loadCategories() {
    try {
      const data = await A.api('/api/admin/categories');
      const select = document.getElementById('f-category');
      (data.categories || []).forEach((c) => {
        const option = document.createElement('option');
        option.value = c.id;
        option.textContent = c.name;
        if (String(c.id) === String(state.categoryId)) option.selected = true;
        select.appendChild(option);
      });
    } catch {
      /* ignore */
    }
  }

  function bindDelete() {
    document.querySelectorAll('[data-delete]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-delete');
        const name = btn.getAttribute('data-name');
        if (!(await A.confirmDelete(`محصول «${name}» حذف شود؟ اگر در سفارشی استفاده شده باشد، فقط غیرفعال می‌شود.`))) return;
        try {
          const result = await A.api(`/api/admin/products/${id}`, { method: 'DELETE' });
          A.toast(result.message || 'محصول حذف شد.', 'success');
          load();
        } catch (error) {
          A.toast(error.message, 'error');
        }
      });
    });
  }

  async function load() {
    const tbody = document.getElementById('products-table');
    tbody.innerHTML = '<tr><td colspan="8"><div class="skeleton" style="height:120px"></div></td></tr>';
    try {
      const sp = new URLSearchParams();
      if (state.q) sp.set('q', state.q);
      if (state.categoryId) sp.set('categoryId', state.categoryId);
      if (state.lowStock) sp.set('lowStock', '5');
      sp.set('page', String(state.page));
      sp.set('limit', '20');
      const data = await A.api(`/api/admin/products?${sp.toString()}`);
      if (!data.items.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="table-empty">محصولی با این فیلترها پیدا نشد.</td></tr>';
      } else {
        tbody.innerHTML = data.items.map(row).join('');
        bindDelete();
      }
      document.getElementById('products-pagination').innerHTML = A.tablePagination(data, (p) => url({ page: p }));
    } catch (error) {
      tbody.innerHTML = `<tr><td colspan="8" class="table-empty">${A.escapeHtml(error.message)}</td></tr>`;
    }
  }

  async function init() {
    document.getElementById('f-q').value = state.q;
    document.getElementById('f-lowstock').checked = state.lowStock;
    await loadCategories();
    document.getElementById('products-filter').addEventListener('submit', (event) => {
      event.preventDefault();
      const sp = new URLSearchParams();
      const q = document.getElementById('f-q').value.trim();
      const categoryId = document.getElementById('f-category').value;
      const lowStock = document.getElementById('f-lowstock').checked;
      if (q) sp.set('q', q);
      if (categoryId) sp.set('categoryId', categoryId);
      if (lowStock) sp.set('lowStock', '5');
      location.href = `/admin/products.html${sp.toString() ? '?' + sp.toString() : ''}`;
    });
    await load();
  }

  A.ready.then(init).catch(() => {});
})();
