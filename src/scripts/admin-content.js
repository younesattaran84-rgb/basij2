import {getData, savePost, setHeroOrder, saveCourse, generateId} from '../services/store.js';
import {formatJalaliDate, normalizePersian} from '../utils/persian.js';
import {escapeHtml, postTypeLabel, showToast} from './shell.js';
import {initAdminChrome} from './admin-shared.js';

initAdminChrome(() => render());

const params = new URLSearchParams(window.location.search);
let activeTab = 'posts';
let filterState = params.get('filter') || 'all';
let searchQ = '';
let localImagePreview = '';

const tabs = document.querySelectorAll('[data-content-tab]');
const searchInput = document.querySelector('[data-content-search]');
const stateSel = document.querySelector('[data-content-state]');
const tableBody = document.querySelector('[data-content-tbody]');
const editorWrap = document.querySelector('[data-content-editor]');
const heroPanel = document.querySelector('[data-hero-order-panel]');

if (stateSel) stateSel.value = filterState;

tabs.forEach((b) =>
  b.addEventListener('click', () => {
    activeTab = b.dataset.contentTab;
    tabs.forEach((t) => {
      t.classList.toggle('is-active', t === b);
      t.setAttribute('aria-selected', String(t === b));
    });
    if (editorWrap) editorWrap.innerHTML = '';
    render();
  })
);

searchInput?.addEventListener('input', () => {
  searchQ = searchInput.value;
  render();
});
stateSel?.addEventListener('change', () => {
  filterState = stateSel.value;
  render();
});

document.querySelector('[data-new-post]')?.addEventListener('click', () => openPostEditor(null));

function renderHeroPanel() {
  if (!heroPanel) return;
  const data = getData();
  const candidates = data.posts.filter((p) => p.publishState === 'published' && p.image);
  const current = data.heroOrder || [];

  heroPanel.innerHTML = `
    <div class="panel-card__head">
      <h2 class="panel-card__title">ترتیب مطالب منتخب صفحهٔ خانه</h2>
      <button type="button" class="btn btn--primary btn--sm" data-save-hero>ذخیرهٔ ترتیب منتخب‌ها</button>
    </div>
    <div class="form-grid-2" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));">
      ${[0, 1, 2]
        .map(
          (i) => `
        <div class="field">
          <label class="field__label" for="hero-slot-${i}">جایگاه منتخب ${i + 1}</label>
          <select id="hero-slot-${i}" class="select" data-hero-slot="${i}">
            ${candidates
              .map(
                (p) => `<option value="${escapeHtml(p.slug)}" ${current[i] === p.slug ? 'selected' : ''}>${escapeHtml(p.title)}</option>`
              )
              .join('')}
          </select>
        </div>`
        )
        .join('')}
    </div>
  `;

  heroPanel.querySelector('[data-save-hero]')?.addEventListener('click', () => {
    const slugs = [0, 1, 2].map((i) => heroPanel.querySelector(`[data-hero-slot="${i}"]`).value);
    setHeroOrder(slugs);
    showToast('ترتیب مطالب منتخب صفحهٔ خانه به‌روزرسانی شد.');
  });
}

function openPostEditor(post) {
  if (!editorWrap) return;
  const data = getData();
  const isNew = !post;
  localImagePreview = post?.image ? `../${post.image}` : '';

  editorWrap.innerHTML = `
    <form class="panel-card" data-post-form>
      <div class="panel-card__head">
        <h2 class="panel-card__title">${isNew ? 'افزودن مطلب جدید (آزمایشی)' : 'ویرایش مطلب'}</h2>
        <button type="button" class="btn btn--ghost btn--sm" data-close-editor>بستن</button>
      </div>
      <div class="form-grid-2">
        <div class="field">
          <label class="field__label" for="pe-title">عنوان</label>
          <input id="pe-title" class="input" required value="${escapeHtml(post?.title || '')}" />
        </div>
        <div class="field">
          <label class="field__label" for="pe-type">نوع مطلب</label>
          <select id="pe-type" class="select">
            <option value="news" ${post?.type === 'news' ? 'selected' : ''}>خبر</option>
            <option value="announcement" ${post?.type === 'announcement' ? 'selected' : ''}>اطلاعیه</option>
            <option value="photo" ${post?.type === 'photo' ? 'selected' : ''}>گزارش تصویری</option>
          </select>
        </div>
        <div class="field">
          <label class="field__label" for="pe-dept">معاونت</label>
          <select id="pe-dept" class="select">
            ${data.departments.map((d) => `<option value="${escapeHtml(d.id)}" ${post?.departmentId === d.id ? 'selected' : ''}>${escapeHtml(d.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="field__label" for="pe-state">وضعیت انتشار</label>
          <select id="pe-state" class="select">
            <option value="draft" ${post?.publishState === 'draft' ? 'selected' : ''}>پیش‌نویس</option>
            <option value="published" ${post?.publishState === 'published' ? 'selected' : ''}>منتشرشده (آزمایشی)</option>
            <option value="archived" ${post?.publishState === 'archived' ? 'selected' : ''}>بایگانی‌شده</option>
          </select>
        </div>
      </div>
      <div class="field">
        <label class="field__label" for="pe-summary">خلاصه</label>
        <textarea id="pe-summary" class="textarea" style="min-block-size:78px;">${escapeHtml(post?.summary || '')}</textarea>
      </div>
      <div class="field">
        <label class="field__label" for="pe-body">متن اصلی</label>
        <textarea id="pe-body" class="textarea">${escapeHtml((post?.body || []).map((b) => b.text).join('\n\n'))}</textarea>
      </div>
      <div class="field">
        <label class="field__label" for="pe-img-file">پیش‌نمایش تصویر محلی (بدون بارگذاری بیرونی)</label>
        <input id="pe-img-file" type="file" accept="image/*" class="input" style="padding:8px;" />
        <div data-img-preview-box>
          ${localImagePreview ? `<img src="${escapeHtml(localImagePreview)}" alt="پیش‌نمایش" style="max-block-size:150px;border-radius:8px;margin-block-start:8px;" />` : ''}
        </div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button type="submit" class="btn btn--primary btn--sm">ذخیرهٔ آزمایشی</button>
        ${!isNew ? `<a href="../article.html?slug=${encodeURIComponent(post.slug)}" target="_blank" class="btn btn--secondary btn--sm">پیش‌نمایش صفحه</a>` : ''}
      </div>
    </form>
  `;

  editorWrap.querySelector('[data-close-editor]')?.addEventListener('click', () => {
    editorWrap.innerHTML = '';
  });

  editorWrap.querySelector('#pe-img-file')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      editorWrap.querySelector('[data-img-preview-box]').innerHTML = `<img src="${escapeHtml(String(reader.result))}" alt="پیش‌نمایش محلی" style="max-block-size:150px;border-radius:8px;margin-block-start:8px;" />`;
    };
    reader.readAsDataURL(file);
  });

  editorWrap.querySelector('[data-post-form]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = editorWrap.querySelector('#pe-title').value.trim();
    if (!title) {
      showToast('عنوان مطلب الزامی است.');
      return;
    }
    const bodyText = editorWrap.querySelector('#pe-body').value.trim();
    const next = {
      id: post?.id || generateId('p'),
      slug: post?.slug || `demo-${Date.now().toString(36)}`,
      title,
      type: editorWrap.querySelector('#pe-type').value,
      departmentId: editorWrap.querySelector('#pe-dept').value,
      publishState: editorWrap.querySelector('#pe-state').value,
      summary: editorWrap.querySelector('#pe-summary').value.trim() || title,
      kicker: post?.kicker || postTypeLabel(editorWrap.querySelector('#pe-type').value),
      topic: post?.topic || 'اطلاعیه',
      publishedAt: post?.publishedAt || new Date().toISOString(),
      image: post?.image || '',
      imageAlt: post?.imageAlt || title,
      body: bodyText ? bodyText.split(/\n{2,}/).map((t) => ({type: 'p', text: t})) : [{type: 'p', text: title}],
    };
    savePost(next);
    showToast('مطلب در حافظهٔ آزمایشی این زبانه ذخیره شد.');
    editorWrap.innerHTML = '';
    render();
  });
}

function render() {
  const data = getData();
  const q = normalizePersian(searchQ);
  renderHeroPanel();

  if (!tableBody) return;

  if (activeTab === 'posts') {
    const items = data.posts.filter((p) => {
      if (filterState !== 'all' && p.publishState !== filterState) return false;
      if (q && !normalizePersian(p.title).includes(q)) return false;
      return true;
    });
    tableBody.innerHTML = items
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
        <td data-label="تاریخ" class="tabular">${escapeHtml(formatJalaliDate(p.publishedAt))}</td>
        <td data-label="عملیات">
          <div class="table-actions">
            <button type="button" class="btn btn--secondary btn--sm" data-edit-post="${escapeHtml(p.id)}">ویرایش</button>
            <button type="button" class="btn btn--ghost btn--sm" data-toggle-archive="${escapeHtml(p.id)}">
              ${p.publishState === 'archived' ? 'لغو بایگانی' : 'بایگانی'}
            </button>
          </div>
        </td>
      </tr>`
      )
      .join('');

    tableBody.querySelectorAll('[data-edit-post]').forEach((b) =>
      b.addEventListener('click', () => {
        const post = getData().posts.find((p) => p.id === b.dataset.editPost);
        openPostEditor(post);
      })
    );
    tableBody.querySelectorAll('[data-toggle-archive]').forEach((b) =>
      b.addEventListener('click', () => {
        const post = getData().posts.find((p) => p.id === b.dataset.toggleArchive);
        if (!post) return;
        savePost({...post, publishState: post.publishState === 'archived' ? 'published' : 'archived'});
        showToast(post.publishState === 'archived' ? 'بایگانی لغو شد.' : 'مطلب بایگانی شد.');
        render();
      })
    );
    return;
  }

  if (activeTab === 'courses') {
    const items = data.courses.filter((c) => !q || normalizePersian(c.title).includes(q));
    tableBody.innerHTML = items
      .map(
        (c) => `
      <tr>
        <td data-label="عنوان"><strong>${escapeHtml(c.title)}</strong></td>
        <td data-label="شیوه">${escapeHtml(c.format)}</td>
        <td data-label="فرم متصل">
          <select class="select" style="min-block-size:36px;padding:4px 8px;" data-link-form="${escapeHtml(c.id)}">
            <option value="">بدون فرم</option>
            ${data.forms
              .map((f) => `<option value="${escapeHtml(f.id)}" ${c.formId === f.id ? 'selected' : ''}>${escapeHtml(f.title)}</option>`)
              .join('')}
          </select>
        </td>
        <td data-label="مهلت" class="tabular">${escapeHtml(formatJalaliDate(c.deadline))}</td>
        <td data-label="عملیات">
          <a href="../course.html?id=${encodeURIComponent(c.id)}" class="btn btn--secondary btn--sm">مشاهده</a>
        </td>
      </tr>`
      )
      .join('');

    tableBody.querySelectorAll('[data-link-form]').forEach((sel) =>
      sel.addEventListener('change', () => {
        const course = getData().courses.find((c) => c.id === sel.dataset.linkForm);
        if (!course) return;
        saveCourse({...course, formId: sel.value || null});
        showToast('پیوند دوره به فرم به‌روزرسانی شد.');
      })
    );
    return;
  }

  if (activeTab === 'departments') {
    tableBody.innerHTML = data.departments
      .map(
        (d) => `
      <tr>
        <td data-label="نام واحد"><strong>${escapeHtml(d.name)}</strong></td>
        <td data-label="شرح کوتاه">${escapeHtml(d.shortDesc)}</td>
        <td data-label="وضعیت"><span class="status-label status-label--open">فعال</span></td>
        <td data-label="ترتیب" class="tabular">${d.order}</td>
        <td data-label="عملیات"><a href="../department.html?slug=${encodeURIComponent(d.slug)}" class="btn btn--secondary btn--sm">مشاهده</a></td>
      </tr>`
      )
      .join('');
  }
}

render();
