import {normalizePersian} from '../utils/persian.js';
import {computeFormStatus} from './status.js';

/**
 * فیلتر، مرتب‌سازی و جست‌وجوی یکپارچه روی مطالب، دوره‌ها و فرم‌ها
 */

export function filterPosts(posts, options = {}) {
  const {
    type = 'all',
    departmentId = 'all',
    topic = 'all',
    query = '',
    range = 'all',
    sort = 'newest',
    includeDrafts = false,
    now = new Date(),
  } = options;

  const q = normalizePersian(query);
  const nowMs = now instanceof Date ? now.getTime() : new Date(now).getTime();

  const filtered = posts.filter((post) => {
    if (!includeDrafts && post.publishState !== 'published') return false;
    if (type !== 'all' && post.type !== type) return false;
    if (departmentId !== 'all' && post.departmentId !== departmentId) return false;
    if (topic !== 'all' && post.topic !== topic) return false;

    if (range !== 'all' && post.publishedAt) {
      const pubMs = new Date(post.publishedAt).getTime();
      const diffDays = (nowMs - pubMs) / (1000 * 60 * 60 * 24);
      if (range === '7d' && diffDays > 7) return false;
      if (range === '30d' && diffDays > 30) return false;
      if (range === '90d' && diffDays > 90) return false;
    }

    if (q) {
      const haystack = normalizePersian(
        `${post.title} ${post.summary} ${post.kicker || ''} ${post.topic || ''}`
      );
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    const ta = new Date(a.publishedAt || 0).getTime();
    const tb = new Date(b.publishedAt || 0).getTime();
    return sort === 'oldest' ? ta - tb : tb - ta;
  });

  return filtered;
}

export function filterCourses(courses, options = {}) {
  const {departmentId = 'all', status = 'all', query = '', includeDrafts = false} = options;
  const q = normalizePersian(query);

  return courses.filter((course) => {
    if (!includeDrafts && course.publishState !== 'published') return false;
    if (departmentId !== 'all' && course.departmentId !== departmentId) return false;
    if (status !== 'all' && course.status !== status) return false;
    if (q) {
      const hay = normalizePersian(`${course.title} ${course.summary} ${course.audience || ''}`);
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterForms(forms, options = {}) {
  const {
    kind = 'all',
    departmentId = 'all',
    status = 'all',
    query = '',
    includeDrafts = false,
    now = new Date(),
  } = options;
  const q = normalizePersian(query);

  return forms
    .filter((form) => {
      const computed = computeFormStatus(form, now);
      if (!includeDrafts && (computed === 'draft' || computed === 'archived')) return false;
      if (kind !== 'all' && form.kind !== kind) return false;
      if (departmentId !== 'all' && form.departmentId !== departmentId) return false;
      if (status !== 'all' && computed !== status) return false;
      if (q) {
        const hay = normalizePersian(`${form.title} ${form.summary} ${form.organizer || ''}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const sa = computeFormStatus(a, now);
      const sb = computeFormStatus(b, now);
      const order = {open: 0, upcoming: 1, full: 2, ended: 3, draft: 4, archived: 5};
      if (order[sa] !== order[sb]) return order[sa] - order[sb];
      return new Date(a.endsAt || 0).getTime() - new Date(b.endsAt || 0).getTime();
    });
}

export function searchAll(data, rawQuery, now = new Date()) {
  const q = normalizePersian(rawQuery);
  if (!q) {
    return {posts: [], departments: [], courses: [], forms: []};
  }

  return {
    posts: filterPosts(data.posts || [], {query: rawQuery, now}),
    departments: (data.departments || []).filter((d) =>
      normalizePersian(`${d.name} ${d.shortDesc} ${d.intro} ${(d.focusAreas || []).join(' ')}`).includes(q)
    ),
    courses: filterCourses(data.courses || [], {query: rawQuery}),
    forms: filterForms(data.forms || [], {query: rawQuery, now}),
  };
}
