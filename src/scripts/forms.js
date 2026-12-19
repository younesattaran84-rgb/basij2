import {getData} from '../services/store.js';
import {filterForms} from '../services/filter.js';
import {computeFormStatus, getFormStatusMeta, getFormCtaLabel, hasDefinedCapacity} from '../services/status.js';
import {formatJalaliDate, toPersianDigits} from '../utils/persian.js';
import {initShell, escapeHtml} from './shell.js';

initShell();

const data = getData();
const params = new URLSearchParams(window.location.search);

const regRoot = document.querySelector('[data-forms-register]');
const surveyRoot = document.querySelector('[data-forms-survey]');
const regSection = document.querySelector('[data-group-register]');
const surveySection = document.querySelector('[data-group-survey]');

const kindSel = document.querySelector('[data-form-kind]');
const deptSel = document.querySelector('[data-form-dept]');
const statusSel = document.querySelector('[data-form-status]');

if (deptSel) {
  deptSel.innerHTML =
    `<option value="all">همهٔ معاونت‌ها</option>` +
    data.departments.map((d) => `<option value="${escapeHtml(d.id)}">${escapeHtml(d.name)}</option>`).join('');
  deptSel.value = params.get('department') || 'all';
}
if (kindSel) kindSel.value = params.get('kind') || 'all';
if (statusSel) statusSel.value = params.get('status') || 'all';

function renderCard(f) {
  const st = computeFormStatus(f);
  const meta = getFormStatusMeta(st);
  const isOpen = st === 'open';
  const capText = hasDefinedCapacity(f)
    ? `<span>ظرفیت: <span class="tabular">${toPersianDigits(f.filledCount || 0)} از ${toPersianDigits(f.capacity)}</span></span>`
    : '';

  return `
    <article class="post-card">
      <div class="post-card__body">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span class="kicker">${escapeHtml(f.organizer)}</span>
          <span class="status-label ${meta.cssClass}">${escapeHtml(meta.label)}</span>
        </div>
        <h3 class="post-card__title">${escapeHtml(f.title)}</h3>
        <p class="post-card__summary">${escapeHtml(f.summary)}</p>
        <div class="meta-row" style="margin-block-start:4px;">
          <span class="tabular">مهلت: ${escapeHtml(formatJalaliDate(f.endsAt))}</span>
          <span class="meta-sep" aria-hidden="true">·</span>
          <span class="tabular">${toPersianDigits(f.approxMinutes || 2)} دقیقه</span>
          ${capText ? `<span class="meta-sep" aria-hidden="true">·</span>${capText}` : ''}
        </div>
        <div class="post-card__foot" style="padding-block-start:12px;">
          <a href="./form.html?id=${encodeURIComponent(f.id)}" class="btn ${isOpen ? 'btn--primary' : 'btn--secondary'} btn--sm" style="inline-size:100%;">
            ${escapeHtml(getFormCtaLabel(f, st))}
          </a>
        </div>
      </div>
    </article>`;
}

function render() {
  const kind = kindSel?.value || 'all';
  const dept = deptSel?.value || 'all';
  const status = statusSel?.value || 'all';

  const regs = filterForms(data.forms, {kind: 'register', departmentId: dept, status});
  const surveys = filterForms(data.forms, {kind: 'survey', departmentId: dept, status});

  if (regSection) regSection.hidden = kind === 'survey';
  if (surveySection) surveySection.hidden = kind === 'register';

  if (regRoot) {
    regRoot.innerHTML = regs.length
      ? regs.map(renderCard).join('')
      : `<div class="state-box" style="grid-column:1/-1;"><p class="state-box__desc">ثبت‌نامی با این فیلتر پیدا نشد.</p></div>`;
  }
  if (surveyRoot) {
    surveyRoot.innerHTML = surveys.length
      ? surveys.map(renderCard).join('')
      : `<div class="state-box" style="grid-column:1/-1;"><p class="state-box__desc">پرسشنامه‌ای با این فیلتر پیدا نشد.</p></div>`;
  }
}

kindSel?.addEventListener('change', render);
deptSel?.addEventListener('change', render);
statusSel?.addEventListener('change', render);
render();
