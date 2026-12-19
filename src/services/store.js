import {createSeedData} from '../data/seed.js';

/**
 * لایهٔ خدمات دادهٔ نمایشی (مبتنی بر sessionStorage همان زبانه)
 * برنامه‌نویس در نسخهٔ عملیاتی می‌تواند توابع این فایل را به API واقعی متصل کند.
 * نکته: پاسخ‌های واردشدهٔ بازدیدکننده هرگز در این ذخیره‌ساز قرار نمی‌گیرند.
 */

const STORAGE_KEY = 'basij_isfahan_demo_v1';

function readState() {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.departments) || !Array.isArray(parsed.posts)) {
      throw new Error('Invalid state');
    }
    return parsed;
  } catch {
    return createSeedData();
  }
}

function writeState(next) {
  next.meta = next.meta || {};
  next.meta.updatedAt = new Date().toISOString();
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // اگر sessionStorage محدود بود، جریان UI مختل نشود
  }
  return next;
}

export function getData() {
  return readState();
}

export function resetDemoData() {
  const seed = createSeedData();
  writeState(seed);
  return seed;
}

export function getDepartmentById(id) {
  const data = readState();
  return data.departments.find((d) => d.id === id) || null;
}

export function getDepartmentBySlug(slug) {
  const data = readState();
  return data.departments.find((d) => d.slug === slug) || null;
}

export function getPostBySlug(slug) {
  const data = readState();
  return data.posts.find((p) => p.slug === slug) || null;
}

export function getCourseById(id) {
  const data = readState();
  return data.courses.find((c) => c.id === id) || null;
}

export function getFormById(id) {
  const data = readState();
  return data.forms.find((f) => f.id === id) || null;
}

export function getHeroPosts() {
  const data = readState();
  const published = data.posts.filter((p) => p.publishState === 'published');
  const ordered = [];
  for (const slug of data.heroOrder || []) {
    const found = published.find((p) => p.slug === slug);
    if (found && found.image) ordered.push(found);
  }
  if (ordered.length < 3) {
    for (const p of published) {
      if (p.image && !ordered.some((o) => o.id === p.id)) ordered.push(p);
      if (ordered.length >= 3) break;
    }
  }
  return ordered.slice(0, 3);
}

export function savePost(post) {
  const data = readState();
  const idx = data.posts.findIndex((p) => p.id === post.id);
  if (idx >= 0) {
    data.posts[idx] = {...data.posts[idx], ...post};
  } else {
    data.posts.unshift(post);
  }
  writeState(data);
  return post;
}

export function setHeroOrder(slugs) {
  const data = readState();
  data.heroOrder = slugs.slice(0, 3);
  writeState(data);
  return data.heroOrder;
}

export function saveCourse(course) {
  const data = readState();
  const idx = data.courses.findIndex((c) => c.id === course.id);
  if (idx >= 0) {
    data.courses[idx] = {...data.courses[idx], ...course};
  } else {
    data.courses.unshift(course);
  }
  writeState(data);
  return course;
}

export function saveForm(form) {
  const data = readState();
  const idx = data.forms.findIndex((f) => f.id === form.id);
  if (idx >= 0) {
    data.forms[idx] = {...data.forms[idx], ...form};
  } else {
    data.forms.unshift(form);
  }
  writeState(data);
  return form;
}

export function deleteForm(id) {
  const data = readState();
  data.forms = data.forms.filter((f) => f.id !== id);
  writeState(data);
}

export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
