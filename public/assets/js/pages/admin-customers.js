/* فهرست مشتریان در پنل */
(function () {
  'use strict';
  const A = window.Admin;
  let customers = [];
  let search = '';
  let sort = 'newest';

  function filtered() {
    const rows = customers.filter((c) => {
      if (!search) return true;
      const haystack = `${c.first_name} ${c.last_name} ${c.email} ${c.phone}`.toLowerCase();
      return haystack.includes(search.toLowerCase());
    });
    if (sort === 'spent') rows.sort((a, b) => b.total_spent - a.total_spent);
    else if (sort === 'orders') rows.sort((a, b) => b.order_count - a.order_count);
    return rows;
  }

  function row(c) {
    const initials = `${(c.first_name || '').charAt(0)}${(c.last_name || '').charAt(0)}`;
    return `<tr>
      <td>
        <div class="admin-table__product">
          <span style="width:36px;height:36px;border-radius:50%;background:var(--ink);color:var(--brass-2);display:grid;place-items:center;font-size:11px;font-weight:800;flex:none">${A.escapeHtml(initials)}</span>
          <div><strong>${A.escapeHtml(c.first_name + ' ' + c.last_name)}</strong><span>شناسه ${A.toFa(c.id)}</span></div>
        </div>
      </td>
      <td><span class="ltr" style="font-size:10px">${A.escapeHtml(c.email)}</span></td>
      <td><span class="ltr" style="font-size:10.5px">${A.escapeHtml(c.phone || '—')}</span></td>
      <td><span class="badge badge--neutral">${A.toFa(c.order_count)} سفارش</span></td>
      <td style="white-space:nowrap"><strong style="font-size:11px">${A.money(c.total_spent)}</strong></td>
      <td style="font-size:10px;color:var(--muted);white-space:nowrap">${A.formatDate(c.created_at)}</td>
      <td>
        <div class="table-actions">
          <a class="icon-btn" href="/admin/orders.html?q=${encodeURIComponent(c.email)}" aria-label="سفارش‌های مشتری">${A.icons.receipt}</a>
        </div>
      </td>
    </tr>`;
  }

  function render() {
    const tbody = document.getElementById('customers-table');
    const rows = filtered();
    tbody.innerHTML = rows.length
      ? rows.map(row).join('')
      : '<tr><td colspan="7" class="table-empty">مشتری‌ای با این مشخصات پیدا نشد.</td></tr>';
    document.getElementById('customers-count').innerHTML = `<span>${A.toFa(rows.length)} مشتری</span>`;
  }

  async function load() {
    try {
      const data = await A.api('/api/admin/customers');
      customers = data.customers || [];
      render();
    } catch (error) {
      document.getElementById('customers-table').innerHTML = `<tr><td colspan="7" class="table-empty">${A.escapeHtml(error.message)}</td></tr>`;
    }
  }

  function init() {
    document.getElementById('f-q').addEventListener('input', A.debounce((event) => {
      search = event.target.value.trim();
      render();
    }, 200));
    document.getElementById('f-sort').addEventListener('change', (event) => {
      sort = event.target.value;
      render();
    });
    return load();
  }

  A.ready.then(init).catch(() => {});
})();
