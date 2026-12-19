import {getData, getPostBySlug, getCourseById, getFormById} from '../services/store.js';
import {computeFormStatus, getFormStatusMeta, getFormCtaLabel} from '../services/status.js';
import {formatJalaliDateTime, formatJalaliDate} from '../utils/persian.js';
import {initShell, escapeHtml, postTypeLabel, showToast, arrowLeftSvg} from './shell.js';

initShell();

const params = new URLSearchParams(window.location.search);
const slug = params.get('slug') || '';
const data = getData();
const post = getPostBySlug(slug);
const root = document.querySelector('[data-article-root]');

if (!root) throw new Error('Article container missing');

if (!post || post.publishState === 'archived') {
  document.title = 'صفحه پیدا نشد | بسیج دانشجویی دانشگاه فرهنگیان استان اصفهان';
  root.innerHTML = `
    <div class="container page-body">
      <div class="state-box">
        <h1 class="state-box__title">صفحه پیدا نشد</h1>
        <p class="state-box__desc">مطلب مورد نظر شما وجود ندارد یا ممکن است جابه‌جا شده باشد.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
          <a href="./news.html" class="btn btn--primary btn--sm">بازگشت به آرشیو اخبار</a>
          <a href="./index.html" class="btn btn--secondary btn--sm">صفحهٔ اصلی</a>
        </div>
      </div>
    </div>`;
} else {
  const dept = data.departments.find((d) => d.id === post.departmentId);
  const relatedForm = post.relatedFormId ? getFormById(post.relatedFormId) : null;
  const relatedCourse = post.relatedCourseId ? getCourseById(post.relatedCourseId) : null;
  const relatedPosts = data.posts
    .filter((p) => p.publishState === 'published' && p.id !== post.id && p.departmentId === post.departmentId)
    .slice(0, 3);

  document.title = `${post.title} | بسیج دانشجویی دانشگاه فرهنگیان استان اصفهان`;

  let formBoxHtml = '';
  if (relatedForm) {
    const fStatus = computeFormStatus(relatedForm);
    const meta = getFormStatusMeta(fStatus);
    const isOpen = fStatus === 'open';
    formBoxHtml = `
      <div class="aside-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <strong style="font-size:0.96rem;">${relatedForm.kind === 'survey' ? 'پرسشنامهٔ مرتبط' : 'ثبت‌نام مرتبط'}</strong>
          <span class="status-label ${meta.cssClass}">${escapeHtml(meta.label)}</span>
        </div>
        <p style="font-size:0.9rem;color:var(--ink-secondary);line-height:1.7;">${escapeHtml(relatedForm.title)}</p>
        <p style="font-size:0.84rem;color:var(--muted);">مهلت: <span class="tabular">${escapeHtml(formatJalaliDate(relatedForm.endsAt))}</span></p>
        ${
          isOpen
            ? `<a href="./form.html?id=${encodeURIComponent(relatedForm.id)}" class="btn btn--primary btn--sm">${escapeHtml(getFormCtaLabel(relatedForm, fStatus))}</a>`
            : `<p style="font-size:0.84rem;color:var(--danger-text);">${
                fStatus === 'full'
                  ? 'ظرفیت این برنامه تکمیل شده است.'
                  : fStatus === 'ended'
                    ? 'مهلت تکمیل این فرم به پایان رسیده است.'
                    : 'این فرم هنوز باز نشده است.'
              }</p>
               <a href="./forms.html" class="btn btn--secondary btn--sm">مشاهدهٔ فرم‌های باز</a>`
        }
      </div>`;
  }

  root.innerHTML = `
    <article class="container article-wrap">
      <nav class="breadcrumb" aria-label="مسیر راهنما">
        <a href="./index.html">خانه</a>
        <span aria-hidden="true">/</span>
        <a href="./news.html">اخبار و اطلاعیه‌ها</a>
        <span aria-hidden="true">/</span>
        <span class="breadcrumb__current">${escapeHtml(postTypeLabel(post.type))}</span>
      </nav>

      <header class="article-header">
        <div class="meta-row">
          <span class="kicker ${post.type === 'announcement' ? 'kicker--red' : ''}">${escapeHtml(post.kicker || postTypeLabel(post.type))}</span>
          <span class="meta-sep" aria-hidden="true">·</span>
          <span class="tabular">${escapeHtml(formatJalaliDateTime(post.publishedAt))}</span>
          ${dept ? `<span class="meta-sep" aria-hidden="true">·</span><a href="./department.html?slug=${encodeURIComponent(dept.slug)}" class="link-inline">${escapeHtml(dept.name)}</a>` : ''}
        </div>
        <h1 class="article-header__title">${escapeHtml(post.title)}</h1>
        <p class="article-header__lead">${escapeHtml(post.summary)}</p>
      </header>

      ${
        post.image
          ? `<figure class="article-hero-fig">
               <img src="./${escapeHtml(post.image)}" alt="${escapeHtml(post.imageAlt || post.title)}" style="view-transition-name: story-media-${escapeHtml(post.slug)};" />
               ${post.imageCaption ? `<figcaption>${escapeHtml(post.imageCaption)}</figcaption>` : ''}
             </figure>`
          : ''
      }

      <div class="article-layout">
        <div class="prose">
          ${(post.body || [])
            .map((block) =>
              block.type === 'h2'
                ? `<h2>${escapeHtml(block.text)}</h2>`
                : `<p>${escapeHtml(block.text)}</p>`
            )
            .join('')}
          ${post.quote ? `<blockquote>${escapeHtml(post.quote)}</blockquote>` : ''}

          ${
            post.gallery && post.gallery.length
              ? `<div>
                   <h2 style="font-size:1.2rem;margin-block-end:8px;">گزارش تصویری</h2>
                   <div class="gallery-grid">
                     ${post.gallery
                       .map(
                         (img, idx) => `
                       <button type="button" class="gallery-thumb" aria-label="بزرگ‌نمایی تصویر ${idx + 1}: ${escapeHtml(img.alt)}" data-gallery-idx="${idx}">
                         <img src="./${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy" />
                       </button>`
                       )
                       .join('')}
                   </div>
                 </div>`
              : ''
          }
        </div>

        <aside class="article-aside">
          ${formBoxHtml}
          ${
            relatedCourse
              ? `<div class="aside-card">
                   <strong style="font-size:0.95rem;">دورهٔ مرتبط</strong>
                   <p style="font-size:0.9rem;color:var(--ink-secondary);">${escapeHtml(relatedCourse.title)}</p>
                   <a href="./course.html?id=${encodeURIComponent(relatedCourse.id)}" class="link-arrow" style="font-size:0.88rem;">
                     <span class="link-arrow__text">مشاهدهٔ جزئیات دوره</span>
                     ${arrowLeftSvg()}
                   </a>
                 </div>`
              : ''
          }
          <div class="aside-card">
            <strong style="font-size:0.95rem;">اشتراک‌گذاری پیوند</strong>
            <button type="button" class="btn btn--secondary btn--sm" data-copy-link>کپی پیوند این مطلب</button>
            <button type="button" class="btn btn--ghost btn--sm" data-go-back>بازگشت به فهرست پیشین</button>
          </div>
          ${
            relatedPosts.length
              ? `<div class="aside-card">
                   <strong style="font-size:0.95rem;">مطالب مرتبط</strong>
                   <ul style="display:flex;flex-direction:column;gap:10px;">
                     ${relatedPosts
                       .map(
                         (rp) => `
                       <li>
                         <a href="./article.html?slug=${encodeURIComponent(rp.slug)}" class="link-inline" style="font-size:0.9rem;line-height:1.65;display:block;border-block-end:0;">
                           ${escapeHtml(rp.title)}
                         </a>
                       </li>`
                       )
                       .join('')}
                   </ul>
                 </div>`
              : ''
          }
        </aside>
      </div>
    </article>
  `;

  root.querySelector('[data-copy-link]')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('پیوند این مطلب کپی شد.');
    } catch {
      showToast('کپی خودکار ممکن نبود؛ نشانی مرورگر را دستی کپی کنید.');
    }
  });

  root.querySelector('[data-go-back]')?.addEventListener('click', () => {
    if (window.history.length > 1) window.history.back();
    else window.location.href = './news.html';
  });

  // لایت‌باکس گالری با پشتیبانی صفحه‌کلید
  const gallery = post.gallery || [];
  if (gallery.length) {
    let activeIdx = 0;
    const openLightbox = (idx) => {
      activeIdx = idx;
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop is-open';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.setAttribute('aria-label', 'نمایش بزرگ تصویر');
      const renderLb = () => {
        const g = gallery[activeIdx];
        backdrop.innerHTML = `
          <div style="max-inline-size:900px;inline-size:100%;display:flex;flex-direction:column;gap:12px;">
            <img src="./${escapeHtml(g.src)}" alt="${escapeHtml(g.alt)}" style="inline-size:100%;max-block-size:74vh;object-fit:contain;border-radius:12px;background:#111;" />
            <div style="display:flex;align-items:center;justify-content:space-between;color:#fff;gap:12px;">
              <span style="font-size:0.9rem;">${escapeHtml(g.alt)}</span>
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn btn--light btn--sm" data-lb-prev>قبلی</button>
                <button type="button" class="btn btn--light btn--sm" data-lb-next>بعدی</button>
                <button type="button" class="btn btn--secondary btn--sm" data-lb-close>بستن</button>
              </div>
            </div>
          </div>`;
        backdrop.querySelector('[data-lb-prev]').addEventListener('click', () => {
          activeIdx = (activeIdx - 1 + gallery.length) % gallery.length;
          renderLb();
        });
        backdrop.querySelector('[data-lb-next]').addEventListener('click', () => {
          activeIdx = (activeIdx + 1) % gallery.length;
          renderLb();
        });
        backdrop.querySelector('[data-lb-close]').addEventListener('click', close);
      };
      const onKey = (e) => {
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') {
          activeIdx = (activeIdx + 1) % gallery.length;
          renderLb();
        }
        if (e.key === 'ArrowRight') {
          activeIdx = (activeIdx - 1 + gallery.length) % gallery.length;
          renderLb();
        }
      };
      const close = () => {
        document.removeEventListener('keydown', onKey);
        backdrop.remove();
      };
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) close();
      });
      document.addEventListener('keydown', onKey);
      document.body.appendChild(backdrop);
      renderLb();
    };
    root.querySelectorAll('[data-gallery-idx]').forEach((b) =>
      b.addEventListener('click', () => openLightbox(Number(b.dataset.galleryIdx)))
    );
  }
}
