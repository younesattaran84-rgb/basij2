import {getFormById} from '../services/store.js';
import {computeFormStatus, getFormStatusMeta, hasDefinedCapacity} from '../services/status.js';
import {validateStepAnswers} from '../services/validation.js';
import {formatJalaliDateTime, toPersianDigits} from '../utils/persian.js';
import {escapeHtml, showConfirmDialog, arrowLeftSvg, arrowRightSvg} from './shell.js';

/**
 * جریان مستقل و آرام تکمیل ثبت‌نام و پرسشنامه
 * پاسخ‌ها فقط در حافظهٔ همین نشست نگهداری می‌شوند و پس از تأیید یا خروج پاک می‌شوند.
 */

const params = new URLSearchParams(window.location.search);
const formId = params.get('id') || '';
const form = getFormById(formId);

const organizerEl = document.querySelector('[data-form-organizer]');
const root = document.querySelector('[data-form-flow-root]');
const backLink = document.querySelector('[data-form-back]');

// حافظهٔ موقت پاسخ‌های بازدیدکننده (بدون هیچ ذخیره‌ساز پایدار)
let answers = {};
let dirty = false;
let stepIdx = 0; // آخرین مرحله = مرور و تأیید (اگر فرم بیش از ۱ سؤال دارد)
let fieldErrors = {};
let submitted = false;
let submitting = false;

function handleLeave(e) {
  if (!dirty || submitted) return;
  e.preventDefault();
  const target = e.currentTarget.href;
  showConfirmDialog({
    title: 'خروج بدون تکمیل فرم؟',
    message: 'اطلاعات واردشده در این نشست پاک خواهد شد. آیا مطمئن هستید؟',
    confirmText: 'بله، خروج',
    cancelText: 'ادامهٔ تکمیل',
    danger: true,
  }).then((ok) => {
    if (ok) {
      answers = {};
      dirty = false;
      window.location.href = target;
    }
  });
}

backLink?.addEventListener('click', handleLeave);

if (!root) throw new Error('Form flow root missing');

if (!form || form.publishState === 'draft') {
  document.title = 'صفحه پیدا نشد | مرکز فرم‌ها';
  root.innerHTML = `
    <div class="container" style="padding-block:48px;">
      <div class="state-box">
        <h1 class="state-box__title">صفحه پیدا نشد</h1>
        <p class="state-box__desc">فرم مورد نظر وجود ندارد یا هنوز منتشر نشده است.</p>
        <a href="./forms.html" class="btn btn--primary btn--sm">بازگشت به مرکز فرم‌ها</a>
      </div>
    </div>`;
} else {
  const status = computeFormStatus(form);
  const meta = getFormStatusMeta(status);
  document.title = `${form.title} | مرکز فرم‌ها`;
  if (organizerEl) organizerEl.textContent = form.organizer || '';

  if (status !== 'open') {
    const reasonMap = {
      upcoming: `زمان شروع این فرم هنوز فرا نرسیده است. شروع از ${formatJalaliDateTime(form.startsAt)}.`,
      full: 'ظرفیت تعریف‌شده برای این برنامه تکمیل شده است.',
      ended: `مهلت تکمیل این فرم در تاریخ ${formatJalaliDateTime(form.endsAt)} به پایان رسیده است.`,
      archived: 'این فرم بایگانی شده و دیگر فعال نیست.',
    };
    root.innerHTML = `
      <div class="container" style="padding-block:48px;max-inline-size:660px;">
        <div class="state-box">
          <span class="status-label ${meta.cssClass}">${escapeHtml(meta.label)}</span>
          <h1 class="state-box__title">${escapeHtml(form.title)}</h1>
          <p class="state-box__desc">${escapeHtml(reasonMap[status] || 'این فرم در حال حاضر در دسترس نیست.')}</p>
          <a href="./forms.html" class="btn btn--primary btn--sm">مشاهدهٔ فرم‌های باز دیگر</a>
        </div>
      </div>`;
  } else {
    const steps = Array.isArray(form.steps) && form.steps.length ? form.steps : [];
    const totalVisualSteps = steps.length + 1; // +۱ برای مرحلهٔ مرور و تأیید

    const toranjSvg = `
      <svg class="form-rail__toranj" viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <circle cx="100" cy="100" r="90" stroke="currentColor" stroke-width="1.4"></circle>
        <circle cx="100" cy="100" r="68" stroke="currentColor" stroke-width="1.1"></circle>
        <path d="M100 10 C125 55, 145 75, 190 100 C145 125, 125 145, 100 190 C75 145, 55 125, 10 100 C55 75, 75 55, 100 10 Z" stroke="currentColor" stroke-width="1.2"></path>
        <path d="M100 34 C118 66, 134 82, 166 100 C134 118, 118 134, 100 166 C82 134, 66 118, 34 100 C66 82, 82 66, 100 34 Z" stroke="currentColor" stroke-width="1"></path>
      </svg>`;

    const renderField = (q) => {
      const val = answers[q.id];
      const err = fieldErrors[q.id];
      const errOther = fieldErrors[`${q.id}__other`];
      const reqMark = q.required ? '<span class="field__req" aria-hidden="true">*</span>' : '';
      const hintHtml = q.hint ? `<p class="field__hint" id="hint-${escapeHtml(q.id)}">${escapeHtml(q.hint)}</p>` : '';
      const errHtml = err ? `<p class="field__error" role="alert" id="err-${escapeHtml(q.id)}">${escapeHtml(err)}</p>` : '';
      const described = [q.hint ? `hint-${q.id}` : '', err ? `err-${q.id}` : ''].filter(Boolean).join(' ');
      const descAttr = described ? `aria-describedby="${escapeHtml(described)}"` : '';

      if (q.type === 'text') {
        return `
          <div class="field">
            <label for="f-${escapeHtml(q.id)}" class="field__label">${escapeHtml(q.label)}${reqMark}</label>
            ${hintHtml}
            <input id="f-${escapeHtml(q.id)}" name="${escapeHtml(q.id)}" type="text" class="input" value="${escapeHtml(val || '')}" ${q.required ? 'required' : ''} ${err ? 'aria-invalid="true"' : ''} ${descAttr} data-q-input="${escapeHtml(q.id)}" />
            ${errHtml}
          </div>`;
      }

      if (q.type === 'number') {
        return `
          <div class="field">
            <label for="f-${escapeHtml(q.id)}" class="field__label">${escapeHtml(q.label)}${reqMark}</label>
            ${hintHtml}
            <input id="f-${escapeHtml(q.id)}" name="${escapeHtml(q.id)}" type="text" inputmode="numeric" class="input tabular" value="${escapeHtml(val || '')}" ${q.required ? 'required' : ''} ${err ? 'aria-invalid="true"' : ''} ${descAttr} data-q-input="${escapeHtml(q.id)}" />
            ${errHtml}
          </div>`;
      }

      if (q.type === 'textarea') {
        return `
          <div class="field">
            <label for="f-${escapeHtml(q.id)}" class="field__label">${escapeHtml(q.label)}${reqMark}</label>
            ${hintHtml}
            <textarea id="f-${escapeHtml(q.id)}" name="${escapeHtml(q.id)}" class="textarea" ${q.required ? 'required' : ''} ${err ? 'aria-invalid="true"' : ''} ${descAttr} data-q-input="${escapeHtml(q.id)}">${escapeHtml(val || '')}</textarea>
            ${errHtml}
          </div>`;
      }

      if (q.type === 'select') {
        return `
          <div class="field">
            <label for="f-${escapeHtml(q.id)}" class="field__label">${escapeHtml(q.label)}${reqMark}</label>
            ${hintHtml}
            <select id="f-${escapeHtml(q.id)}" name="${escapeHtml(q.id)}" class="select" ${q.required ? 'required' : ''} ${err ? 'aria-invalid="true"' : ''} ${descAttr} data-q-input="${escapeHtml(q.id)}">
              <option value="">انتخاب کنید…</option>
              ${(q.options || [])
                .map((opt) => `<option value="${escapeHtml(opt)}" ${val === opt ? 'selected' : ''}>${escapeHtml(opt)}</option>`)
                .join('')}
            </select>
            ${errHtml}
          </div>`;
      }

      if (q.type === 'radio') {
        const showOther = q.otherOption && val === q.otherOption;
        return `
          <fieldset class="field" style="border:0;padding:0;margin:0;">
            <legend class="field__label" style="margin-block-end:6px;">${escapeHtml(q.label)}${reqMark}</legend>
            ${hintHtml}
            <div class="option-list">
              ${(q.options || [])
                .map(
                  (opt, i) => `
                <label class="option-row">
                  <input type="radio" id="f-${escapeHtml(q.id)}-${i}" name="${escapeHtml(q.id)}" value="${escapeHtml(opt)}" ${val === opt ? 'checked' : ''} data-q-radio="${escapeHtml(q.id)}" />
                  <span>${escapeHtml(opt)}</span>
                </label>`
                )
                .join('')}
            </div>
            ${
              showOther
                ? `<div class="field" style="margin-block-start:8px;">
                     <label for="f-${escapeHtml(q.id)}__other" class="field__label">توضیح گزینهٔ «${escapeHtml(q.otherOption)}»${reqMark}</label>
                     <input id="f-${escapeHtml(q.id)}__other" type="text" class="input" value="${escapeHtml(answers[`${q.id}__other`] || '')}" ${errOther ? 'aria-invalid="true"' : ''} data-q-other="${escapeHtml(q.id)}" />
                     ${errOther ? `<p class="field__error" role="alert">${escapeHtml(errOther)}</p>` : ''}
                   </div>`
                : ''
            }
            ${errHtml}
          </fieldset>`;
      }

      if (q.type === 'checkbox') {
        const selected = Array.isArray(val) ? val : [];
        const showOther = q.otherOption && selected.includes(q.otherOption);
        return `
          <fieldset class="field" style="border:0;padding:0;margin:0;">
            <legend class="field__label" style="margin-block-end:6px;">${escapeHtml(q.label)}${reqMark}</legend>
            ${hintHtml}
            <div class="option-list">
              ${(q.options || [])
                .map(
                  (opt, i) => `
                <label class="option-row">
                  <input type="checkbox" id="f-${escapeHtml(q.id)}-${i}" name="${escapeHtml(q.id)}" value="${escapeHtml(opt)}" ${selected.includes(opt) ? 'checked' : ''} data-q-check="${escapeHtml(q.id)}" />
                  <span>${escapeHtml(opt)}</span>
                </label>`
                )
                .join('')}
            </div>
            ${
              showOther
                ? `<div class="field" style="margin-block-start:8px;">
                     <label for="f-${escapeHtml(q.id)}__other" class="field__label">توضیح گزینهٔ «${escapeHtml(q.otherOption)}»</label>
                     <input id="f-${escapeHtml(q.id)}__other" type="text" class="input" value="${escapeHtml(answers[`${q.id}__other`] || '')}" ${errOther ? 'aria-invalid="true"' : ''} data-q-other="${escapeHtml(q.id)}" />
                     ${errOther ? `<p class="field__error" role="alert">${escapeHtml(errOther)}</p>` : ''}
                   </div>`
                : ''
            }
            ${errHtml}
          </fieldset>`;
      }

      if (q.type === 'scale') {
        const labels = q.scaleLabels || ['۱', '۲', '۳', '۴', '۵'];
        return `
          <fieldset class="field" style="border:0;padding:0;margin:0;">
            <legend class="field__label" style="margin-block-end:6px;">${escapeHtml(q.label)}${reqMark}</legend>
            ${hintHtml}
            <div class="scale-grid">
              ${[1, 2, 3, 4, 5]
                .map(
                  (n, idx) => `
                <label class="scale-opt">
                  <input type="radio" id="f-${escapeHtml(q.id)}-${n}" name="${escapeHtml(q.id)}" value="${n}" ${String(val) === String(n) ? 'checked' : ''} data-q-radio="${escapeHtml(q.id)}" />
                  <span class="scale-opt__num tabular">${toPersianDigits(n)}</span>
                  <span>${escapeHtml(labels[idx] || '')}</span>
                </label>`
                )
                .join('')}
            </div>
            ${errHtml}
          </fieldset>`;
      }

      return '';
    };

    const renderReviewStep = () => {
      const rows = [];
      steps.forEach((s, si) => {
        (s.questions || []).forEach((q) => {
          const v = answers[q.id];
          let display = '—';
          if (Array.isArray(v)) {
            display = v.length ? v.join('، ') : 'بدون انتخاب';
            if (q.otherOption && v.includes(q.otherOption) && answers[`${q.id}__other`]) {
              display += ` (${answers[`${q.id}__other`]})`;
            }
          } else if (v !== undefined && String(v).trim() !== '') {
            display = q.type === 'scale' ? `${toPersianDigits(v)} از ۵` : String(v);
            if (q.otherOption && v === q.otherOption && answers[`${q.id}__other`]) {
              display += ` (${answers[`${q.id}__other`]})`;
            }
          }
          rows.push(`
            <div class="review-row">
              <div>
                <div class="review-row__label">${escapeHtml(q.label)}</div>
                <div class="review-row__val">${escapeHtml(display)}</div>
              </div>
              <button type="button" class="btn btn--ghost btn--sm" data-edit-step="${si}">ویرایش</button>
            </div>`);
        });
      });

      return `
        <div class="form-step-panel">
          <div>
            <h2 style="font-size:1.3rem;">مرور و تأیید نهایی</h2>
            <p style="font-size:0.92rem;color:var(--muted);margin-block-start:4px;">پیش از ثبت آزمایشی، پاسخ‌های خود را بررسی کنید. با انتخاب «ویرایش» می‌توانید به همان گام برگردید.</p>
          </div>
          <div class="review-list">${rows.join('')}</div>
          <div style="background:var(--paper);border:1px solid var(--line);border-radius:var(--radius-md);padding:12px 14px;font-size:0.88rem;color:var(--ink-secondary);">
            یادآوری: این فرم آزمایشی است و با فشردن دکمهٔ تأیید، هیچ اطلاعاتی به سرور ارسال یا در حافظهٔ مرورگر ذخیره نمی‌شود.
          </div>
        </div>`;
    };

    const renderSuccess = () => {
      root.innerHTML = `
        <div class="container" style="padding-block:52px;max-inline-size:620px;">
          <div class="form-canvas" style="align-items:center;text-align:center;">
            <svg class="success-check" viewBox="0 0 56 56" fill="none" aria-hidden="true">
              <circle cx="28" cy="28" r="24" stroke="currentColor" stroke-width="2.5"></circle>
              <path d="m17 29 7 7 15-16" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></path>
            </svg>
            <h1 style="font-size:1.5rem;">فرم با موفقیت تکمیل شد</h1>
            <p style="font-size:1rem;color:var(--ink-secondary);line-height:1.9;max-inline-size:48ch;">
              این فرم آزمایشی است و اطلاعاتی به سرور ارسال نشد.
            </p>
            <p style="font-size:0.88rem;color:var(--muted);">پاسخ‌های موقت این نشست بلافاصله پاک شدند و هیچ شمارهٔ پیگیری رسمی تولید نشده است.</p>
            <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-block-start:8px;">
              <a href="./forms.html" class="btn btn--primary btn--sm">بازگشت به مرکز فرم‌ها</a>
              <a href="./index.html" class="btn btn--secondary btn--sm">بازگشت به خانه</a>
            </div>
          </div>
        </div>`;
    };

    const render = () => {
      if (submitted) {
        renderSuccess();
        return;
      }

      const isReview = stepIdx === steps.length;
      const currentStep = isReview ? null : steps[stepIdx];
      const progressRatio = (stepIdx + 1) / totalVisualSteps;

      const stepItemsHtml = [
        ...steps.map(
          (s, i) => `
          <li class="step-item ${i === stepIdx ? 'is-active' : i < stepIdx ? 'is-done' : ''}">
            <span class="step-item__num tabular">${i < stepIdx ? '✓' : toPersianDigits(i + 1)}</span>
            <span>${escapeHtml(s.title)}</span>
          </li>`
        ),
        `<li class="step-item ${isReview ? 'is-active' : ''}">
          <span class="step-item__num tabular">${toPersianDigits(totalVisualSteps)}</span>
          <span>مرور و تأیید</span>
        </li>`,
      ].join('');

      root.innerHTML = `
        <div class="container form-flow">
          <aside class="form-rail">
            ${toranjSvg}
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;position:relative;z-index:1;">
              <span class="kicker">${form.kind === 'survey' ? 'پرسشنامهٔ ناشناس' : 'ثبت‌نام برنامه'}</span>
              <span class="status-label ${meta.cssClass}">${escapeHtml(meta.label)}</span>
            </div>
            <h1 style="font-size:1.3rem;position:relative;z-index:1;">${escapeHtml(form.title)}</h1>
            <p style="font-size:0.9rem;color:var(--muted);line-height:1.8;position:relative;z-index:1;">${escapeHtml(form.summary)}</p>
            <div class="meta-row" style="position:relative;z-index:1;padding-block-start:6px;border-block-start:1px solid var(--line);">
              <span class="tabular">مهلت: ${escapeHtml(formatJalaliDateTime(form.endsAt))}</span>
              ${hasDefinedCapacity(form) ? `<span class="meta-sep" aria-hidden="true">·</span><span class="tabular">ظرفیت: ${toPersianDigits(form.filledCount || 0)} از ${toPersianDigits(form.capacity)}</span>` : ''}
            </div>

            <div class="mobile-progress">
              <div style="display:flex;justify-content:space-between;font-size:0.84rem;font-weight:700;color:var(--brand-indigo);">
                <span class="tabular">گام ${toPersianDigits(stepIdx + 1)} از ${toPersianDigits(totalVisualSteps)}</span>
                <span>${escapeHtml(isReview ? 'مرور و تأیید' : currentStep.title)}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="transform:scaleX(${progressRatio});"></div>
              </div>
            </div>

            <ol class="step-list" style="display:none;" data-desktop-steps>
              ${stepItemsHtml}
            </ol>
          </aside>

          <form class="form-canvas" novalidate data-active-form>
            ${
              isReview
                ? renderReviewStep()
                : `<div class="form-step-panel">
                     <div>
                       <h2 style="font-size:1.35rem;">${escapeHtml(currentStep.title)}</h2>
                       ${currentStep.description ? `<p style="font-size:0.92rem;color:var(--muted);margin-block-start:4px;">${escapeHtml(currentStep.description)}</p>` : ''}
                     </div>
                     ${(currentStep.questions || []).map(renderField).join('')}
                   </div>`
            }

            <div class="form-nav-actions form-nav-actions--sticky">
              ${
                stepIdx > 0
                  ? `<button type="button" class="btn btn--secondary" data-step-prev>${arrowRightSvg()}<span>قبلی</span></button>`
                  : `<span></span>`
              }
              <button type="submit" class="btn ${isReview ? 'btn--green' : 'btn--primary'}" ${submitting ? 'disabled' : ''}>
                <span>${isReview ? (submitting ? 'در حال ثبت…' : 'تأیید و ثبت آزمایشی') : 'ادامه'}</span>
                ${isReview ? '' : arrowLeftSvg()}
              </button>
            </div>
          </form>
        </div>
      `;

      // نمایش فهرست مراحل در دسکتاپ
      const deskSteps = root.querySelector('[data-desktop-steps]');
      if (deskSteps && window.innerWidth >= 960) deskSteps.style.display = 'flex';

      // اتصال رویدادهای ورودی
      root.querySelectorAll('[data-q-input]').forEach((el) => {
        el.addEventListener('input', () => {
          answers[el.dataset.qInput] = el.value;
          dirty = true;
        });
        el.addEventListener('change', () => {
          answers[el.dataset.qInput] = el.value;
          dirty = true;
        });
      });

      root.querySelectorAll('[data-q-other]').forEach((el) => {
        el.addEventListener('input', () => {
          answers[`${el.dataset.qOther}__other`] = el.value;
          dirty = true;
        });
      });

      root.querySelectorAll('[data-q-radio]').forEach((el) => {
        el.addEventListener('change', () => {
          answers[el.dataset.qRadio] = el.value;
          dirty = true;
          const q = currentStep?.questions.find((item) => item.id === el.dataset.qRadio);
          if (q?.otherOption) render();
        });
      });

      root.querySelectorAll('[data-q-check]').forEach((el) => {
        el.addEventListener('change', () => {
          const qid = el.dataset.qCheck;
          const cur = Array.isArray(answers[qid]) ? [...answers[qid]] : [];
          if (el.checked) {
            if (!cur.includes(el.value)) cur.push(el.value);
          } else {
            const idx = cur.indexOf(el.value);
            if (idx >= 0) cur.splice(idx, 1);
          }
          answers[qid] = cur;
          dirty = true;
          const q = currentStep?.questions.find((item) => item.id === qid);
          if (q?.otherOption) render();
        });
      });

      root.querySelectorAll('[data-edit-step]').forEach((b) => {
        b.addEventListener('click', () => {
          stepIdx = Number(b.dataset.editStep);
          fieldErrors = {};
          render();
          window.scrollTo({top: 0, behavior: 'smooth'});
        });
      });

      root.querySelector('[data-step-prev]')?.addEventListener('click', () => {
        stepIdx = Math.max(0, stepIdx - 1);
        fieldErrors = {};
        render();
        window.scrollTo({top: 0, behavior: 'smooth'});
      });

      root.querySelector('[data-active-form]')?.addEventListener('submit', (e) => {
        e.preventDefault();
        if (submitting) return;

        if (!isReview) {
          const res = validateStepAnswers(currentStep, answers);
          if (!res.valid) {
            fieldErrors = res.fieldErrors;
            render();
            const firstErrKey = Object.keys(res.fieldErrors)[0];
            const badEl = root.querySelector(`[id^="f-${firstErrKey}"]`);
            badEl?.focus();
            badEl?.scrollIntoView({behavior: 'smooth', block: 'center'});
            return;
          }
          fieldErrors = {};
          stepIdx += 1;
          render();
          window.scrollTo({top: 0, behavior: 'smooth'});
        } else {
          submitting = true;
          render();
          window.setTimeout(() => {
            // پاک‌سازی کامل حافظهٔ موقت پاسخ‌های بازدیدکننده پس از تأیید آزمایشی
            answers = {};
            dirty = false;
            submitting = false;
            submitted = true;
            render();
            window.scrollTo({top: 0, behavior: 'smooth'});
          }, 260);
        }
      });
    };

    window.addEventListener('resize', () => {
      const deskSteps = root.querySelector('[data-desktop-steps]');
      if (deskSteps) deskSteps.style.display = window.innerWidth >= 960 ? 'flex' : 'none';
    });

    render();
  }
}
