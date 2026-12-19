import {getData, getDepartmentBySlug} from '../services/store.js';
import {filterPosts, filterCourses, filterForms} from '../services/filter.js';
import {computeFormStatus, getFormStatusMeta, getFormCtaLabel} from '../services/status.js';
import {formatJalaliDate, padPersianTwo} from '../utils/persian.js';
import {initShell, escapeHtml, arrowLeftSvg, postTypeLabel} from './shell.js';

initShell();

const data = getData();
const listRoot = document.querySelector('[data-departments-list]');
const detailRoot = document.querySelector('[data-department-detail]');

if (listRoot) {
  listRoot.innerHTML = data.departments
    .map(
      (d) => `
      <article class="post-card">
        <a href="./department.html?slug=${encodeURIComponent(d.slug)}" class="post-card__media">
          <img src="./${escapeHtml(d.image)}" alt="${escapeHtml(d.imageAlt)}" loading="lazy" />
        </a>
        <div class="post-card__body">
          <span class="kicker" style="color:${escapeHtml(d.accentColor || 'var(--brand-indigo)')};">واحد ${padPersianTwo(d.order)}</span>
          <h2 class="post-card__title">
            <a href="./department.html?slug=${encodeURIComponent(d.slug)}">${escapeHtml(d.name)}</a>
          </h2>
          <p class="post-card__summary">${escapeHtml(d.shortDesc)}</p>
          <div class="post-card__foot">
            <a href="./department.html?slug=${encodeURIComponent(d.slug)}" class="link-arrow">
              <span class="link-arrow__text">ورود به صفحهٔ معاونت</span>
              ${arrowLeftSvg()}
            </a>
          </div>
        </div>
      </article>`
    )
    .join('');
}

if (detailRoot) {
  const slug = new URLSearchParams(window.location.search).get('slug') || '';
  const dept = getDepartmentBySlug(slug);

  if (!dept) {
    document.title = 'صفحه پیدا نشد | بسیج دانشجویی دانشگاه فرهنگیان استان اصفهان';
    detailRoot.innerHTML = `
      <div class="container page-body">
        <div class="state-box">
          <h1 class="state-box__title">صفحه پیدا نشد</h1>
          <p class="state-box__desc">معاونت مورد نظر یافت نشد. می‌توانید از فهرست معاونت‌ها واحد مورد نظرتان را انتخاب کنید.</p>
          <a href="./departments.html" class="btn btn--primary btn--sm">همهٔ معاونت‌ها</a>
        </div>
      </div>`;
  } else {
    document.title = `${dept.name} | بسیج دانشجویی دانشگاه فرهنگیان استان اصفهان`;
    const deptPosts = filterPosts(data.posts, {departmentId: dept.id});
    const deptCourses = filterCourses(data.courses, {departmentId: dept.id});
    const deptForms = filterForms(data.forms, {departmentId: dept.id});

    detailRoot.innerHTML = `
      <section class="page-head">
        <div class="container">
          <nav class="breadcrumb" aria-label="مسیر راهنما">
            <a href="./index.html">خانه</a>
            <span aria-hidden="true">/</span>
            <a href="./departments.html">معاونت‌ها</a>
            <span aria-hidden="true">/</span>
            <span class="breadcrumb__current">${escapeHtml(dept.name)}</span>
          </nav>
          <div class="about-grid">
            <div style="display:flex;flex-direction:column;gap:12px;">
              <span class="kicker" style="color:${escapeHtml(dept.accentColor || 'var(--brand-indigo)')};">واحد ${padPersianTwo(dept.order)}</span>
              <h1 class="page-head__title" style="margin:0;">${escapeHtml(dept.name)}</h1>
              <p class="page-head__lead">${escapeHtml(dept.intro)}</p>
            </div>
            <div style="aspect-ratio:3/2;overflow:hidden;border-radius:8px 44px 8px 8px;background:var(--paper-alt);">
              <img src="./${escapeHtml(dept.image)}" alt="${escapeHtml(dept.imageAlt)}" style="inline-size:100%;block-size:100%;object-fit:cover;" />
            </div>
          </div>
        </div>
      </section>

      <div class="container page-body" style="display:flex;flex-direction:column;gap:48px;">
        <section>
          <h2 class="section__title" style="margin-block-end:16px;">حوزه‌های فعالیت</h2>
          <div class="card-grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
            ${(dept.focusAreas || [])
              .map(
                (a, i) => `
              <div class="info-panel" style="padding:18px;">
                <span class="tabular" style="font-size:0.84rem;font-weight:800;color:${escapeHtml(dept.accentColor)};">${padPersianTwo(i + 1)}</span>
                <strong style="font-size:0.98rem;">${escapeHtml(a)}</strong>
              </div>`
              )
              .join('')}
          </div>
        </section>

        <section>
          <div class="section__head" style="margin-block-end:16px;">
            <h2 class="section__title">دوره‌ها و کارگاه‌ها</h2>
            <a href="./courses.html?department=${encodeURIComponent(dept.id)}" class="link-arrow">
              <span class="link-arrow__text">همهٔ دوره‌ها</span>
              ${arrowLeftSvg()}
            </a>
          </div>
          ${
            deptCourses.length
              ? `<div class="card-grid">${deptCourses
                  .map(
                    (c) => `
                  <article class="post-card">
                    <div class="post-card__body">
                      <span class="kicker">${escapeHtml(c.format)}</span>
                      <h3 class="post-card__title"><a href="./course.html?id=${encodeURIComponent(c.id)}">${escapeHtml(c.title)}</a></h3>
                      <p class="post-card__summary">${escapeHtml(c.summary)}</p>
                      <div class="post-card__foot">
                        <span class="tabular" style="color:var(--muted);">مهلت: ${escapeHtml(formatJalaliDate(c.deadline))}</span>
                        <a href="./course.html?id=${encodeURIComponent(c.id)}" class="link-arrow" style="font-size:0.86rem;">
                          <span class="link-arrow__text">جزئیات</span>${arrowLeftSvg()}
                        </a>
                      </div>
                    </div>
                  </article>`
                  )
                  .join('')}</div>`
              : `<div class="state-box"><p class="state-box__desc">در حال حاضر دورهٔ فعالی برای این معاونت ثبت نشده است.</p></div>`
          }
        </section>

        <section>
          <div class="section__head" style="margin-block-end:16px;">
            <h2 class="section__title">اخبار و اطلاعیه‌های این واحد</h2>
            <a href="./news.html?department=${encodeURIComponent(dept.id)}" class="link-arrow">
              <span class="link-arrow__text">آرشیو این واحد</span>
              ${arrowLeftSvg()}
            </a>
          </div>
          ${
            deptPosts.length
              ? `<div class="news-rows">${deptPosts
                  .map(
                    (p) => `
                  <a href="./article.html?slug=${encodeURIComponent(p.slug)}" class="news-row">
                    <div class="news-row__body">
                      <span class="kicker ${p.type === 'announcement' ? 'kicker--red' : ''}">${escapeHtml(postTypeLabel(p.type))}</span>
                      <h3 class="news-row__title">${escapeHtml(p.title)}</h3>
                      <p class="news-row__summary">${escapeHtml(p.summary)}</p>
                    </div>
                    <span class="news-row__date tabular">${escapeHtml(formatJalaliDate(p.publishedAt))}</span>
                  </a>`
                  )
                  .join('')}</div>`
              : `<div class="state-box"><p class="state-box__desc">هنوز خبری برای این معاونت منتشر نشده است.</p></div>`
          }
        </section>

        <section>
          <h2 class="section__title" style="margin-block-end:16px;">فرم‌ها و ثبت‌نام‌های مرتبط</h2>
          ${
            deptForms.length
              ? `<div class="card-grid">${deptForms
                  .map((f) => {
                    const st = computeFormStatus(f);
                    const meta = getFormStatusMeta(st);
                    return `
                    <article class="post-card">
                      <div class="post-card__body">
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                          <span class="kicker">${f.kind === 'survey' ? 'پرسشنامه' : 'ثبت‌نام'}</span>
                          <span class="status-label ${meta.cssClass}">${escapeHtml(meta.label)}</span>
                        </div>
                        <h3 class="post-card__title">${escapeHtml(f.title)}</h3>
                        <p class="post-card__summary">${escapeHtml(f.summary)}</p>
                        <div class="post-card__foot">
                          <span class="tabular" style="color:var(--muted);">مهلت: ${escapeHtml(formatJalaliDate(f.endsAt))}</span>
                          <a href="./form.html?id=${encodeURIComponent(f.id)}" class="btn ${st === 'open' ? 'btn--primary' : 'btn--secondary'} btn--sm">
                            ${escapeHtml(getFormCtaLabel(f, st))}
                          </a>
                        </div>
                      </div>
                    </article>`;
                  })
                  .join('')}</div>`
              : `<div class="state-box"><p class="state-box__desc">فرم فعالی برای این معاونت تعریف نشده است.</p></div>`
          }
        </section>
      </div>
    `;
  }
}
