import {getData, getCourseById, getFormById} from '../services/store.js';
import {filterCourses} from '../services/filter.js';
import {computeFormStatus, getFormStatusMeta, getFormCtaLabel} from '../services/status.js';
import {formatJalaliDate, toPersianDigits} from '../utils/persian.js';
import {initShell, escapeHtml, arrowLeftSvg} from './shell.js';

initShell();

const data = getData();
const listRoot = document.querySelector('[data-courses-grid]');
const detailRoot = document.querySelector('[data-course-detail]');

function deptName(id) {
  return data.departments.find((d) => d.id === id)?.name || '';
}

function courseStatusBadge(status) {
  const map = {
    open: {label: 'در حال ثبت‌نام', cls: 'status-label--open'},
    upcoming: {label: 'به‌زودی', cls: 'status-label--upcoming'},
    full: {label: 'ظرفیت تکمیل', cls: 'status-label--full'},
    ended: {label: 'برگزار شده', cls: 'status-label--ended'},
  };
  return map[status] || map.ended;
}

if (listRoot) {
  const params = new URLSearchParams(window.location.search);
  const deptSel = document.querySelector('[data-course-dept]');
  const statusSel = document.querySelector('[data-course-status]');

  if (deptSel) {
    deptSel.innerHTML =
      `<option value="all">همهٔ معاونت‌ها</option>` +
      data.departments.map((d) => `<option value="${escapeHtml(d.id)}">${escapeHtml(d.name)}</option>`).join('');
    deptSel.value = params.get('department') || 'all';
  }
  if (statusSel) {
    statusSel.value = params.get('status') || 'all';
  }

  const renderCourses = () => {
    const items = filterCourses(data.courses, {
      departmentId: deptSel?.value || 'all',
      status: statusSel?.value || 'all',
    });
    if (!items.length) {
      listRoot.innerHTML = `<div class="state-box" style="grid-column:1/-1;"><h2 class="state-box__title">دوره‌ای با این فیلتر پیدا نشد</h2></div>`;
      return;
    }
    listRoot.innerHTML = items
      .map((c) => {
        const badge = courseStatusBadge(c.status);
        return `
        <article class="post-card">
          <div class="post-card__body">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span class="kicker">${escapeHtml(deptName(c.departmentId))}</span>
              <span class="status-label ${badge.cls}">${escapeHtml(badge.label)}</span>
            </div>
            <h2 class="post-card__title"><a href="./course.html?id=${encodeURIComponent(c.id)}">${escapeHtml(c.title)}</a></h2>
            <p class="post-card__summary">${escapeHtml(c.summary)}</p>
            <div class="meta-row" style="margin-block-start:4px;">
              <span>${escapeHtml(c.format)}</span>
              <span class="meta-sep" aria-hidden="true">·</span>
              <span class="tabular">مهلت: ${escapeHtml(formatJalaliDate(c.deadline))}</span>
            </div>
            <div class="post-card__foot">
              <a href="./course.html?id=${encodeURIComponent(c.id)}" class="link-arrow">
                <span class="link-arrow__text">مشاهدهٔ دوره</span>${arrowLeftSvg()}
              </a>
            </div>
          </div>
        </article>`;
      })
      .join('');
  };

  deptSel?.addEventListener('change', renderCourses);
  statusSel?.addEventListener('change', renderCourses);
  renderCourses();
}

if (detailRoot) {
  const id = new URLSearchParams(window.location.search).get('id') || '';
  const course = getCourseById(id);

  if (!course) {
    document.title = 'صفحه پیدا نشد | بسیج دانشجویی دانشگاه فرهنگیان استان اصفهان';
    detailRoot.innerHTML = `
      <div class="container page-body">
        <div class="state-box">
          <h1 class="state-box__title">صفحه پیدا نشد</h1>
          <p class="state-box__desc">دورهٔ مورد نظر وجود ندارد.</p>
          <a href="./courses.html" class="btn btn--primary btn--sm">بازگشت به فهرست دوره‌ها</a>
        </div>
      </div>`;
  } else {
    document.title = `${course.title} | بسیج دانشجویی دانشگاه فرهنگیان استان اصفهان`;
    const dept = data.departments.find((d) => d.id === course.departmentId);
    const linkedForm = course.formId ? getFormById(course.formId) : null;
    const fStatus = linkedForm ? computeFormStatus(linkedForm) : null;
    const fMeta = fStatus ? getFormStatusMeta(fStatus) : null;

    detailRoot.innerHTML = `
      <section class="page-head">
        <div class="container">
          <nav class="breadcrumb" aria-label="مسیر راهنما">
            <a href="./index.html">خانه</a>
            <span aria-hidden="true">/</span>
            <a href="./courses.html">دوره‌ها</a>
            <span aria-hidden="true">/</span>
            <span class="breadcrumb__current">${escapeHtml(course.title)}</span>
          </nav>
          <div class="meta-row" style="margin-block-end:10px;">
            <span class="kicker">${escapeHtml(dept?.name || '')}</span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span>${escapeHtml(course.format)}</span>
          </div>
          <h1 class="page-head__title">${escapeHtml(course.title)}</h1>
          <p class="page-head__lead">${escapeHtml(course.summary)}</p>
        </div>
      </section>

      <div class="container page-body about-grid">
        <div class="info-panel">
          <h2 style="font-size:1.25rem;">سرفصل‌ها</h2>
          <ol style="display:flex;flex-direction:column;gap:12px;">
            ${(course.syllabus || [])
              .map(
                (s, i) => `
              <li style="display:flex;gap:12px;align-items:baseline;">
                <span class="tabular" style="font-weight:800;color:var(--brand-indigo);">${toPersianDigits(i + 1)}.</span>
                <span style="line-height:1.8;">${escapeHtml(s)}</span>
              </li>`
              )
              .join('')}
          </ol>
        </div>

        <aside class="info-panel">
          <h2 style="font-size:1.15rem;">مشخصات برگزاری</h2>
          <dl class="dl-list">
            <div class="dl-row"><dt>برگزارکننده</dt><dd>${escapeHtml(dept?.name || '—')}</dd></div>
            <div class="dl-row"><dt>مخاطب</dt><dd>${escapeHtml(course.audience || '—')}</dd></div>
            <div class="dl-row"><dt>شیوه</dt><dd>${escapeHtml(course.format || '—')}</dd></div>
            <div class="dl-row"><dt>زمان</dt><dd>${escapeHtml(course.schedule || '—')}</dd></div>
            <div class="dl-row"><dt>محل</dt><dd>${escapeHtml(course.location || '—')}</dd></div>
            ${course.capacity ? `<div class="dl-row"><dt>ظرفیت</dt><dd class="tabular">${toPersianDigits(course.capacity)} نفر</dd></div>` : ''}
            <div class="dl-row"><dt>مهلت</dt><dd class="tabular">${escapeHtml(formatJalaliDate(course.deadline))}</dd></div>
          </dl>

          ${
            linkedForm
              ? `<div style="display:flex;flex-direction:column;gap:10px;padding-block-start:8px;border-block-start:1px solid var(--line);">
                   <div style="display:flex;align-items:center;justify-content:space-between;">
                     <span style="font-size:0.86rem;color:var(--muted);">وضعیت فرم مرتبط</span>
                     <span class="status-label ${fMeta.cssClass}">${escapeHtml(fMeta.label)}</span>
                   </div>
                   <a href="./form.html?id=${encodeURIComponent(linkedForm.id)}" class="btn ${fStatus === 'open' ? 'btn--primary' : 'btn--secondary'}">
                     ${escapeHtml(getFormCtaLabel(linkedForm, fStatus))}
                   </a>
                 </div>`
              : `<p style="font-size:0.88rem;color:var(--muted);padding-block-start:8px;border-block-start:1px solid var(--line);">
                   برای این دوره هنوز فرم ثبت‌نام جداگانه‌ای تعریف نشده است.
                 </p>`
          }
        </aside>
      </div>
    `;
  }
}
