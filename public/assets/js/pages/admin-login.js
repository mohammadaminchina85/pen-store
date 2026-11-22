/* Admin login */
(function () {
  'use strict';
  const P = window.PenStore;
  const form = document.getElementById('admin-login-form');
  const errorBox = document.getElementById('admin-login-error');
  const submitBtn = document.getElementById('admin-login-submit');
  const params = new URLSearchParams(location.search);
  const next = params.get('next');

  function safeNext() {
    if (!next) return '/admin/dashboard.html';
    if (!next.startsWith('/admin/') || next.startsWith('//')) return '/admin/dashboard.html';
    return next;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    P.hideFormError(errorBox);
    const identifier = document.getElementById('identifier').value.trim();
    const password = document.getElementById('password').value;
    if (!identifier || !password) {
      P.showFormError(errorBox, 'ایمیل و رمز عبور را وارد کنید.');
      return;
    }
    P.setLoading(submitBtn, true, 'در حال بررسی دسترسی…');
    try {
      const data = await P.api('/api/auth/login', { method: 'POST', body: { identifier, password } });
      if (data.user.role !== 'admin') {
        try {
          await P.api('/api/auth/logout', { method: 'POST' });
        } catch {
          /* ignore */
        }
        P.showFormError(errorBox, 'این حساب دسترسی مدیریت ندارد. با حساب مدیر وارد شوید.');
        P.setLoading(submitBtn, false);
        return;
      }
      P.applyUser(data.user);
      location.href = safeNext();
    } catch (error) {
      P.showFormError(errorBox, error.message);
      P.setLoading(submitBtn, false);
    }
  });
})();
