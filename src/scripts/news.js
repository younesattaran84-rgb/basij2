import {getData} from '../services/store.js';
import {filterPosts} from '../services/filter.js';
import {formatJalaliDate, toPersianDigits} from '../utils/persian.js';
import {initShell, escapeHtml, postTypeLabel, arrowLeftSvg} from './shell.js';

initShell();

const data = getData();
const params = new URLSearchParams(window.location.search);

const state = {
  type: params.get('type') || 'all',
  departmentId: params.get('department') || 'all',
  topic: params.get('topic') || 'all',
  range: params.get('range') || 'all',
  sort: params.get('sort') || 'newest',
  query: params.get('q') || '',
  page: Math.max(1, Number(params.get('page') || 1)),
};
const PER_PAGE = 6;

const gridEl = document.querySelector('[data-archive-grid]');
const summaryEl = document.querySelector('[data-archive-summary]');
const paginationEl = document.querySelector('[data-archive-pagination]');
const tabs = document.querySelectorAll('[data-type-tab]');

const topics = [...new Set(data.posts.filter((p) => p.publishState === 'published').map((p) => p.topic).filter(Boolean))];

function populateSelects(root = document) {
  root.querySelectorAll('[data-filter-dept]').forEach((sel) => {
    sel.innerHTML =
      `<option value="all">همهٔ معاونت‌ها</option>` +
      data.departments.map((d) => `<option value="${escapeHtml(d.id)}">${escapeHtml(d.name)}</option>`).join('');
    sel.value = state.departmentId;
  });
  root.querySelectorAll('[data-filter-topic]').forEach((sel) => {
    sel.innerHTML =
      `<option value="all">همهٔ موضوع‌ها</option>` +
      topics.map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
    sel.value = state.topic;
  });
  root.querySelectorAll('[data-filter-range]').forEach((sel) => {
    sel.value = state.range;
  });
  root.querySelectorAll('[data-filter-sort]').forEach((sel) => {
    sel.value = state.sort;
  });
  root.querySelectorAll('[data-filter-q]').forEach((inp) => {
    inp.value = state.query;
  });
}

function syncUrl() {
  const qs = new URLSearchParams();
  if (state.type !== 'all') qs.set('type', state.type);
  if (state.departmentId !== 'all') qs.set('department', state.departmentId);
  if (state.topic !== 'all') qs.set('topic', state.topic);
  if (state.range !== 'all') qs.set('range', state.range);
  if (state.sort !== 'newest') qs.set('sort', state.sort);
  if (state.query.trim()) qs.set('q', state.query.trim());
  if (state.page > 1) qs.set('page', String(state.page));
  const next = qs.toString() ? `${window.location.pathname}?${qs.toString()}` : window.location.pathname;
  window.history.replaceState(null, '', next);
}

function deptName(id) {
  return data.departments.find((d) => d.id === id)?.name || '';
}

function render() {
  tabs.forEach((b) => {
    const active = b.dataset.typeTab === state.type;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
  });

  const filtered = filterPosts(data.posts, {
    type: state.type,
    departmentId: state.departmentId,
    topic: state.topic,
    range: state.range,
    sort: state.sort,
    query: state.query,
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  if (state.page > totalPages) state.page = totalPages;
  const start = (state.page - 1) * PER_PAGE;
  const pageItems = filtered.slice(start, start + PER_PAGE);

  const hasFilters =
    state.type !== 'all' ||
    state.departmentId !== 'all' ||
    state.topic !== 'all' ||
    state.range !== 'all' ||
    state.query.trim() !== '';

  if (summaryEl) {
    summaryEl.innerHTML = `
      <span><strong class="tabular">${toPersianDigits(filtered.length)}</strong> نتیجه پیدا شد</span>
      ${hasFilters ? `<button type="button" class="btn btn--ghost btn--sm" data-clear-filters>پاک‌کردن فیلترها</button>` : ''}
    `;
    summaryEl.querySelector('[data-clear-filters]')?.addEventListener('click', clearAllFilters);
  }

  if (!gridEl) return;

  if (filtered.length === 0) {
    gridEl.innerHTML = `
      <div class="state-box" style="grid-column: 1 / -1;">
        <h2 class="state-box__title">نتیجه‌ای با این فیلترها پیدا نشد</h2>
        <p class="state-box__desc">عبارت جست‌وجو را کوتاه‌تر کنید یا همهٔ فیلترها را پاک کنید تا فهرست کامل نمایش داده شود.</p>
        <button type="button" class="btn btn--primary btn--sm" data-clear-empty>پاک‌کردن همهٔ فیلترها</button>
      </div>`;
    gridEl.querySelector('[data-clear-empty]')?.addEventListener('click', clearAllFilters);
    if (paginationEl) paginationEl.innerHTML = '';
    syncUrl();
    return;
  }

  gridEl.innerHTML = pageItems
    .map(
      (p) => `
      <article class="post-card">
        ${
          p.image
            ? `<a href="./article.html?slug=${encodeURIComponent(p.slug)}" class="post-card__media">
                 <img src="./${escapeHtml(p.image)}" alt="${escapeHtml(p.imageAlt || p.title)}" loading="lazy" />
               </a>`
            : ''
        }
        <div class="post-card__body">
          <div class="meta-row">
            <span class="kicker ${p.type === 'announcement' ? 'kicker--red' : ''}">${escapeHtml(postTypeLabel(p.type))}</span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span>${escapeHtml(deptName(p.departmentId))}</span>
          </div>
          <h2 class="post-card__title">
            <a href="./article.html?slug=${encodeURIComponent(p.slug)}">${escapeHtml(p.title)}</a>
          </h2>
          <p class="post-card__summary">${escapeHtml(p.summary)}</p>
          <div class="post-card__foot">
            <span class="tabular" style="color:var(--muted);">${escapeHtml(formatJalaliDate(p.publishedAt))}</span>
            <a href="./article.html?slug=${encodeURIComponent(p.slug)}" class="link-arrow" style="font-size:0.86rem;">
              <span class="link-arrow__text">مطالعه</span>
              ${arrowLeftSvg()}
            </a>
          </div>
        </div>
      </article>`
    )
    .join('');

  if (paginationEl) {
    if (totalPages <= 1) {
      paginationEl.innerHTML = '';
    } else {
      let html = `<button type="button" class="page-btn" ${state.page === 1 ? 'disabled' : ''} data-page="${state.page - 1}">قبلی</button>`;
      for (let i = 1; i <= totalPages; i++) {
        html += `<button type="button" class="page-btn tabular ${i === state.page ? 'is-active' : ''}" data-page="${i}" aria-current="${i === state.page ? 'page' : 'false'}">${toPersianDigits(i)}</button>`;
      }
      html += `<button type="button" class="page-btn" ${state.page === totalPages ? 'disabled' : ''} data-page="${state.page + 1}">بعدی</button>`;
      paginationEl.innerHTML = html;
      paginationEl.querySelectorAll('[data-page]').forEach((b) => {
        b.addEventListener('click', () => {
          state.page = Number(b.dataset.page);
          render();
          window.scrollTo({top: 0, behavior: 'smooth'});
        });
      });
    }
  }

  syncUrl();
}

function clearAllFilters() {
  state.type = 'all';
  state.departmentId = 'all';
  state.topic = 'all';
  state.range = 'all';
  state.sort = 'newest';
  state.query = '';
  state.page = 1;
  populateSelects();
  render();
}

populateSelects();

tabs.forEach((b) => {
  b.addEventListener('click', () => {
    state.type = b.dataset.typeTab;
    state.page = 1;
    render();
  });
});

document.querySelectorAll('[data-filter-dept]').forEach((el) =>
  el.addEventListener('change', (e) => {
    state.departmentId = e.target.value;
    state.page = 1;
    populateSelects();
    render();
  })
);
document.querySelectorAll('[data-filter-topic]').forEach((el) =>
  el.addEventListener('change', (e) => {
    state.topic = e.target.value;
    state.page = 1;
    populateSelects();
    render();
  })
);
document.querySelectorAll('[data-filter-range]').forEach((el) =>
  el.addEventListener('change', (e) => {
    state.range = e.target.value;
    state.page = 1;
    populateSelects();
    render();
  })
);
document.querySelectorAll('[data-filter-sort]').forEach((el) =>
  el.addEventListener('change', (e) => {
    state.sort = e.target.value;
    state.page = 1;
    populateSelects();
    render();
  })
);
document.querySelectorAll('[data-filter-q]').forEach((el) =>
  el.addEventListener('input', (e) => {
    state.query = e.target.value;
    state.page = 1;
    render();
  })
);

// پنل فیلتر موبایل
const sheet = document.querySelector('[data-filter-sheet]');
const sheetBackdrop = document.querySelector('[data-filter-backdrop]');
const openSheet = () => {
  sheet?.classList.add('is-open');
  sheetBackdrop?.classList.add('is-open');
};
const closeSheet = () => {
  sheet?.classList.remove('is-open');
  sheetBackdrop?.classList.remove('is-open');
};
document.querySelector('[data-filter-open]')?.addEventListener('click', openSheet);
document.querySelectorAll('[data-filter-close]').forEach((b) => b.addEventListener('click', closeSheet));
sheetBackdrop?.addEventListener('click', closeSheet);

render();
