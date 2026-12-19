import {getData} from '../services/store.js';
import {searchAll} from '../services/filter.js';
import {toPersianDigits, formatJalaliDate} from '../utils/persian.js';

/**
 * ماژول مشترک پوسته: سربرگ چسبان، منوی معاونت‌ها، منوی موبایل، جست‌وجوی سراسری و اعلان‌ها
 */

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function getBasePath() {
  return window.location.pathname.includes('/admin/') ? '../' : './';
}

export function arrowLeftSvg() {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="m12 19-7-7 7-7"></path></svg>`;
}

export function arrowRightSvg() {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>`;
}

export function postTypeLabel(type) {
  if (type === 'announcement') return 'اطلاعیه';
  if (type === 'photo') return 'گزارش تصویری';
  return 'خبر';
}

let toastTimer = null;
export function showToast(message) {
  const el = document.querySelector('[data-toast]');
  if (!el) return;
  el.textContent = message;
  el.classList.add('is-open');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.classList.remove('is-open');
  }, 2800);
}

/**
 * پنجرهٔ تأیید دسترس‌پذیر به‌جای window.confirm
 */
export function showConfirmDialog({title, message, confirmText = 'تأیید', cancelText = 'انصراف', danger = false}) {
  return new Promise((resolve) => {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop is-open';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.innerHTML = `
      <div class="modal-card">
        <h2 style="font-size: 1.15rem;">${escapeHtml(title)}</h2>
        <p style="font-size: 0.94rem; color: var(--muted); line-height: 1.8;">${escapeHtml(message)}</p>
        <div class="modal-card__actions">
          <button type="button" class="btn btn--secondary btn--sm" data-confirm-cancel>${escapeHtml(cancelText)}</button>
          <button type="button" class="btn ${danger ? 'btn--danger' : 'btn--primary'} btn--sm" data-confirm-ok>${escapeHtml(confirmText)}</button>
        </div>
      </div>
    `;

    const prevFocus = document.activeElement;
    document.body.appendChild(backdrop);

    const cancelBtn = backdrop.querySelector('[data-confirm-cancel]');
    const okBtn = backdrop.querySelector('[data-confirm-ok]');
    okBtn.focus();

    function cleanup(result) {
      document.removeEventListener('keydown', onKey);
      backdrop.remove();
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
      resolve(result);
    }

    function onKey(e) {
      if (e.key === 'Escape') cleanup(false);
    }

    document.addEventListener('keydown', onKey);
    cancelBtn.addEventListener('click', () => cleanup(false));
    okBtn.addEventListener('click', () => cleanup(true));
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) cleanup(false);
    });
  });
}

export function initShell() {
  const base = getBasePath();
  const data = getData();

  // فشرده‌سازی سربرگ هنگام اسکرول
  const header = document.querySelector('[data-site-header]');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
  }

  // پر کردن فهرست معاونت‌ها در منوی سربرگ و منوی موبایل
  const headerDeptList = document.querySelector('[data-header-dept-list]');
  if (headerDeptList) {
    headerDeptList.innerHTML = data.departments
      .map(
        (d) => `
        <a href="${base}department.html?slug=${encodeURIComponent(d.slug)}" class="dept-menu__item">
          <span class="dept-menu__name">${escapeHtml(d.name)}</span>
          <span class="dept-menu__desc">${escapeHtml(d.shortDesc)}</span>
        </a>`
      )
      .join('');
  }

  const drawerDeptList = document.querySelector('[data-drawer-dept-list]');
  if (drawerDeptList) {
    drawerDeptList.innerHTML = data.departments
      .map(
        (d) => `
        <a href="${base}department.html?slug=${encodeURIComponent(d.slug)}" class="mobile-drawer__sublink">
          ${escapeHtml(d.name)}
        </a>`
      )
      .join('');
  }

  // منوی کشویی معاونت‌ها در دسکتاپ
  const deptWrap = document.querySelector('[data-dept-dropdown]');
  const deptTrigger = document.querySelector('[data-dept-trigger]');
  const deptMenu = document.querySelector('[data-dept-menu]');
  if (deptWrap && deptTrigger && deptMenu) {
    const setOpen = (open) => {
      deptMenu.classList.toggle('is-open', open);
      deptTrigger.setAttribute('aria-expanded', String(open));
    };
    deptTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!deptMenu.classList.contains('is-open'));
    });
    document.addEventListener('click', (e) => {
      if (!deptWrap.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && deptMenu.classList.contains('is-open')) {
        setOpen(false);
        deptTrigger.focus();
      }
    });
  }

  // منوی کشویی موبایل
  const drawer = document.querySelector('[data-mobile-drawer]');
  const drawerBackdrop = document.querySelector('[data-drawer-backdrop]');
  const drawerOpenBtn = document.querySelector('[data-drawer-open]');
  const drawerCloseBtn = document.querySelector('[data-drawer-close]');
  if (drawer && drawerBackdrop && drawerOpenBtn) {
    let lastFocused = null;
    const setDrawer = (open) => {
      drawer.classList.toggle('is-open', open);
      drawerBackdrop.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      drawerOpenBtn.setAttribute('aria-expanded', String(open));
      if (open) {
        lastFocused = document.activeElement;
        drawerCloseBtn?.focus();
      } else if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };
    drawerOpenBtn.addEventListener('click', () => setDrawer(true));
    drawerCloseBtn?.addEventListener('click', () => setDrawer(false));
    drawerBackdrop.addEventListener('click', () => setDrawer(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false);
    });
  }

  // جست‌وجوی سراسری (دکمه ذره‌بین یا میان‌بر /)
  const searchModal = document.querySelector('[data-search-modal]');
  const searchInput = document.querySelector('[data-search-input]');
  const searchResults = document.querySelector('[data-search-results]');
  const searchAllLink = document.querySelector('[data-search-all-link]');
  const searchOpenBtns = document.querySelectorAll('[data-search-open]');
  const searchCloseBtn = document.querySelector('[data-search-close]');

  if (searchModal && searchInput && searchResults) {
    let lastFocus = null;

    const renderSearchHits = (q) => {
      const freshData = getData();
      if (searchAllLink) {
        searchAllLink.href = q.trim()
          ? `${base}search.html?q=${encodeURIComponent(q.trim())}`
          : `${base}search.html`;
      }

      if (!q.trim()) {
        searchResults.innerHTML = `
          <div style="padding: 12px 4px; color: var(--muted); font-size: 0.9rem;">
            برای جست‌وجو عبارت مورد نظر خود را بنویسید. مثلاً:
            <button type="button" class="link-inline" style="background:none;border:0;padding:0 4px;" data-sample-q="تدریس">تدریس</button>
            یا
            <button type="button" class="link-inline" style="background:none;border:0;padding:0 4px;" data-sample-q="رسانه">رسانه</button>
            یا
            <button type="button" class="link-inline" style="background:none;border:0;padding:0 4px;" data-sample-q="کارگاه">کارگاه</button>.
          </div>`;
        searchResults.querySelectorAll('[data-sample-q]').forEach((b) => {
          b.addEventListener('click', () => {
            searchInput.value = b.dataset.sampleQ;
            renderSearchHits(searchInput.value);
            searchInput.focus();
          });
        });
        return;
      }

      const res = searchAll(freshData, q);
      const total = res.posts.length + res.departments.length + res.courses.length + res.forms.length;
      if (total === 0) {
        searchResults.innerHTML = `
          <div style="padding: 20px 8px; text-align: center; color: var(--muted);">
            نتیجه‌ای برای «${escapeHtml(q)}» پیدا نشد. عبارت کوتاه‌تر یا کلیدواژهٔ دیگری را امتحان کنید.
          </div>`;
        return;
      }

      const sections = [];
      if (res.posts.length) {
        sections.push(`
          <div>
            <div class="search-group__title">اخبار و اطلاعیه‌ها (${toPersianDigits(res.posts.length)})</div>
            ${res.posts
              .slice(0, 4)
              .map(
                (p) => `
              <a href="${base}article.html?slug=${encodeURIComponent(p.slug)}" class="search-hit">
                <span class="search-hit__title">${escapeHtml(p.title)}</span>
                <span class="search-hit__meta">${escapeHtml(formatJalaliDate(p.publishedAt))}</span>
              </a>`
              )
              .join('')}
          </div>`);
      }
      if (res.departments.length) {
        sections.push(`
          <div>
            <div class="search-group__title">معاونت‌ها (${toPersianDigits(res.departments.length)})</div>
            ${res.departments
              .map(
                (d) => `
              <a href="${base}department.html?slug=${encodeURIComponent(d.slug)}" class="search-hit">
                <span class="search-hit__title">${escapeHtml(d.name)}</span>
                <span class="search-hit__meta">معاونت</span>
              </a>`
              )
              .join('')}
          </div>`);
      }
      if (res.courses.length) {
        sections.push(`
          <div>
            <div class="search-group__title">دوره‌ها (${toPersianDigits(res.courses.length)})</div>
            ${res.courses
              .slice(0, 4)
              .map(
                (c) => `
              <a href="${base}course.html?id=${encodeURIComponent(c.id)}" class="search-hit">
                <span class="search-hit__title">${escapeHtml(c.title)}</span>
                <span class="search-hit__meta">دوره</span>
              </a>`
              )
              .join('')}
          </div>`);
      }
      if (res.forms.length) {
        sections.push(`
          <div>
            <div class="search-group__title">فرم‌ها (${toPersianDigits(res.forms.length)})</div>
            ${res.forms
              .slice(0, 4)
              .map(
                (f) => `
              <a href="${base}form.html?id=${encodeURIComponent(f.id)}" class="search-hit">
                <span class="search-hit__title">${escapeHtml(f.title)}</span>
                <span class="search-hit__meta">${f.kind === 'survey' ? 'پرسشنامه' : 'ثبت‌نام'}</span>
              </a>`
              )
              .join('')}
          </div>`);
      }

      searchResults.innerHTML = sections.join('');
    };

    const openSearch = () => {
      lastFocus = document.activeElement;
      searchModal.classList.add('is-open');
      searchModal.setAttribute('aria-hidden', 'false');
      renderSearchHits(searchInput.value);
      window.setTimeout(() => searchInput.focus(), 40);
    };

    const closeSearch = () => {
      searchModal.classList.remove('is-open');
      searchModal.setAttribute('aria-hidden', 'true');
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    };

    searchOpenBtns.forEach((btn) => btn.addEventListener('click', openSearch));
    searchCloseBtn?.addEventListener('click', closeSearch);
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) closeSearch();
    });
    searchInput.addEventListener('input', () => renderSearchHits(searchInput.value));
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && searchInput.value.trim()) {
        window.location.href = `${base}search.html?q=${encodeURIComponent(searchInput.value.trim())}`;
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchModal.classList.contains('is-open')) {
        e.preventDefault();
        closeSearch();
        return;
      }
      if (e.key === '/' && !searchModal.classList.contains('is-open')) {
        const tag = (document.activeElement?.tagName || '').toLowerCase();
        if (['input', 'textarea', 'select'].includes(tag) || document.activeElement?.isContentEditable) {
          return;
        }
        e.preventDefault();
        openSearch();
      }
    });
  }
}
