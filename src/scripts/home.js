import {getData, getHeroPosts} from '../services/store.js';
import {filterPosts, filterForms} from '../services/filter.js';
import {computeFormStatus, getFormCtaLabel} from '../services/status.js';
import {formatJalaliDate, padPersianTwo, toPersianDigits} from '../utils/persian.js';
import {initShell, escapeHtml, arrowLeftSvg, postTypeLabel} from './shell.js';

initShell();

const data = getData();
const heroPosts = getHeroPosts();
let heroIdx = 0;
let swapToken = 0;

function deptName(id) {
  return data.departments.find((d) => d.id === id)?.name || 'روابط عمومی';
}

/* ---- ۱. خبر اول و امضای خط‌قلم به قوس اصفهان ---- */
const heroKicker = document.querySelector('[data-hero-kicker]');
const heroTitle = document.querySelector('[data-hero-title]');
const heroLead = document.querySelector('[data-hero-lead]');
const heroMeta = document.querySelector('[data-hero-meta]');
const heroLink = document.querySelector('[data-hero-link]');
const heroImg = document.querySelector('[data-hero-img]');
const heroFrame = document.querySelector('[data-hero-frame]');
const heroCounter = document.querySelector('[data-hero-counter]');
const heroPicks = document.querySelector('[data-hero-picks]');
const heroTextSwap = document.querySelector('[data-hero-text-swap]');
const sigPath = document.querySelector('[data-hero-sig-path]');
const sigDot = document.querySelector('[data-hero-sig-dot]');

function paintHeroContent(post, idx) {
  if (!post) return;
  if (heroKicker) heroKicker.textContent = post.kicker || postTypeLabel(post.type);
  if (heroTitle) heroTitle.textContent = post.title;
  if (heroLead) heroLead.textContent = post.summary;
  if (heroMeta) {
    heroMeta.innerHTML = `
      <span>${escapeHtml(formatJalaliDate(post.publishedAt))}</span>
      <span class="meta-sep" aria-hidden="true">·</span>
      <a href="./department.html?slug=${encodeURIComponent(post.departmentId)}" class="link-inline">${escapeHtml(deptName(post.departmentId))}</a>
    `;
  }
  const url = `./article.html?slug=${encodeURIComponent(post.slug)}`;
  if (heroLink) heroLink.href = url;
  if (heroImg) {
    heroImg.src = `./${post.image}`;
    heroImg.alt = post.imageAlt || post.title;
    heroImg.style.viewTransitionName = `story-media-${post.slug}`;
  }
  if (heroCounter) {
    heroCounter.textContent = `${padPersianTwo(idx + 1)} از ${padPersianTwo(heroPosts.length)}`;
  }
  if (heroPicks) {
    heroPicks.querySelectorAll('[data-pick-idx]').forEach((btn) => {
      btn.setAttribute('aria-current', Number(btn.dataset.pickIdx) === idx ? 'true' : 'false');
    });
  }
}

function selectHero(nextIdx, animate = true) {
  if (!heroPosts.length) return;
  heroIdx = ((nextIdx % heroPosts.length) + heroPosts.length) % heroPosts.length;
  const post = heroPosts[heroIdx];
  const token = ++swapToken;

  if (!animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    paintHeroContent(post, heroIdx);
    return;
  }

  heroTextSwap?.classList.add('is-swapping');
  heroImg?.classList.add('is-swapping');

  window.setTimeout(() => {
    if (token !== swapToken) return;
    paintHeroContent(post, heroIdx);
    window.requestAnimationFrame(() => {
      heroTextSwap?.classList.remove('is-swapping');
      heroImg?.classList.remove('is-swapping');
    });
  }, 190);
}

if (heroPicks && heroPosts.length) {
  heroPicks.innerHTML = heroPosts
    .map(
      (p, i) => `
      <button type="button" class="hero__pick-btn" data-pick-idx="${i}" aria-current="${i === 0 ? 'true' : 'false'}">
        <span class="tabular" style="font-weight:700;margin-inline-end:6px;">${padPersianTwo(i + 1)}.</span>${escapeHtml(p.title)}
      </button>`
    )
    .join('');

  heroPicks.querySelectorAll('[data-pick-idx]').forEach((btn) => {
    btn.addEventListener('click', () => selectHero(Number(btn.dataset.pickIdx), true));
  });
}

document.querySelector('[data-hero-prev]')?.addEventListener('click', () => selectHero(heroIdx - 1, true));
document.querySelector('[data-hero-next]')?.addEventListener('click', () => selectHero(heroIdx + 1, true));

// تعویض لمسی روی قاب تصویر
if (heroFrame) {
  let startX = 0;
  heroFrame.addEventListener('touchstart', (e) => {
    startX = e.changedTouches[0].clientX;
  }, {passive: true});
  heroFrame.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 55) {
      selectHero(dx > 0 ? heroIdx - 1 : heroIdx + 1, true);
    }
  }, {passive: true});
}

// نمایش فوری خبر اول و اجرای یک‌بارهٔ خط‌قلم به قوس
paintHeroContent(heroPosts[0], 0);
window.requestAnimationFrame(() => {
  sigPath?.classList.add('is-drawn');
  sigDot?.classList.add('is-drawn');
  heroFrame?.classList.add('is-entered');
});

/* ---- ۲. نوار اطلاعیهٔ مهم ---- */
const noticeWrap = document.querySelector('[data-notice-strip]');
if (noticeWrap) {
  const notices = filterPosts(data.posts, {type: 'announcement'});
  const topNotice = notices[0];
  if (topNotice) {
    noticeWrap.innerHTML = `
      <div class="notice-strip__main">
        <span class="notice-strip__tag">اطلاعیهٔ مهم</span>
        <span class="meta-sep" aria-hidden="true">·</span>
        <span class="tabular" style="font-size:0.84rem;color:var(--muted);">${escapeHtml(formatJalaliDate(topNotice.publishedAt))}</span>
        <a href="./article.html?slug=${encodeURIComponent(topNotice.slug)}" class="notice-strip__title">
          ${escapeHtml(topNotice.title)}
        </a>
      </div>
      <a href="./news.html?type=announcement" class="link-arrow" style="font-size:0.88rem;">
        <span class="link-arrow__text">همهٔ اطلاعیه‌ها</span>
        ${arrowLeftSvg()}
      </a>
    `;
  }
}

/* ---- ۳. تازه‌های دانشگاه با تب‌های واقعی (خبر / اطلاعیه / همه) ---- */
const latestContainer = document.querySelector('[data-latest-grid]');
const latestTabs = document.querySelectorAll('[data-latest-tab]');
const firstHeroId = heroPosts[0]?.id;

function renderLatest(tabType) {
  if (!latestContainer) return;
  const list = filterPosts(data.posts, {type: tabType}).filter((p) => p.id !== firstHeroId);
  const feature = list.find((p) => p.image) || list[0];
  const rest = list.filter((p) => p.id !== feature?.id).slice(0, 5);

  if (!feature) {
    latestContainer.innerHTML = `<div class="state-box"><p class="state-box__title">مطلبی در این بخش ثبت نشده است</p></div>`;
    return;
  }

  latestContainer.innerHTML = `
    <a href="./article.html?slug=${encodeURIComponent(feature.slug)}" class="feature-report">
      ${
        feature.image
          ? `<div class="feature-report__media"><img src="./${escapeHtml(feature.image)}" alt="${escapeHtml(feature.imageAlt || feature.title)}" loading="lazy" /></div>`
          : ''
      }
      <div class="meta-row">
        <span class="kicker">${escapeHtml(postTypeLabel(feature.type))}</span>
        <span class="meta-sep" aria-hidden="true">·</span>
        <span>${escapeHtml(deptName(feature.departmentId))}</span>
        <span class="meta-sep" aria-hidden="true">·</span>
        <span class="tabular">${escapeHtml(formatJalaliDate(feature.publishedAt))}</span>
      </div>
      <h3 class="feature-report__title">${escapeHtml(feature.title)}</h3>
      <p class="feature-report__summary">${escapeHtml(feature.summary)}</p>
    </a>

    <div class="news-rows">
      ${rest
        .map(
          (p) => `
        <a href="./article.html?slug=${encodeURIComponent(p.slug)}" class="news-row">
          <div class="news-row__body">
            <div class="meta-row">
              <span class="kicker ${p.type === 'announcement' ? 'kicker--red' : ''}">${escapeHtml(postTypeLabel(p.type))}</span>
              <span class="meta-sep" aria-hidden="true">·</span>
              <span>${escapeHtml(deptName(p.departmentId))}</span>
            </div>
            <h3 class="news-row__title">${escapeHtml(p.title)}</h3>
            <p class="news-row__summary">${escapeHtml(p.summary)}</p>
          </div>
          <span class="news-row__date tabular">${escapeHtml(formatJalaliDate(p.publishedAt))}</span>
        </a>`
        )
        .join('')}
    </div>
  `;
}

renderLatest('all');
latestTabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    latestTabs.forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderLatest(btn.dataset.latestTab);
  });
});

/* ---- ۴. معاونت‌ها: فهرست شماره‌دار و پیش‌نمایش پویا ---- */
const deptListEl = document.querySelector('[data-home-dept-list]');
const deptPreviewEl = document.querySelector('[data-home-dept-preview]');
let activeDeptIdx = 0;

function getDeptHighlightCourse(deptId) {
  return data.courses.find((c) => c.departmentId === deptId && c.publishState === 'published');
}

function paintDeptPreview(dept) {
  if (!deptPreviewEl || !dept) return;
  const course = getDeptHighlightCourse(dept.id);
  deptPreviewEl.innerHTML = `
    <div class="dept-preview__media">
      <img src="./${escapeHtml(dept.image)}" alt="${escapeHtml(dept.imageAlt)}" loading="lazy" />
    </div>
    <div class="dept-preview__body">
      <span class="kicker" style="color:${escapeHtml(dept.accentColor || 'var(--brand-indigo)')};">واحد ${padPersianTwo(dept.order)}</span>
      <h3 style="font-size:1.45rem;">${escapeHtml(dept.name)}</h3>
      <p style="font-size:0.96rem;color:var(--ink-secondary);line-height:1.85;">${escapeHtml(dept.intro)}</p>
      ${
        course
          ? `<div class="dept-preview__course">
               <strong style="font-weight:700;">دورهٔ مرتبط:</strong>
               <a href="./course.html?id=${encodeURIComponent(course.id)}" class="link-inline">${escapeHtml(course.title)}</a>
             </div>`
          : ''
      }
      <div style="display:flex;gap:16px;flex-wrap:wrap;margin-block-start:4px;">
        <a href="./department.html?slug=${encodeURIComponent(dept.slug)}" class="btn btn--primary btn--sm">مشاهدهٔ صفحهٔ معاونت</a>
        <a href="./news.html?department=${encodeURIComponent(dept.id)}" class="link-arrow" style="font-size:0.9rem;">
          <span class="link-arrow__text">اخبار این واحد</span>
          ${arrowLeftSvg()}
        </a>
      </div>
    </div>
  `;
}

if (deptListEl && data.departments.length) {
  deptListEl.innerHTML = data.departments
    .map((d, idx) => {
      const course = getDeptHighlightCourse(d.id);
      return `
      <li class="dept-list__item ${idx === 0 ? 'is-active' : ''}" data-dept-item="${idx}">
        <button type="button" class="dept-list__btn" aria-expanded="${idx === 0 ? 'true' : 'false'}" data-dept-btn="${idx}">
          <span class="dept-list__num tabular">${padPersianTwo(d.order)}</span>
          <span>
            <span class="dept-list__name">${escapeHtml(d.name)}</span>
            <span class="dept-list__short">${escapeHtml(d.shortDesc)}</span>
          </span>
          <span aria-hidden="true" style="color:var(--muted);padding-block-start:4px;">${arrowLeftSvg()}</span>
        </button>
        <div class="dept-list__mobile-detail">
          ${course ? `<span style="font-size:0.86rem;color:var(--ink-secondary);">دورهٔ فعال: ${escapeHtml(course.title)}</span>` : ''}
          <a href="./department.html?slug=${encodeURIComponent(d.slug)}" class="link-arrow" style="font-size:0.9rem;">
            <span class="link-arrow__text">ورود به صفحهٔ ${escapeHtml(d.name)}</span>
            ${arrowLeftSvg()}
          </a>
        </div>
      </li>`;
    })
    .join('');

  paintDeptPreview(data.departments[0]);

  const activateDept = (idx) => {
    if (idx === activeDeptIdx) return;
    activeDeptIdx = idx;
    deptListEl.querySelectorAll('[data-dept-item]').forEach((item, i) => {
      item.classList.toggle('is-active', i === idx);
      item.querySelector('[data-dept-btn]')?.setAttribute('aria-expanded', String(i === idx));
    });
    deptPreviewEl?.classList.add('is-swapping');
    window.setTimeout(() => {
      paintDeptPreview(data.departments[idx]);
      deptPreviewEl?.classList.remove('is-swapping');
    }, 150);
  };

  deptListEl.querySelectorAll('[data-dept-btn]').forEach((btn) => {
    const idx = Number(btn.dataset.deptBtn);
    btn.addEventListener('click', () => activateDept(idx));
    btn.addEventListener('focus', () => activateDept(idx));
  });
}

/* ---- ۵. فرصت‌های باز (ناحیهٔ لاجوردی تیره) ---- */
const oppsGrid = document.querySelector('[data-home-opps]');
if (oppsGrid) {
  const openForms = filterForms(data.forms, {status: 'open'}).slice(0, 3);
  if (!openForms.length) {
    oppsGrid.innerHTML = `<p style="color:#dcdaf2;">در حال حاضر فرم ثبت‌نام یا پرسشنامهٔ بازی ثبت نشده است.</p>`;
  } else {
    oppsGrid.innerHTML = openForms
      .map((f) => {
        const status = computeFormStatus(f);
        return `
        <article class="opp-card">
          <div class="opp-card__type">${f.kind === 'survey' ? 'پرسشنامهٔ ناشناس' : 'ثبت‌نام برنامه'} · ${escapeHtml(f.organizer)}</div>
          <h3 class="opp-card__title">${escapeHtml(f.title)}</h3>
          <div class="opp-card__meta">
            <span>مهلت: <strong class="tabular">${escapeHtml(formatJalaliDate(f.endsAt))}</strong></span>
            <span>زمان تقریبی تکمیل: ${toPersianDigits(f.approxMinutes || 2)} دقیقه</span>
          </div>
          <a href="./form.html?id=${encodeURIComponent(f.id)}" class="btn btn--light btn--sm" style="margin-block-start:6px;align-self:flex-start;">
            ${escapeHtml(getFormCtaLabel(f, status))}
          </a>
        </article>`;
      })
      .join('');
  }
}

/* ---- ۶. هایلایت نوار عمودی کناری دسکتاپ عریض ---- */
const railLinks = document.querySelectorAll('.side-rail__link[data-section]');
if (railLinks.length && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          railLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.section === id));
        }
      }
    },
    {rootMargin: '-35% 0px -50% 0px', threshold: 0}
  );
  ['top', 'latest', 'departments', 'opportunities'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });
}
