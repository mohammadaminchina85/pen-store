/* گزارش پرداخت‌ها */
(function () {
  'use strict';
  const A = window.Admin;
  const params = new URLSearchParams(location.search);
  const state = {
    q: params.get('q') || '',
    status: params.get('status') || '',
    page: Math.max(1, parseInt(params.get('page') || '1', 10) || 1),
  };

  function url(overrides) {
    const merged = Object.assign({}, state, overrides || {});
    const sp = new URLSearchParams();
    if (merged.q) sp.set('q', merged.q);
    if (merged.status) sp.set('status', merged.status);
    if (merged.page > 1) sp.set('page', String(merged.page));
    return `/admin/payments.html${sp.toString() ? '?' + sp.toString() : ''}`;
  }

  function row(p) {
    return `<tr>
      <td><span class="ltr" style="font-size:9px;color:var(--muted)">${A.escapeHtml(p.authority)}</span></td>
      <td><a class="ltr" href="/admin/order.html?id=${p.order_id}" style="font-weight:700;color:var(--brass-dark)">${A.escapeHtml(p.order_number)}</a></td>
      <td>
        <strong style="font-size:10.5px;display:block">${A.escapeHtml(p.recipient_name)}</strong>
        <span class="ltr" style="font-size:9px;color:var(--muted)">${A.escapeHtml(p.user_email || '')}</span>
      </td>
      <td style="white-space:nowrap"><strong style="font-size:11px">${A.money(p.amount)}</strong></td>
      <td><span class="badge badge--neutral">Sandbox</span></td>
      <td>${A.statusBadge(p.status, A.PAYMENT_STATUS)}</td>
      <td><span class="ltr" style="font-size:9.5px">${A.escapeHtml(p.reference_id || '—')}</span></td>
      <td style="font-size:10px;color:var(--muted);white-space:nowrap">${A.formatDate(p.created_at, true)}</td>
    </tr>`;
  }

  async function loadStats() {
    try {
      const data = await A.api('/api/admin/payments?limit=1000');
      const items = data.items || [];
      const paid = items.filter((p) => p.status === 'paid');
      const pending = items.filter((p) => p.status === 'pending');
      const failed = items.filter((p) => p.status === 'failed' || p.status === 'cancelled');
      const sum = paid.reduce((total, p) => total + Number(p.amount || 0), 0);
      document.getElementById('payment-stats').innerHTML = `
        <div class="stat-card stat-card--dark">
          <div class="stat-card__icon">${A.icons.wallet}</div>
          <div class="stat-card__value">${A.money(sum)}</div>
          <div class="stat-card__label">مجموع پرداخت‌های موفق</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__icon">${A.icons.check}</div>
          <div class="stat-card__value">${A.toFa(paid.length)} <small>تراکنش</small></div>
          <div class="stat-card__label">تأییدشده</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__icon">${A.icons.clock}</div>
          <div class="stat-card__value">${A.toFa(pending.length)} <small>تراکنش</small></div>
          <div class="stat-card__label">در انتظار پرداخت</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__icon">${A.icons.alert}</div>
          <div class="stat-card__value" style="color:${failed.length ? 'var(--danger)' : 'var(--success)'}">${A.toFa(failed.length)} <small>تراکنش</small></div>
          <div class="stat-card__label">ناموفق یا لغوشده</div>
        </div>`;
    } catch {
      document.getElementById('payment-stats').innerHTML = '<div class="stat-card"><div class="stat-card__label">دریافت آمار انجام نشد.</div></div>';
    }
  }

  async function load() {
    const tbody = document.getElementById('payments-table');
    tbody.innerHTML = '<tr><td colspan="8"><div class="skeleton" style="height:120px"></div></td></tr>';
    try {
      const sp = new URLSearchParams();
      if (state.q) sp.set('q', state.q);
      if (state.status) sp.set('status', state.status);
      sp.set('page', String(state.page));
      sp.set('limit', '20');
      const data = await A.api(`/api/admin/payments?${sp.toString()}`);
      if (!data.items.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="table-empty">تراکنشی با این فیلترها پیدا نشد.</td></tr>';
      } else {
        tbody.innerHTML = data.items.map(row).join('');
      }
      document.getElementById('payments-pagination').innerHTML = A.tablePagination(data, (p) => url({ page: p }));
    } catch (error) {
      tbody.innerHTML = `<tr><td colspan="8" class="table-empty">${A.escapeHtml(error.message)}</td></tr>`;
    }
  }

  async function init() {
    document.getElementById('f-q').value = state.q;
    document.getElementById('f-status').value = state.status;
    document.getElementById('payments-filter').addEventListener('submit', (event) => {
      event.preventDefault();
      const sp = new URLSearchParams();
      const q = document.getElementById('f-q').value.trim();
      const status = document.getElementById('f-status').value;
      if (q) sp.set('q', q);
      if (status) sp.set('status', status);
      location.href = `/admin/payments.html${sp.toString() ? '?' + sp.toString() : ''}`;
    });
    await Promise.all([loadStats(), load()]);
  }

  A.ready.then(init).catch(() => {});
})();
