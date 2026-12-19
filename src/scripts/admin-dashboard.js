import {getData} from '../services/store.js';
import {computeFormStatus} from '../services/status.js';
import {formatJalaliDateTime, toPersianDigits} from '../utils/persian.js';
import {escapeHtml, postTypeLabel} from './shell.js';
import {initAdminChrome} from './admin-shared.js';

initAdminChrome(() => render());

function render() {
  const data = getData();
  const openForms = data.forms.filter((f) => computeFormStatus(f) === 'open');
  const draftPosts = data.posts.filter((p) => p.publishState === 'draft');
  const draftForms = data.forms.filter((f) => f.publishState === 'draft');

  const kpiRoot = document.querySelector('[data-admin-kpis]');
  if (kpiRoot) {
    kpiRoot.innerHTML = `
      <a href="./form-builder.html?filter=open" class="kpi-card">
        <span class="kpi-card__label">فرم‌های باز</span>
        <strong class="kpi-card__value tabular">${toPersianDigits(openForms.length)}</strong>
      </a>
      <a href="./content.html?filter=draft" class="kpi-card">
        <span class="kpi-card__label">محتوای پیش‌نویس</span>
        <strong class="kpi-card__value tabular">${toPersianDigits(draftPosts.length + draftForms.length)}</strong>
      </a>
      <a href="./content.html" class="kpi-card">
        <span class="kpi-card__label">کل مطالب</span>
        <strong class="kpi-card__value tabular">${toPersianDigits(data.posts.length)}</strong>
      </a>
      <a href="./responses.html" class="kpi-card">
        <span class="kpi-card__label">پاسخ‌های ساختگی</span>
        <strong class="kpi-card__value tabular">${toPersianDigits(data.mockResponses.length)}</strong>
      </a>
    `;
  }

  const recentRoot = document.querySelector('[data-admin-recent]');
  if (recentRoot) {
    const items = [...data.posts]
      .sort((a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime())
      .slice(0, 6);

    recentRoot.innerHTML = items
      .map(
        (p) => `
      <tr>
        <td data-label="عنوان"><strong>${escapeHtml(p.title)}</strong></td>
        <td data-label="نوع">${escapeHtml(postTypeLabel(p.type))}</td>
        <td data-label="وضعیت">
          <span class="status-label ${p.publishState === 'published' ? 'status-label--open' : p.publishState === 'draft' ? 'status-label--draft' : 'status-label--ended'}">
            ${p.publishState === 'published' ? 'منتشرشده' : p.publishState === 'draft' ? 'پیش‌نویس' : 'بایگانی'}
          </span>
        </td>
        <td data-label="تاریخ" class="tabular">${escapeHtml(formatJalaliDateTime(p.publishedAt))}</td>
      </tr>`
      )
      .join('');
  }
}

render();
