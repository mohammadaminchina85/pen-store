/* کنترل موجودی انبار */
(function () {
  'use strict';
  const A = window.Admin;
  let items = [];
  let view = 'all';
  let search = '';

  function filtered() {
    return items.filter((p) => {
      if (search && !(`${p.name} ${p.category_name}`.toLowerCase().includes(search.toLowerCase()))) return false;
      if (view === 'low' && !(p.available > 0 && p.available <= 5)) return false;
      if (view === 'out' && p.available > 0) return false;
      return true;
    });
  }

  function stockPill(available) {
    if (available <= 0) return `<span class="stock-pill stock-pill--out">ناموجود</span>`;
    if (available <= 5) return `<span class="stock-pill stock-pill--low">${A.toFa(available)} عدد — کم</span>`;
    return `<span class="stock-pill stock-pill--ok">${A.toFa(available)} عدد</span>`;
  }

  function row(p) {
    return `<tr data-row="${p.id}">
      <td>
        <div class="admin-table__product">
          <span style="width:40px;height:40px;border-radius:7px;background:var(--cream);border:1px solid var(--line);display:grid;place-items:center;color:var(--brass-dark);flex:none">${A.icons.box}</span>
          <div><strong>${A.escapeHtml(p.name)}</strong><span>PEN-${String(p.id).padStart(4, '0')}</span></div>
        </div>
      </td>
      <td>${A.escapeHtml(p.category_name)}</td>
      <td><strong style="font-size:11.5px">${A.toFa(p.stock)}</strong></td>
      <td>${A.toFa(p.reserved)}</td>
      <td>${stockPill(p.available)}</td>
      <td>${p.is_active ? '<span class="badge badge--success">فعال</span>' : '<span class="badge badge--neutral">غیرفعال</span>'}</td>
      <td>
        <div style="display:flex;align-items:center;gap:6px">
          <input class="stock-input" type="number" min="${p.reserved}" step="1" value="${p.stock}" aria-label="موجودی ${A.escapeHtml(p.name)}" data-stock="${p.id}">
          <button class="btn btn--sm" type="button" data-save="${p.id}">ذخیره</button>
        </div>
      </td>
    </tr>`;
  }

  function render() {
    const tbody = document.getElementById('inventory-table');
    const rows = filtered();
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="table-empty">محصولی با این فیلتر پیدا نشد.</td></tr>';
      return;
    }
    tbody.innerHTML = rows.map(row).join('');
    tbody.querySelectorAll('[data-save]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-save');
        const input = tbody.querySelector(`[data-stock="${id}"]`);
        const stock = Number(input.value);
        const product = items.find((p) => String(p.id) === String(id));
        if (!Number.isInteger(stock) || stock < 0) {
          A.toast('موجودی باید عدد صحیح و نامنفی باشد.', 'error');
          return;
        }
        if (product && stock < product.reserved) {
          A.toast(`موجودی نمی‌تواند کمتر از تعداد رزروشده (${A.toFa(product.reserved)}) باشد.`, 'error');
          return;
        }
        A.setLoading(btn, true, '…');
        try {
          await A.api(`/api/admin/inventory/${id}`, { method: 'PATCH', body: { stock } });
          A.toast('موجودی به‌روزرسانی شد.', 'success');
          await load();
        } catch (error) {
          A.toast(error.message, 'error');
          A.setLoading(btn, false);
        }
      });
    });
  }

  async function load() {
    try {
      const data = await A.api('/api/admin/inventory');
      items = data.items || [];
      const s = data.summary;
      document.getElementById('inventory-summary').innerHTML = `
        <div class="inventory-summary__item"><strong>${A.toFa(s.totalStock)}</strong><span>کل موجودی انبار (عدد)</span></div>
        <div class="inventory-summary__item"><strong>${A.toFa(s.totalReserved)}</strong><span>رزروشده برای سفارش‌ها</span></div>
        <div class="inventory-summary__item"><strong style="color:var(--warning)">${A.toFa(s.lowStock)}</strong><span>محصول کم‌موجود</span></div>
        <div class="inventory-summary__item"><strong style="color:var(--danger)">${A.toFa(s.outOfStock)}</strong><span>محصول ناموجود</span></div>
      `;
      render();
    } catch (error) {
      document.getElementById('inventory-table').innerHTML = `<tr><td colspan="7" class="table-empty">${A.escapeHtml(error.message)}</td></tr>`;
    }
  }

  function init() {
    document.getElementById('f-q').addEventListener('input', A.debounce((event) => {
      search = event.target.value.trim();
      render();
    }, 200));
    document.getElementById('f-view').addEventListener('change', (event) => {
      view = event.target.value;
      render();
    });
    return load();
  }

  A.ready.then(init).catch(() => {});
})();
