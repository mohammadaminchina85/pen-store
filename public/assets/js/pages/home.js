/* صفحه اصلی */
(function () {
  'use strict';
  const P = window.PenStore;
  const categoryImages = {
    everyday: '/assets/images/categories/everyday.webp',
    luxury: '/assets/images/categories/luxury.webp',
    classic: '/assets/images/categories/classic.webp',
    colorful: '/assets/images/categories/colorful.webp',
    promotional: '/assets/images/categories/promotional.webp',
    notebooks: '/assets/images/categories/notebooks.webp',
  };

  function categoryCard(category) {
    const image = categoryImages[category.slug] || '/assets/images/categories/everyday.webp';
    return `
      <a class="category-card" href="/shop.html?category=${encodeURIComponent(category.slug)}">
        <img src="${image}" alt="${P.escapeHtml(category.name)}" loading="lazy" width="450" height="550">
        <span class="category-card__arrow">${P.icon('arrow')}</span>
        <div class="category-card__body">
          <span class="category-card__count">${P.toFa(category.product_count)} محصول</span>
          <div class="category-card__name">${P.escapeHtml(category.name)}</div>
        </div>
      </a>
    `;
  }

  async function load() {
    try {
      const data = await P.api('/api/products/home');
      const categoryGrid = document.getElementById('category-grid');
      if (categoryGrid) categoryGrid.innerHTML = data.categories.map(categoryCard).join('');
      P.renderProducts(document.getElementById('featured-grid'), data.featured);
      P.renderProducts(document.getElementById('newest-grid'), data.newest);
      P.renderProducts(document.getElementById('popular-grid'), data.popular);
    } catch (error) {
      P.toast(error.message, 'error');
      document.querySelectorAll('.product-grid').forEach((grid) => {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
          <div class="empty-state__icon">${P.icon('close')}</div>
          <h3>دریافت محصولات انجام نشد</h3>
          <p>اتصال به سرور را بررسی کنید و صفحه را دوباره بارگذاری کنید.</p>
          <button class="btn btn--outline" type="button" data-retry>تلاش دوباره</button>
        </div>`;
      });
      document.querySelectorAll('[data-retry]').forEach((btn) => {
        btn.addEventListener('click', () => location.reload());
      });
    }
  }

  load();
})();
