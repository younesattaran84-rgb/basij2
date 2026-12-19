import {getData} from '../services/store.js';
import {buildCsvContent, formatJalaliDateTime, toPersianDigits} from '../utils/persian.js';
import {escapeHtml, showToast} from './shell.js';
import {initAdminChrome} from './admin-shared.js';

initAdminChrome(() => render());

const formSel = document.querySelector('[data-resp-form]');
const tbody = document.querySelector('[data-resp-tbody]');
const distEl = document.querySelector('[data-resp-dist]');
const exportBtn = document.querySelector('[data-resp-csv]');

function populateForms() {
  const data = getData();
  if (!formSel) return;
  formSel.innerHTML = data.forms
    .filter((f) => data.mockResponses.some((r) => r.formId === f.id))
    .map((f) => `<option value="${escapeHtml(f.id)}">${escapeHtml(f.title)}</option>`)
    .join('');
}

function render() {
  const data = getData();
  const fid = formSel?.value;
  const form = data.forms.find((f) => f.id === fid);
  const rows = data.mockResponses.filter((r) => r.formId === fid);

  if (tbody) {
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="3" style="text-align:center;color:var(--muted);">پاسخ ساختگی برای این فرم تعریف نشده است.</td></tr>`;
    } else {
      tbody.innerHTML = rows
        .map((r, idx) => {
          const summary = Object.values(r.answers)
            .map((v) => (Array.isArray(v) ? v.join('، ') : String(v)))
            .filter(Boolean)
            .slice(0, 2)
            .join(' · ');
          return `
          <tr>
            <td data-label="ردیف" class="tabular">${toPersianDigits(idx + 1)}</td>
            <td data-label="خلاصهٔ پاسخ ساختگی">${escapeHtml(summary)}</td>
            <td data-label="زمان" class="tabular">${escapeHtml(formatJalaliDateTime(r.submittedAt))}</td>
            <td data-label="جزئیات">
              <button type="button" class="btn btn--secondary btn--sm" data-view-resp="${escapeHtml(r.id)}">مشاهده</button>
            </td>
          </tr>`;
        })
        .join('');

      tbody.querySelectorAll('[data-view-resp]').forEach((b) =>
        b.addEventListener('click', () => {
          const resp = rows.find((x) => x.id === b.dataset.viewResp);
          if (!resp) return;
          const backdrop = document.createElement('div');
          backdrop.className = 'modal-backdrop is-open';
          backdrop.innerHTML = `
            <div class="modal-card">
              <h2 style="font-size:1.1rem;">جزئیات پاسخ ساختگی</h2>
              <dl class="dl-list">
                ${Object.entries(resp.answers)
                  .map(
                    ([k, v]) => `
                  <div class="dl-row">
                    <dt>${escapeHtml(k)}</dt>
                    <dd>${escapeHtml(Array.isArray(v) ? v.join('، ') : String(v || '—'))}</dd>
                  </div>`
                  )
                  .join('')}
              </dl>
              <div class="modal-card__actions">
                <button type="button" class="btn btn--primary btn--sm" data-close-resp>بستن</button>
              </div>
            </div>`;
          backdrop.querySelector('[data-close-resp]').addEventListener('click', () => backdrop.remove());
          backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) backdrop.remove();
          });
          document.body.appendChild(backdrop);
        })
      );
    }
  }

  // محاسبهٔ توزیع ساده برای نخستین سؤال گزینه‌دار
  if (distEl) {
    const firstChoiceQ = form?.steps?.flatMap((s) => s.questions).find((q) => ['radio', 'checkbox', 'select', 'scale'].includes(q.type));
    if (!firstChoiceQ || !rows.length) {
      distEl.innerHTML = `<p style="font-size:0.88rem;color:var(--muted);">دادهٔ گزینه‌ای برای ترسیم توزیع در این فرم موجود نیست.</p>`;
      return;
    }
    const counts = new Map();
    for (const r of rows) {
      const val = r.answers[firstChoiceQ.id];
      if (Array.isArray(val)) {
        val.forEach((v) => counts.set(v, (counts.get(v) || 0) + 1));
      } else if (val !== undefined && val !== '') {
        counts.set(String(val), (counts.get(String(val)) || 0) + 1);
      }
    }
    const maxCount = Math.max(1, ...counts.values());
    distEl.innerHTML = `
      <p style="font-size:0.9rem;font-weight:700;margin-block-end:8px;">${escapeHtml(firstChoiceQ.label)}</p>
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${[...counts.entries()]
          .map(
            ([label, cnt]) => `
          <div class="dist-bar-row">
            <span>${escapeHtml(label)}</span>
            <div class="dist-track"><div class="dist-fill" style="inline-size:${Math.round((cnt / maxCount) * 100)}%;"></div></div>
            <span class="tabular" style="text-align:end;font-weight:700;">${toPersianDigits(cnt)}</span>
          </div>`
          )
          .join('')}
      </div>
    `;
  }
}

exportBtn?.addEventListener('click', () => {
  const data = getData();
  const fid = formSel?.value;
  const rows = data.mockResponses.filter((r) => r.formId === fid);
  if (!rows.length) {
    showToast('داده‌ای برای خروجی CSV وجود ندارد.');
    return;
  }
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r.answers)))];
  const headers = ['شناسهٔ ساختگی', 'زمان', ...keys];
  const body = rows.map((r) => [
    r.id,
    formatJalaliDateTime(r.submittedAt),
    ...keys.map((k) => {
      const v = r.answers[k];
      return Array.isArray(v) ? v.join(' | ') : String(v ?? '');
    }),
  ]);
  const csv = buildCsvContent(headers, body);
  const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `demo-responses-${fid}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('خروجی CSV فارسی فقط از داده‌های ساختگی تولید شد.');
});

populateForms();
formSel?.addEventListener('change', render);
render();
