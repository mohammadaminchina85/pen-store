/* Admin dashboard */
(function () {
  'use strict';
  const A = window.Admin;

  function statCards(stats) {
    return `
      <div class="stat-card stat-card--dark">
        <div class="stat-card__icon">${A.icons.wallet}</div>
        <div class="stat-card__value">${A.money(stats.revenue)}</div>
        <div class="stat-card__label">درآمد کل پرداخت‌شده</div>
      </div>
      <div class="stat-card">
        <div class="stat-card__icon">${A.icons.receipt}</div>
        <div class="stat-card__value">${A.toFa(stats.orders)} <small>سفارش</small></div>
        <div class="stat-card__label">${A.toFa(stats.paidOrders)} سفارش پرداخت‌شده · ${A.toFa(stats.pendingOrders)} در انتظار</div>
      </div>
      <div class="stat-card">
        <div class="stat-card__icon">${A.icons.users}</div>
        <div class="stat-card__value">${A.toFa(stats.customers)} <small>مشتری</small></div>
        <div class="stat-card__label">${A.toFa(stats.products)} محصول فعال</div>
      </div>
      <div class="stat-card">
        <div class="stat-card__icon">${A.icons.alert}</div>
        <div class="stat-card__value" style="color:${stats.lowStock > 0 ? 'var(--warning)' : 'var(--success)'}">${A.toFa(stats.lowStock)} <small>محصول</small></div>
        <div class="stat-card__label">موجودی کم (۵ عدد یا کمتر)</div>
      </div>
    `;
  }

  function chart(data) {
    const box = document.getElementById('revenue-chart');
    const total = data.reduce((sum, d) => sum + Number(d.revenue || 0), 0);
    document.getElementById('week-revenue').textContent = A.money(total);
    if (!data.length) {
      box.innerHTML = '<div class="chart-empty">در ۷ روز گذشته پرداخت موفقی ثبت نشده است.</div>';
      return;
    }
    const max = Math.max(...data.map((d) => Number(d.revenue || 0)), 1);
    box.innerHTML = data
      .map((d) => {
        const height = Math.max(4, Math.round((Number(d.revenue || 0) / max) * 100));
        let label = d.day;
        try {
          label = new Intl.DateTimeFormat('fa-IR', { month: 'short', day: 'numeric' }).format(new Date(d.day + 'T00:00:00Z'));
        } catch {
          /* keep raw */
        }
        return `<div class="bar-chart__item">
          <span class="bar-chart__value">${d.revenue > 0 ? A.toFa(Math.round(d.revenue / 1000)) + 'ک' : ''}</span>
          <div class="bar-chart__bar" style="height:${height}%" title="${A.money(d.revenue)}"></div>
          <span class="bar-chart__label">${label}</span>
        </div>`;
      })
      .join('');
  }

  function latestOrders(orders) {
    const body = document.getElementById('latest-orders');
    if (!orders.length) {
      body.innerHTML = '<tr><td colspan="5" class="table-empty">سفارشی ثبت نشده است.</td></tr>';
      return;
    }
    body.innerHTML = orders
      .map(
        (o) => `<tr>
          <td><a href="/admin/order.html?id=${o.id}" class="ltr" style="font-weight:700;color:var(--brass-dark)">${A.escapeHtml(o.order_number)}</a></td>
          <td>${A.escapeHtml(o.recipient_name)}</td>
          <td>${A.money(o.final_amount)}</td>
          <td>${A.statusBadge(o.status)}</td>
          <td style="font-size:10px;color:var(--muted)">${A.formatDate(o.created_at)}</td>
        </tr>`
      )
      .join('');
  }

  function statusBreakdown(rows) {
    const box = document.getElementById('status-breakdown');
    const total = rows.reduce((sum, r) => sum + r.count, 0) || 1;
    if (!rows.length) {
      box.innerHTML = '<p class="muted" style="font-size:11px">داده‌ای برای نمایش نیست.</p>';
      return;
    }
    box.innerHTML = rows
      .map((r) => {
        const item = A.ORDER_STATUS[r.status] || { label: r.status, class: 'neutral' };
        const percent = Math.round((r.count / total) * 100);
        return `<div style="margin-bottom:12px">
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:11px;margin-bottom:5px">
            <span class="badge badge--${item.class}">${A.escapeHtml(item.label)}</span>
            <strong style="font-size:10.5px">${A.toFa(r.count)} <span style="color:var(--muted);font-weight:400">(${A.toFa(percent)}٪)</span></strong>
          </div>
          <div style="height:5px;background:var(--cream-2);border-radius:5px;overflow:hidden">
            <div style="height:100%;width:${percent}%;background:var(--brass);border-radius:5px"></div>
          </div>
        </div>`;
      })
      .join('');
  }

  function topProducts(products) {
    const box = document.getElementById('top-products');
    if (!products.length) {
      box.innerHTML = '<p class="muted" style="font-size:11px">محصولی وجود ندارد.</p>';
      return;
    }
    box.innerHTML = products
      .map(
        (p, index) => `<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:${index === products.length - 1 ? '0' : '1px solid var(--line)'}">
          <span style="font-size:10px;color:var(--brass-dark);font-weight:800;width:14px">${A.toFa(index + 1)}</span>
          <img src="${A.escapeHtml(p.image)}" alt="" width="38" height="38" style="width:38px;height:38px;border-radius:7px;object-fit:cover;background:var(--cream);border:1px solid var(--line)">
          <div style="flex:1;min-width:0">
            <strong style="display:block;font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${A.escapeHtml(p.name)}</strong>
            <span style="font-size:9px;color:var(--muted)">${A.toFa(p.sold)} فروش</span>
          </div>
          <span style="font-size:10px;font-weight:700;white-space:nowrap">${A.money(p.price)}</span>
        </div>`
      )
      .join('');
  }

  async function init() {
    try {
      const data = await A.api('/api/admin/dashboard');
      document.getElementById('stat-grid').innerHTML = statCards(data.stats);
      document.getElementById('low-stock-badge').textContent = A.toFa(data.stats.lowStock);
      document.getElementById('today-label').textContent = `امروز: ${A.money(data.stats.todayRevenue)} درآمد و ${A.toFa(data.stats.todayOrders)} سفارش جدید.`;
      chart(data.revenueByDay || []);
      latestOrders(data.latestOrders || []);
      statusBreakdown(data.statusBreakdown || []);
      topProducts(data.topProducts || []);
    } catch (error) {
      A.toast(error.message, 'error');
    }
  }

  A.ready.then(init).catch(() => {});
})();
