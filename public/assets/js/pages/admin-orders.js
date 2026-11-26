/* فهرست سفارش‌های مدیریت */
(function () {
  'use strict';
  const A = window.Admin;
  const params = new URLSearchParams(location.search);
  const state = {
    q: params.get('q') || '',
    status: params.get('status') || '',
    paymentStatus: params.get('paymentStatus') || '',
    page: Math.max(1, parseInt(params.get('page') || '1', 10) || 1),
  };

  function url(overrides) {
    const merged = Object.assign({}, state, overrides || {});
    const sp = new URLSearchParams();
    if (merged.q) sp.set('q', merged.q);
    if (merged.status) sp.set('status', merged.status);
    if (merged.paymentStatus) sp.set('paymentStatus', merged.paymentStatus);
    if (merged.page > 1) sp.set('page', String(merged.page));
    return `/admin/orders.html${sp.toString() ? '?' + sp.toString() : ''}`;
  }

  function row(o) {
    const customer = `${o.user_first_name || ''} ${o.user_last_name || ''}`.trim() || o.user_email || '—';
    return `<tr>
      <td><a class="ltr" href="/admin/order.html?id=${o.id}" style="font-weight:700;color:var(--brass-dark)">${A.escapeHtml(o.order_number)}</a></td>
      <td>
        <strong style="font-size:11px;display:block">${A.escapeHtml(customer)}</strong>
        <span class="ltr" style="font-size:9.5px;color:var(--muted)">${A.escapeHtml(o.user_email || '')}</span>
      </td>
      <td>
        <strong style="font-size:11px;display:block">${A.escapeHtml(o.recipient_name)}</strong>
        <span class="ltr" style="font-size:9.5px;color:var(--muted)">${A.escapeHtml(o.phone)}</span>
      </td>
      <td>
        <strong style="font-size:11px;white-space:nowrap">${A.money(o.final_amount)}</strong>
        <span style="display:block;font-size:9px;color:var(--muted)">${A.toFa(o.item_count)} قلم</span>
      </td>
      <td>${A.statusBadge(o.payment_status, A.PAYMENT_STATUS)}</td>
      <td>${A.statusBadge(o.status)}</td>
      <td style="font-size:10px;color:var(--muted);white-space:nowrap">${A.formatDate(o.created_at)}</td>
      <td>
        <div class="table-actions">
          <a class="icon-btn" href="/admin/order.html?id=${o.id}" aria-label="جزئیات سفارش">${A.icons.eye}</a>
        </div>
      </td>
    </tr>`;
  }

  async function load() {
    const tbody = document.getElementById('orders-table');
    tbody.innerHTML = '<tr><td colspan="8"><div class="skeleton" style="height:120px"></div></td></tr>';
    try {
      const sp = new URLSearchParams();
      if (state.q) sp.set('q', state.q);
      if (state.status) sp.set('status', state.status);
      if (state.paymentStatus) sp.set('paymentStatus', state.paymentStatus);
      sp.set('page', String(state.page));
      sp.set('limit', '15');
      const data = await A.api(`/api/admin/orders?${sp.toString()}`);
      if (!data.items.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="table-empty">سفارشی با این فیلترها پیدا نشد.</td></tr>';
      } else {
        tbody.innerHTML = data.items.map(row).join('');
      }
      document.getElementById('orders-pagination').innerHTML = A.tablePagination(data, (p) => url({ page: p }));
    } catch (error) {
      tbody.innerHTML = `<tr><td colspan="8" class="table-empty">${A.escapeHtml(error.message)}</td></tr>`;
    }
  }

  async function init() {
    document.getElementById('f-q').value = state.q;
    document.getElementById('f-status').value = state.status;
    document.getElementById('f-payment').value = state.paymentStatus;
    document.getElementById('orders-filter').addEventListener('submit', (event) => {
      event.preventDefault();
      const sp = new URLSearchParams();
      const q = document.getElementById('f-q').value.trim();
      const status = document.getElementById('f-status').value;
      const paymentStatus = document.getElementById('f-payment').value;
      if (q) sp.set('q', q);
      if (status) sp.set('status', status);
      if (paymentStatus) sp.set('paymentStatus', paymentStatus);
      location.href = `/admin/orders.html${sp.toString() ? '?' + sp.toString() : ''}`;
    });
    await load();
  }

  A.ready.then(init).catch(() => {});
})();
