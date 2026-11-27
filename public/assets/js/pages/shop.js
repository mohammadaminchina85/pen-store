/* فروشگاه: فیلتر، مرتب‌سازی و صفحه‌بندی */
(function () {
  'use strict';
  const P = window.PenStore;
  const params = new URLSearchParams(location.search);
  const state = {
    q: params.get('q') || '',
    category: params.get('category') || '',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || '',
    sort: params.get('sort') || 'newest',
    inStock: params.get('inStock') === '1',
    page: Math.max(1, parseInt(params.get('page') || '1', 10) || 1),
    categories: [],
  };

  const grid = document.getElementById('shop-grid');
  const countEl = document.getElementById('result-count');
  const paginationEl = document.getElementById('pagination');
  const categoryBox = document.getElementById('filter-categories');
  const activeBox = document.getElementById('active-filters');
  const titleEl = document.getElementById('shop-title');
  const subtitleEl = document.getElementById('shop-subtitle');
  const sortEl = document.getElementById('sort-select');

  function buildQuery(overrides) {
    const merged = Object.assign({}, state, overrides || {});
    const sp = new URLSearchParams();
    if (merged.q) sp.set('q', merged.q);
    if (merged.category) sp.set('category', merged.category);
    if (merged.minPrice) sp.set('minPrice', merged.minPrice);
    if (merged.maxPrice) sp.set('maxPrice', merged.maxPrice);
    if (merged.sort && merged.sort !== 'newest') sp.set('sort', merged.sort);
    if (merged.inStock) sp.set('inStock', '1');
    if (merged.page && Number(merged.page) > 1) sp.set('page', String(merged.page));
    return sp.toString();
  }

  function navigate(overrides) {
    const qs = buildQuery(overrides);
    location.href = `/shop.html${qs ? '?' + qs : ''}`;
  }

  function syncForm() {
    document.getElementById('filter-q').value = state.q;
    document.getElementById('filter-min').value = state.minPrice;
    document.getElementById('filter-max').value = state.maxPrice;
    document.getElementById('filter-instock').checked = state.inStock;
    sortEl.value = state.sort;
  }

  function categoryLabel(slug) {
    const found = state.categories.find((c) => c.slug === slug);
    return found ? found.name : slug;
  }

  function renderCategories() {
    const allCount = state.categories.reduce((sum, c) => sum + Number(c.product_count), 0);
    const items = [
      `<a class="${state.category ? '' : 'is-active'}" href="/shop.html${buildQuery({ category: '', page: 1 }) ? '?' + buildQuery({ category: '', page: 1 }) : ''}">
        همه محصولات <span class="count">${P.toFa(allCount)}</span>
      </a>`,
      ...state.categories.map((c) => {
        const active = state.category === c.slug ? ' is-active' : '';
        const qs = buildQuery({ category: c.slug, page: 1 });
        return `<a class="${active}" href="/shop.html${qs ? '?' + qs : ''}">
          ${P.escapeHtml(c.name)} <span class="count">${P.toFa(c.product_count)}</span>
        </a>`;
      }),
    ];
    categoryBox.innerHTML = items.join('');
  }

  function renderActiveFilters() {
    const chips = [];
    if (state.q) chips.push({ label: `جستجو: ${state.q}`, key: 'q' });
    if (state.category) chips.push({ label: `دسته: ${categoryLabel(state.category)}`, key: 'category' });
    if (state.minPrice) chips.push({ label: `از ${P.toFa(state.minPrice)} تومان`, key: 'minPrice' });
    if (state.maxPrice) chips.push({ label: `تا ${P.toFa(state.maxPrice)} تومان`, key: 'maxPrice' });
    if (state.inStock) chips.push({ label: 'فقط موجود', key: 'inStock' });
    activeBox.innerHTML = chips
      .map(
        (chip) => `<span class="active-filters__chip">${P.escapeHtml(chip.label)}
          <button type="button" data-remove-filter="${chip.key}" aria-label="حذف فیلتر ${P.escapeHtml(chip.label)}">${P.icon('close')}</button>
        </span>`
      )
      .join('');
    activeBox.querySelectorAll('[data-remove-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-remove-filter');
        const overrides = { page: 1 };
        overrides[key] = key === 'inStock' ? false : '';
        navigate(overrides);
      });
    });
  }

  function renderPagination(pagination) {
    const { page, totalPages } = pagination;
    if (totalPages <= 1) {
      paginationEl.innerHTML = '';
      return;
    }
    const pages = new Set([1, totalPages, page, page - 1, page + 1]);
    const list = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
    const parts = [];
    const qsFor = (p) => buildQuery({ page: p });
    parts.push(
      page > 1
        ? `<a href="/shop.html?${qsFor(page - 1)}" aria-label="صفحه قبل" style="transform:rotate(180deg)">${P.icon('chevron')}</a>`
        : `<span class="is-disabled" aria-hidden="true" style="transform:rotate(180deg)">${P.icon('chevron')}</span>`
    );
    let last = 0;
    list.forEach((p) => {
      if (last && p - last > 1) parts.push('<span class="is-disabled">…</span>');
      parts.push(
        p === page
          ? `<span class="is-active" aria-current="page">${P.toFa(p)}</span>`
          : `<a href="/shop.html?${qsFor(p)}">${P.toFa(p)}</a>`
      );
      last = p;
    });
    parts.push(
      page < totalPages
        ? `<a href="/shop.html?${qsFor(page + 1)}" aria-label="صفحه بعد">${P.icon('chevron')}</a>`
        : `<span class="is-disabled" aria-hidden="true">${P.icon('chevron')}</span>`
    );
    paginationEl.innerHTML = parts.join('');
  }

  function renderHeader() {
    if (state.category) {
      const name = categoryLabel(state.category);
      titleEl.textContent = name;
      subtitleEl.textContent = `محصولات دسته «${name}» در پن استور.`;
    } else if (state.q) {
      titleEl.textContent = `نتایج جستجو برای «${state.q}»`;
      subtitleEl.textContent = 'محصولات یافت‌شده را بر اساس قیمت یا محبوبیت مرتب کنید.';
    } else {
      titleEl.textContent = 'فروشگاه قلم، خودکار و دفتر';
      subtitleEl.textContent = 'مجموعه‌ای منتخب از خودکارهای روزمره، قلم‌های جوهر، ست‌های هدیه و خودکارهای تبلیغاتی.';
    }
    document.title = `${titleEl.textContent} | پن استور`;
  }

  async function loadCategories() {
    try {
      const data = await P.api('/api/products/categories');
      state.categories = data.categories || [];
      renderCategories();
    } catch {
      categoryBox.innerHTML = '<p class="field__hint">دریافت دسته‌بندی‌ها انجام نشد.</p>';
    }
  }

  async function loadProducts() {
    grid.innerHTML = Array.from({ length: 8 })
      .map(() => '<div class="skeleton skeleton-card"></div>')
      .join('');
    countEl.textContent = 'در حال بارگذاری…';
    paginationEl.innerHTML = '';
    try {
      const sp = new URLSearchParams();
      if (state.q) sp.set('q', state.q);
      if (state.category) sp.set('category', state.category);
      if (state.minPrice) sp.set('minPrice', state.minPrice);
      if (state.maxPrice) sp.set('maxPrice', state.maxPrice);
      if (state.inStock) sp.set('inStock', '1');
      sp.set('sort', state.sort);
      sp.set('page', String(state.page));
      sp.set('limit', '12');
      const data = await P.api(`/api/products?${sp.toString()}`);
      const items = data.items || [];
      countEl.innerHTML = `${P.toFa(data.pagination.total)} محصول یافت شد${state.q ? ` برای «${P.escapeHtml(state.q)}»` : ''}`;
      if (items.length === 0) {
        grid.innerHTML = `
          <div class="empty-state" style="grid-column:1/-1">
            <div class="empty-state__icon">${P.icon('search')}</div>
            <h3>محصولی با این فیلترها پیدا نشد</h3>
            <p>محدوده قیمت را بازتر کنید یا فیلترها را حذف کنید تا همه محصولات را ببینید.</p>
            <a class="btn btn--outline" href="/shop.html">حذف فیلترها</a>
          </div>`;
      } else {
        P.renderProducts(grid, items);
      }
      renderPagination(data.pagination);
      renderActiveFilters();
    } catch (error) {
      countEl.textContent = '';
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
        <div class="empty-state__icon">${P.icon('close')}</div>
        <h3>دریافت محصولات انجام نشد</h3>
        <p>${P.escapeHtml(error.message)}</p>
        <a class="btn btn--outline" href="/shop.html">تلاش دوباره</a>
      </div>`;
    }
  }

  function bind() {
    syncForm();
    document.getElementById('filters-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const min = document.getElementById('filter-min').value.trim();
      const max = document.getElementById('filter-max').value.trim();
      if (min && max && Number(min) > Number(max)) {
        P.toast('حداقل قیمت نمی‌تواند از حداکثر بیشتر باشد.', 'error');
        return;
      }
      navigate({
        q: document.getElementById('filter-q').value.trim(),
        minPrice: min,
        maxPrice: max,
        inStock: document.getElementById('filter-instock').checked,
        page: 1,
      });
    });
    sortEl.addEventListener('change', () => navigate({ sort: sortEl.value, page: 1 }));
  }

  async function init() {
    renderHeader();
    bind();
    await loadCategories();
    renderHeader();
    await loadProducts();
    renderActiveFilters();
  }

  init();
})();
