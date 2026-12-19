import {getData, saveForm, deleteForm, generateId} from '../services/store.js';
import {computeFormStatus, getFormStatusMeta} from '../services/status.js';
import {validateFormDefinition} from '../services/validation.js';
import {relativeISO, toPersianDigits} from '../utils/persian.js';
import {escapeHtml, showToast, showConfirmDialog} from './shell.js';
import {initAdminChrome} from './admin-shared.js';

initAdminChrome(() => {
  editingForm = null;
  renderAll();
});

const listEl = document.querySelector('[data-fb-list]');
const editorEl = document.querySelector('[data-fb-editor]');
const previewEl = document.querySelector('[data-fb-preview]');
const errorsEl = document.querySelector('[data-fb-errors]');

let editingForm = null;
let previewMode = 'desktop';

const Q_TYPES = [
  {value: 'text', label: 'متن کوتاه'},
  {value: 'textarea', label: 'متن تشریحی'},
  {value: 'number', label: 'عدد'},
  {value: 'select', label: 'فهرست انتخابی'},
  {value: 'radio', label: 'تک‌انتخابی'},
  {value: 'checkbox', label: 'چندانتخابی'},
  {value: 'scale', label: 'طیف امتیاز (۱ تا ۵)'},
];

function createEmptyForm() {
  const data = getData();
  const firstDept = data.departments[0];
  return {
    id: generateId('f'),
    kind: 'survey',
    title: '',
    departmentId: firstDept?.id || 'media',
    organizer: firstDept?.name || 'معاونت رسانه',
    summary: '',
    approxMinutes: 2,
    publishState: 'draft',
    startsAt: relativeISO(0, 8, 0).slice(0, 16),
    endsAt: relativeISO(14, 23, 59).slice(0, 16),
    capacity: null,
    filledCount: 0,
    steps: [
      {
        id: 's1',
        title: 'بخش نخست پرسش‌ها',
        description: '',
        questions: [],
      },
    ],
  };
}

function toDatetimeLocal(iso) {
  if (!iso) return '';
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(iso)) return iso;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function cloneFormForEdit(f) {
  return {
    ...JSON.parse(JSON.stringify(f)),
    startsAt: toDatetimeLocal(f.startsAt),
    endsAt: toDatetimeLocal(f.endsAt),
  };
}

document.querySelector('[data-fb-new]')?.addEventListener('click', () => {
  editingForm = createEmptyForm();
  if (errorsEl) errorsEl.innerHTML = '';
  renderEditor();
  renderPreview();
});

document.querySelectorAll('[data-preview-mode]').forEach((b) =>
  b.addEventListener('click', () => {
    previewMode = b.dataset.previewMode;
    document.querySelectorAll('[data-preview-mode]').forEach((x) => x.classList.toggle('is-active', x === b));
    renderPreview();
  })
);

function renderList() {
  if (!listEl) return;
  const data = getData();
  listEl.innerHTML = data.forms
    .map((f) => {
      const st = computeFormStatus(f);
      const meta = getFormStatusMeta(st);
      return `
      <tr>
        <td data-label="عنوان"><strong>${escapeHtml(f.title)}</strong></td>
        <td data-label="نوع">${f.kind === 'survey' ? 'پرسشنامه' : 'ثبت‌نام'}</td>
        <td data-label="وضعیت"><span class="status-label ${meta.cssClass}">${escapeHtml(meta.label)}</span></td>
        <td data-label="عملیات">
          <div class="table-actions">
            <button type="button" class="btn btn--secondary btn--sm" data-fb-edit="${escapeHtml(f.id)}">ویرایش</button>
            <button type="button" class="btn btn--ghost btn--sm" data-fb-archive="${escapeHtml(f.id)}">
              ${f.publishState === 'archived' ? 'بازگردانی' : 'بایگانی'}
            </button>
            ${
              f.publishState === 'published'
                ? `<a href="../form.html?id=${encodeURIComponent(f.id)}" class="btn btn--ghost btn--sm">نمایش عمومی</a>`
                : ''
            }
          </div>
        </td>
      </tr>`;
    })
    .join('');

  listEl.querySelectorAll('[data-fb-edit]').forEach((b) =>
    b.addEventListener('click', () => {
      const found = getData().forms.find((f) => f.id === b.dataset.fbEdit);
      if (!found) return;
      editingForm = cloneFormForEdit(found);
      if (errorsEl) errorsEl.innerHTML = '';
      renderEditor();
      renderPreview();
    })
  );

  listEl.querySelectorAll('[data-fb-archive]').forEach((b) =>
    b.addEventListener('click', () => {
      const found = getData().forms.find((f) => f.id === b.dataset.fbArchive);
      if (!found) return;
      found.publishState = found.publishState === 'archived' ? 'published' : 'archived';
      saveForm(found);
      showToast(found.publishState === 'archived' ? 'فرم بایگانی شد.' : 'فرم دوباره منتشر شد.');
      renderAll();
    })
  );
}

function renderEditor() {
  if (!editorEl) return;
  if (!editingForm) {
    editorEl.innerHTML = `<div class="state-box"><p class="state-box__title">یک فرم را برای ویرایش انتخاب کنید</p><p class="state-box__desc">یا با دکمهٔ «ساخت فرم جدید»، یک ثبت‌نام یا پرسشنامهٔ تازه بسازید و پس از انتشار آزمایشی آن را در فهرست عمومی ببینید.</p></div>`;
    return;
  }

  const data = getData();
  const questions = editingForm.steps[0]?.questions || [];

  editorEl.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:14px;">
      <div class="form-grid-2">
        <div class="field">
          <label class="field__label" for="fb-title">عنوان فرم</label>
          <input id="fb-title" class="input" value="${escapeHtml(editingForm.title)}" placeholder="مثلاً: نظرسنجی کیفیت کارگاه‌ها" />
        </div>
        <div class="field">
          <label class="field__label" for="fb-kind">نوع فرم</label>
          <select id="fb-kind" class="select">
            <option value="survey" ${editingForm.kind === 'survey' ? 'selected' : ''}>پرسشنامه</option>
            <option value="register" ${editingForm.kind === 'register' ? 'selected' : ''}>ثبت‌نام برنامه</option>
          </select>
        </div>
        <div class="field">
          <label class="field__label" for="fb-dept">معاونت برگزارکننده</label>
          <select id="fb-dept" class="select">
            ${data.departments.map((d) => `<option value="${escapeHtml(d.id)}" ${editingForm.departmentId === d.id ? 'selected' : ''}>${escapeHtml(d.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="field__label" for="fb-capacity">ظرفیت (اختیاری)</label>
          <input id="fb-capacity" type="number" min="1" class="input tabular" value="${editingForm.capacity ?? ''}" placeholder="خالی = نامحدود" />
        </div>
        <div class="field">
          <label class="field__label" for="fb-start">زمان شروع</label>
          <input id="fb-start" type="datetime-local" class="input bidi-ltr" value="${escapeHtml(editingForm.startsAt)}" />
        </div>
        <div class="field">
          <label class="field__label" for="fb-end">زمان پایان</label>
          <input id="fb-end" type="datetime-local" class="input bidi-ltr" value="${escapeHtml(editingForm.endsAt)}" />
        </div>
      </div>

      <div class="field">
        <label class="field__label" for="fb-summary">توضیح کوتاه فرم</label>
        <textarea id="fb-summary" class="textarea" style="min-block-size:74px;">${escapeHtml(editingForm.summary)}</textarea>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-block-start:10px;border-block-start:1px solid var(--line);">
        <strong style="font-size:1rem;">سؤال‌ها (${toPersianDigits(questions.length)})</strong>
        <button type="button" class="btn btn--secondary btn--sm" data-fb-add-q>افزودن سؤال</button>
      </div>

      <div class="q-list">
        ${
          questions.length === 0
            ? `<p style="font-size:0.9rem;color:var(--muted);">هنوز سؤالی اضافه نشده است.</p>`
            : questions
                .map(
                  (q, i) => `
              <div class="q-card" data-q-idx="${i}">
                <div class="q-card__head">
                  <strong class="tabular" style="font-size:0.88rem;">سؤال ${toPersianDigits(i + 1)}</strong>
                  <div class="table-actions">
                    <button type="button" class="btn btn--ghost btn--sm" ${i === 0 ? 'disabled' : ''} data-q-up="${i}">بالا</button>
                    <button type="button" class="btn btn--ghost btn--sm" ${i === questions.length - 1 ? 'disabled' : ''} data-q-down="${i}">پایین</button>
                    <button type="button" class="btn btn--ghost btn--sm" data-q-dup="${i}">تکثیر</button>
                    <button type="button" class="btn btn--ghost btn--sm" style="color:var(--danger-text);" data-q-del="${i}">حذف</button>
                  </div>
                </div>
                <div class="form-grid-2">
                  <div class="field">
                    <label class="field__label">متن سؤال</label>
                    <input class="input" value="${escapeHtml(q.label)}" data-q-label="${i}" />
                  </div>
                  <div class="field">
                    <label class="field__label">نوع سؤال</label>
                    <select class="select" data-q-type="${i}">
                      ${Q_TYPES.map((t) => `<option value="${t.value}" ${q.type === t.value ? 'selected' : ''}>${t.label}</option>`).join('')}
                    </select>
                  </div>
                </div>
                ${
                  ['select', 'radio', 'checkbox'].includes(q.type)
                    ? `<div class="field">
                         <label class="field__label">گزینه‌ها (هر گزینه در یک خط)</label>
                         <textarea class="textarea" style="min-block-size:74px;" data-q-opts="${i}">${escapeHtml((q.options || []).join('\n'))}</textarea>
                       </div>`
                    : ''
                }
                <label style="display:inline-flex;align-items:center;gap:8px;font-size:0.86rem;cursor:pointer;">
                  <input type="checkbox" ${q.required ? 'checked' : ''} data-q-req="${i}" style="accent-color:var(--brand-indigo);inline-size:16px;block-size:16px;" />
                  پاسخ به این سؤال اجباری باشد
                </label>
              </div>`
                )
                .join('')
        }
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:10px;padding-block-start:12px;border-block-start:1px solid var(--line);">
        <button type="button" class="btn btn--secondary btn--sm" data-fb-save-draft>ذخیره به‌عنوان پیش‌نویس</button>
        <button type="button" class="btn btn--green btn--sm" data-fb-publish>انتشار آزمایشی در فهرست عمومی</button>
        <button type="button" class="btn btn--ghost btn--sm" style="color:var(--danger-text);" data-fb-delete>حذف فرم</button>
      </div>
    </div>
  `;

  // همگام‌سازی فیلدهای متادیتا
  editorEl.querySelector('#fb-title').addEventListener('input', (e) => {
    editingForm.title = e.target.value;
    renderPreview();
  });
  editorEl.querySelector('#fb-kind').addEventListener('change', (e) => {
    editingForm.kind = e.target.value;
    renderPreview();
  });
  editorEl.querySelector('#fb-dept').addEventListener('change', (e) => {
    editingForm.departmentId = e.target.value;
    editingForm.organizer = getData().departments.find((d) => d.id === e.target.value)?.name || '';
    renderPreview();
  });
  editorEl.querySelector('#fb-capacity').addEventListener('input', (e) => {
    editingForm.capacity = e.target.value === '' ? null : Number(e.target.value);
    renderPreview();
  });
  editorEl.querySelector('#fb-start').addEventListener('change', (e) => {
    editingForm.startsAt = e.target.value;
  });
  editorEl.querySelector('#fb-end').addEventListener('change', (e) => {
    editingForm.endsAt = e.target.value;
  });
  editorEl.querySelector('#fb-summary').addEventListener('input', (e) => {
    editingForm.summary = e.target.value;
    renderPreview();
  });

  editorEl.querySelector('[data-fb-add-q]').addEventListener('click', () => {
    editingForm.steps[0].questions.push({
      id: generateId('q'),
      type: 'text',
      label: '',
      required: false,
      options: ['گزینهٔ اول', 'گزینهٔ دوم'],
    });
    renderEditor();
    renderPreview();
  });

  editorEl.querySelectorAll('[data-q-label]').forEach((inp) =>
    inp.addEventListener('input', () => {
      questions[Number(inp.dataset.qLabel)].label = inp.value;
      renderPreview();
    })
  );
  editorEl.querySelectorAll('[data-q-type]').forEach((sel) =>
    sel.addEventListener('change', () => {
      const q = questions[Number(sel.dataset.qType)];
      q.type = sel.value;
      if (['select', 'radio', 'checkbox'].includes(q.type) && (!q.options || q.options.length < 2)) {
        q.options = ['گزینهٔ اول', 'گزینهٔ دوم'];
      }
      renderEditor();
      renderPreview();
    })
  );
  editorEl.querySelectorAll('[data-q-opts]').forEach((ta) =>
    ta.addEventListener('input', () => {
      questions[Number(ta.dataset.qOpts)].options = ta.value.split('\n');
      renderPreview();
    })
  );
  editorEl.querySelectorAll('[data-q-req]').forEach((chk) =>
    chk.addEventListener('change', () => {
      questions[Number(chk.dataset.qReq)].required = chk.checked;
      renderPreview();
    })
  );
  editorEl.querySelectorAll('[data-q-up]').forEach((b) =>
    b.addEventListener('click', () => {
      const i = Number(b.dataset.qUp);
      if (i > 0) {
        [questions[i - 1], questions[i]] = [questions[i], questions[i - 1]];
        renderEditor();
        renderPreview();
      }
    })
  );
  editorEl.querySelectorAll('[data-q-down]').forEach((b) =>
    b.addEventListener('click', () => {
      const i = Number(b.dataset.qDown);
      if (i < questions.length - 1) {
        [questions[i + 1], questions[i]] = [questions[i], questions[i + 1]];
        renderEditor();
        renderPreview();
      }
    })
  );
  editorEl.querySelectorAll('[data-q-dup]').forEach((b) =>
    b.addEventListener('click', () => {
      const i = Number(b.dataset.qDup);
      const copy = JSON.parse(JSON.stringify(questions[i]));
      copy.id = generateId('q');
      questions.splice(i + 1, 0, copy);
      renderEditor();
      renderPreview();
    })
  );
  editorEl.querySelectorAll('[data-q-del]').forEach((b) =>
    b.addEventListener('click', () => {
      questions.splice(Number(b.dataset.qDel), 1);
      renderEditor();
      renderPreview();
    })
  );

  const persist = (targetState) => {
    const cleanForm = cloneFormForEdit(editingForm);
    cleanForm.publishState = targetState;
    if (cleanForm.startsAt) cleanForm.startsAt = new Date(cleanForm.startsAt).toISOString();
    if (cleanForm.endsAt) cleanForm.endsAt = new Date(cleanForm.endsAt).toISOString();
    cleanForm.steps[0].questions = cleanForm.steps[0].questions.map((q) => ({
      ...q,
      options: (q.options || []).map((o) => o.trim()).filter(Boolean),
    }));

    if (targetState === 'published') {
      const check = validateFormDefinition(cleanForm);
      if (!check.valid) {
        if (errorsEl) {
          errorsEl.innerHTML = `<div style="background:var(--danger-soft);border:1px solid var(--danger-text);color:var(--danger-text);padding:12px 14px;border-radius:var(--radius-md);font-size:0.88rem;">
            <strong>امکان انتشار وجود ندارد:</strong>
            <ul style="margin-block-start:6px;padding-inline-start:18px;list-style:disc;">
              ${check.errors.map((err) => `<li>${escapeHtml(err)}</li>`).join('')}
            </ul>
          </div>`;
        }
        return;
      }
    }

    if (errorsEl) errorsEl.innerHTML = '';
    saveForm(cleanForm);
    editingForm.publishState = targetState;
    showToast(targetState === 'published' ? 'فرم منتشر شد و در مرکز فرم‌های عمومی قابل مشاهده است.' : 'پیش‌نویس فرم ذخیره شد.');
    renderList();
  };

  editorEl.querySelector('[data-fb-save-draft]').addEventListener('click', () => persist('draft'));
  editorEl.querySelector('[data-fb-publish]').addEventListener('click', () => persist('published'));
  editorEl.querySelector('[data-fb-delete]').addEventListener('click', async () => {
    const ok = await showConfirmDialog({
      title: 'حذف این فرم آزمایشی؟',
      message: 'این فرم از فهرست مدیریت و صفحهٔ عمومی همین زبانه حذف خواهد شد.',
      confirmText: 'حذف',
      cancelText: 'انصراف',
      danger: true,
    });
    if (!ok) return;
    deleteForm(editingForm.id);
    editingForm = null;
    showToast('فرم حذف شد.');
    renderAll();
  });
}

function renderPreview() {
  if (!previewEl) return;
  if (!editingForm) {
    previewEl.innerHTML = `<p style="font-size:0.88rem;color:var(--muted);text-align:center;padding:24px;">پیش‌نمایش زنده پس از انتخاب یا ساخت فرم نمایش داده می‌شود.</p>`;
    return;
  }
  const qs = editingForm.steps[0]?.questions || [];
  previewEl.innerHTML = `
    <div class="preview-frame ${previewMode === 'mobile' ? 'is-mobile' : ''}">
      <span class="kicker">${editingForm.kind === 'survey' ? 'پرسشنامه' : 'ثبت‌نام'} · ${escapeHtml(editingForm.organizer)}</span>
      <h3 style="font-size:1.15rem;margin-block:6px 4px;">${escapeHtml(editingForm.title || 'بدون عنوان')}</h3>
      <p style="font-size:0.86rem;color:var(--muted);margin-block-end:14px;">${escapeHtml(editingForm.summary || 'توضیح کوتاه فرم در اینجا نمایش داده می‌شود.')}</p>
      <div style="display:flex;flex-direction:column;gap:12px;">
        ${qs
          .map(
            (q) => `
          <div class="field">
            <span class="field__label" style="font-size:0.86rem;">${escapeHtml(q.label || 'متن سؤال')}${q.required ? '<span class="field__req">*</span>' : ''}</span>
            <div style="block-size:36px;border:1px solid var(--line-strong);border-radius:8px;background:var(--paper);"></div>
          </div>`
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderAll() {
  renderList();
  renderEditor();
  renderPreview();
}

renderAll();
