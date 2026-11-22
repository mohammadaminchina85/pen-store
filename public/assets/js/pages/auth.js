/* Login + register */
(function () {
  'use strict';
  const P = window.PenStore;
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const next = P.query('next');

  function safeNext() {
    if (!next) return null;
    if (!next.startsWith('/') || next.startsWith('//')) return null;
    return next;
  }

  function clearErrors(form, box) {
    P.hideFormError(box);
    form.querySelectorAll('[data-error-for]').forEach((el) => {
      el.classList.remove('is-visible');
      el.textContent = '';
    });
    form.querySelectorAll('.input').forEach((el) => el.removeAttribute('aria-invalid'));
  }

  function setFieldError(form, field, message) {
    const el = form.querySelector(`[data-error-for="${field}"]`);
    if (el) {
      el.textContent = message;
      el.classList.add('is-visible');
    }
    const input = form.querySelector(`#${field}`);
    if (input) input.setAttribute('aria-invalid', 'true');
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const box = document.getElementById('login-error');
      const btn = document.getElementById('login-submit');
      clearErrors(loginForm, box);
      const identifier = document.getElementById('identifier').value.trim();
      const password = document.getElementById('password').value;
      if (!identifier) {
        setFieldError(loginForm, 'identifier', 'ایمیل یا شماره موبایل را وارد کنید.');
        return;
      }
      if (!password) {
        setFieldError(loginForm, 'password', 'رمز عبور را وارد کنید.');
        return;
      }
      P.setLoading(btn, true, 'در حال ورود…');
      try {
        const data = await P.api('/api/auth/login', { method: 'POST', body: { identifier, password } });
        P.applyUser(data.user);
        P.toast(`خوش آمدید، ${data.user.first_name}!`, 'success');
        if (data.user.role === 'admin') {
          location.href = '/admin/dashboard.html';
        } else {
          location.href = safeNext() || '/account.html';
        }
      } catch (error) {
        P.showFormError(box, error.message);
        P.setLoading(btn, false);
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const box = document.getElementById('register-error');
      const btn = document.getElementById('register-submit');
      clearErrors(registerForm, box);
      const firstName = document.getElementById('firstName').value.trim();
      const lastName = document.getElementById('lastName').value.trim();
      const phone = P.toEnglishDigits(document.getElementById('phone').value.trim());
      const email = document.getElementById('email').value.trim().toLowerCase();
      const password = document.getElementById('password').value;
      const confirm = document.getElementById('confirmPassword').value;
      const terms = document.getElementById('terms').checked;

      const errors = [];
      if (firstName.length < 2) errors.push(['firstName', 'نام باید حداقل ۲ کاراکتر باشد.']);
      if (lastName.length < 2) errors.push(['lastName', 'نام خانوادگی باید حداقل ۲ کاراکتر باشد.']);
      if (!/^09\d{9}$/.test(phone)) errors.push(['phone', 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.']);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push(['email', 'ایمیل معتبر نیست.']);
      if (password.length < 8) errors.push(['password', 'رمز عبور باید حداقل ۸ کاراکتر باشد.']);
      else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) errors.push(['password', 'رمز عبور باید شامل حرف و رقم باشد.']);
      if (confirm !== password) errors.push(['confirmPassword', 'تکرار رمز عبور مطابقت ندارد.']);
      if (!terms) errors.push(['terms', 'پذیرش شرایط استفاده الزامی است.']);
      if (errors.length) {
        errors.forEach(([field, message]) => setFieldError(registerForm, field, message));
        P.showFormError(box, 'لطفاً خطاهای مشخص‌شده را برطرف کنید.');
        return;
      }

      P.setLoading(btn, true, 'در حال ساخت حساب…');
      try {
        const data = await P.api('/api/auth/register', {
          method: 'POST',
          body: { firstName, lastName, phone, email, password },
        });
        P.applyUser(data.user);
        P.toast('حساب شما ساخته شد. خوش آمدید!', 'success');
        setTimeout(() => {
          location.href = safeNext() || '/account.html';
        }, 500);
      } catch (error) {
        if (error.details && error.details.length) {
          error.details.forEach((d) => setFieldError(registerForm, d.field, d.message));
        }
        P.showFormError(box, error.message);
        P.setLoading(btn, false);
      }
    });
  }
})();
