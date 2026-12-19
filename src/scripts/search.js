import {getData} from '../services/store.js';
import {searchAll} from '../services/filter.js';
import {formatJalaliDate, toPersianDigits} from '../utils/persian.js';
import {initShell, escapeHtml, postTypeLabel} from './shell.js';

initShell();

const input = document.querySelector('[data-page-search-input]');
const form = document.querySelector('[data-page-search-form]');
const resultsEl = document.querySelector('[data-page-search-results]');
const params = new URLSearchParams(window.location.search);

function render(q) {
  if (!resultsEl) return;
  const trimmed = q.trim();
  const next = trimmed ? `${window.location.pathname}?q=${encodeURIComponent(trimmed)}` : window.location.pathname;
  window.history.replaceState(null, '', next);

  if (!trimmed) {
    resultsEl.innerHTML = `<div class="state-box"><h2 class="state-box__title">چه چیزی را جست‌وجو می‌کنید؟</h2><p class="state-box__desc">نام معاونت، موضوع خبر، عنوان دوره یا پرسشنامه را در کادر بالا وارد کنید. حروف «ي/ی»، «ك/ک»، نیم‌فاصله و ارقام فارسی و انگلیسی یکسان‌سازی می‌شوند.</p></div>`;
    return;
  }

  const res = searchAll(getData(), trimmed);
  const total = res.posts.length + res.departments.length + res.courses.length + res.forms.length;

  if (total === 0) {
    resultsEl.innerHTML = `<div class="state-box"><h2 class="state-box__title">نتیجه‌ای پیدا نشد</h2><p class="state-box__desc">برای «${escapeHtml(trimmed)}» موردی در پایگاه ثبت نشده است.</p></div>`;
    return;
  }

  const blocks = [`<p style="color:var(--muted);font-size:0.92rem;margin-block-end:20px;"><strong class="tabular">${toPersianDigits(total)}</strong> نتیجه برای «${escapeHtml(trimmed)}»</p>`];

  if (res.posts.length) {
    blocks.push(`
      <section style="margin-block-end:32px;">
        <h2 style="font-size:1.2rem;margin-block-end:12px;">اخبار و اطلاعیه‌ها (${toPersianDigits(res.posts.length)})</h2>
        <div class="news-rows">
          ${res.posts
            .map(
              (p) => `
            <a href="./article.html?slug=${encodeURIComponent(p.slug)}" class="news-row">
              <div class="news-row__body">
                <span class="kicker">${escapeHtml(postTypeLabel(p.type))}</span>
                <h3 class="news-row__title">${escapeHtml(p.title)}</h3>
                <p class="news-row__summary">${escapeHtml(p.summary)}</p>
              </div>
              <span class="news-row__date tabular">${escapeHtml(formatJalaliDate(p.publishedAt))}</span>
            </a>`
            )
            .join('')}
        </div>
      </section>`);
  }

  if (res.departments.length) {
    blocks.push(`
      <section style="margin-block-end:32px;">
        <h2 style="font-size:1.2rem;margin-block-end:12px;">معاونت‌ها (${toPersianDigits(res.departments.length)})</h2>
        <div class="card-grid">
          ${res.departments
            .map(
              (d) => `
            <a href="./department.html?slug=${encodeURIComponent(d.slug)}" class="post-card">
              <div class="post-card__body">
                <h3 class="post-card__title">${escapeHtml(d.name)}</h3>
                <p class="post-card__summary">${escapeHtml(d.shortDesc)}</p>
              </div>
            </a>`
            )
            .join('')}
        </div>
      </section>`);
  }

  if (res.courses.length) {
    blocks.push(`
      <section style="margin-block-end:32px;">
        <h2 style="font-size:1.2rem;margin-block-end:12px;">دوره‌ها (${toPersianDigits(res.courses.length)})</h2>
        <div class="card-grid">
          ${res.courses
            .map(
              (c) => `
            <a href="./course.html?id=${encodeURIComponent(c.id)}" class="post-card">
              <div class="post-card__body">
                <h3 class="post-card__title">${escapeHtml(c.title)}</h3>
                <p class="post-card__summary">${escapeHtml(c.summary)}</p>
              </div>
            </a>`
            )
            .join('')}
        </div>
      </section>`);
  }

  if (res.forms.length) {
    blocks.push(`
      <section>
        <h2 style="font-size:1.2rem;margin-block-end:12px;">فرم‌ها (${toPersianDigits(res.forms.length)})</h2>
        <div class="card-grid">
          ${res.forms
            .map(
              (f) => `
            <a href="./form.html?id=${encodeURIComponent(f.id)}" class="post-card">
              <div class="post-card__body">
                <span class="kicker">${f.kind === 'survey' ? 'پرسشنامه' : 'ثبت‌نام'}</span>
                <h3 class="post-card__title">${escapeHtml(f.title)}</h3>
                <p class="post-card__summary">${escapeHtml(f.summary)}</p>
              </div>
            </a>`
            )
            .join('')}
        </div>
      </section>`);
  }

  resultsEl.innerHTML = blocks.join('');
}

const initialQ = params.get('q') || '';
if (input) input.value = initialQ;
render(initialQ);

form?.addEventListener('submit', (e) => {
  e.preventDefault();
  render(input?.value || '');
});
input?.addEventListener('input', () => render(input.value));
