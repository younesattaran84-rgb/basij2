import {resetDemoData} from '../services/store.js';
import {showConfirmDialog, showToast} from './shell.js';

export function initAdminChrome(onReset) {
  const sidebar = document.querySelector('[data-admin-sidebar]');
  const openBtn = document.querySelector('[data-admin-menu-open]');
  const closeBackdrop = document.querySelector('[data-admin-backdrop]');

  // برجسته‌سازی پیوند فعال در منوی کناری مدیریت
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.admin-nav__link').forEach((link) => {
    const hrefFile = (link.getAttribute('href') || '').replace(/^\.\//, '');
    const isActive = hrefFile === currentFile;
    link.classList.toggle('is-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  const setOpen = (open) => {
    sidebar?.classList.toggle('is-open', open);
    closeBackdrop?.classList.toggle('is-open', open);
  };
  openBtn?.addEventListener('click', () => setOpen(true));
  closeBackdrop?.addEventListener('click', () => setOpen(false));

  document.querySelectorAll('[data-reset-demo]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ok = await showConfirmDialog({
        title: 'بازنشانی داده‌های نمونه؟',
        message: 'تمام تغییرات آزمایشی این زبانه (فرم‌های جدید، ویرایش اخبار و…) به حالت اولیه بازگردانده می‌شود.',
        confirmText: 'بازنشانی نمونه‌ها',
        cancelText: 'انصراف',
        danger: true,
      });
      if (!ok) return;
      resetDemoData();
      showToast('داده‌های نمونه با موفقیت بازنشانی شدند.');
      if (typeof onReset === 'function') onReset();
      else window.location.reload();
    });
  });
}
