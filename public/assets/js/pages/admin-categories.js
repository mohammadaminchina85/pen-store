/* مدیریت دسته‌بندی‌ها */
(function () {
  'use strict';
  const A = window.Admin;
  const form = document.getElementById('category-form');
  const errorBox = document.getElementById('category-error');
  let editingId = null;
  let categories = [];

  const $ = (sel) => document.querySelector(sel);

  function resetForm() {
    editingId = null;
    form.reset();
    $('#category-form-title').textContent = 'افزودن دسته‌بندی';
    $('#category-mode').textContent = 'ایجاد';
    $('#cancel-edit').hidden = true;
    A.hideFormError(errorBox);
  }

  function row(c) {
    return `<tr>
      <td><strong style="font-size:11.5px">${A.escapeHtml(c.name)}</strong></td>
      <td><span class="ltr" style="font-size:10px;color:var(--muted)">${A.escapeHtml(c.slug)}</span></td>
      <td><span class="badge badge--neutral">${A.toFa(c.product_count)} محصول</span></td>
      <td style="max-width:260px;font-size:10.5px;color:var(--muted)">${A.escapeHtml(c.description || '—')}</td>
      <td>
        <div class="table-actions">
          <button class="icon-btn" type="button" data-edit="${c.id}" aria-label="ویرایش">${A.icons.edit}</button>
          <button class="icon-btn danger" type="button" data-delete="${c.id}" data-name="${A.escapeHtml(c.name)}" aria-label="حذف">${A.icons.trash}</button>
        </div>
      </td>
    </tr>`;
  }

  function bind() {
    document.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const category = categories.find((c) => String(c.id) === btn.getAttribute('data-edit'));
        if (!category) return;
        editingId = category.id;
        $('#category-name').value = category.name;
        $('#category-slug').value = category.slug;
        $('#category-description').value = category.description || '';
        $('#category-form-title').textContent = 'ویرایش دسته‌بندی';
        $('#category-mode').textContent = 'ویرایش';
        $('#cancel-edit').hidden = false;
        $('#category-name').focus();
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
    document.querySelectorAll('[data-delete]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-delete');
        const name = btn.getAttribute('data-name');
        if (!(await A.confirmDelete(`دسته‌بندی «${name}» حذف شود؟`))) return;
        try {
          await A.api(`/api/admin/categories/${id}`, { method: 'DELETE' });
          A.toast('دسته‌بندی حذف شد.', 'success');
          load();
        } catch (error) {
          A.toast(error.message, 'error');
        }
      });
    });
  }

  async function load() {
    const tbody = document.getElementById('categories-table');
    try {
      const data = await A.api('/api/admin/categories');
      categories = data.categories || [];
      document.getElementById('category-count').textContent = `${A.toFa(categories.length)} دسته`;
      tbody.innerHTML = categories.length
        ? categories.map(row).join('')
        : '<tr><td colspan="5" class="table-empty">دسته‌بندی‌ای وجود ندارد.</td></tr>';
      bind();
    } catch (error) {
      tbody.innerHTML = `<tr><td colspan="5" class="table-empty">${A.escapeHtml(error.message)}</td></tr>`;
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    A.hideFormError(errorBox);
    const payload = {
      name: $('#category-name').value.trim(),
      slug: $('#category-slug').value.trim() || undefined,
      description: $('#category-description').value.trim(),
    };
    if (!payload.name) {
      A.showFormError(errorBox, 'نام دسته‌بندی الزامی است.');
      return;
    }
    const btn = $('#save-category');
    A.setLoading(btn, true, 'در حال ذخیره…');
    try {
      if (editingId) {
        await A.api(`/api/admin/categories/${editingId}`, { method: 'PUT', body: payload });
        A.toast('دسته‌بندی به‌روزرسانی شد.', 'success');
      } else {
        await A.api('/api/admin/categories', { method: 'POST', body: payload });
        A.toast('دسته‌بندی ایجاد شد.', 'success');
      }
      resetForm();
      await load();
    } catch (error) {
      A.showFormError(errorBox, error.message);
      A.toast(error.message, 'error');
    } finally {
      A.setLoading(btn, false);
    }
  });

  $('#cancel-edit').addEventListener('click', resetForm);

  A.ready.then(load).catch(() => {});
})();
