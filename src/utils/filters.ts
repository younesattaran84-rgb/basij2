import type { FormField, NewsCategory, NewsItem } from '../types/app';
import { normalizePersian, toLatinDigits } from './persian';

export function filterNewsItems(
  items: NewsItem[],
  opts: {
    query?: string;
    category?: NewsCategory | 'همه';
    deputySlug?: string;
    sort?: 'newest' | 'important';
  },
): NewsItem[] {
  const q = normalizePersian(opts.query ?? '');
  const filtered = items.filter((item) => {
    if (opts.category && opts.category !== 'همه' && item.category !== opts.category) {
      return false;
    }
    if (opts.deputySlug && opts.deputySlug !== 'all' && item.deputySlug !== opts.deputySlug) {
      return false;
    }
    if (q) {
      const hay = normalizePersian(`${item.title} ${item.excerpt} ${item.category}`);
      return hay.includes(q);
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (opts.sort === 'important') {
      if (b.importance !== a.importance) return b.importance - a.importance;
    }
    return new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime();
  });
}

export function validateFormStepFields(
  fields: FormField[],
  answers: Record<string, string | string[] | number>,
): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const field of fields) {
    const raw = answers[field.id];
    if (field.required) {
      if (field.type === 'multi') {
        if (!Array.isArray(raw) || raw.length === 0) {
          errors[field.id] = 'لطفاً حداقل یک گزینه را انتخاب کنید.';
        }
      } else if (field.type === 'rating') {
        if (typeof raw !== 'number' || raw < 1 || raw > 5) {
          errors[field.id] = 'لطفاً یک امتیاز از ۱ تا ۵ انتخاب کنید.';
        }
      } else if (!raw || String(raw).trim() === '') {
        errors[field.id] = 'تکمیل این فیلد الزامی است.';
      }
    }

    if (field.id === 'phone' && raw && String(raw).trim() !== '') {
      const latinPhone = toLatinDigits(String(raw)).replace(/[\s-]/g, '');
      if (!/^09\d{9}$/.test(latinPhone)) {
        errors[field.id] = 'شماره تماس باید ۱۱ رقم و با ۰۹ شروع شود.';
      }
    }

    if (field.id === 'studentId' && raw && String(raw).trim() !== '') {
      const latinId = toLatinDigits(String(raw)).replace(/\D/g, '');
      if (latinId.length < 7 || latinId.length > 12) {
        errors[field.id] = 'شماره دانشجویی معتبر نیست.';
      }
    }
  }

  return errors;
}

export function groupFieldsByStep(fields: FormField[]): FormField[][] {
  if (fields.length === 0) return [];
  const map = new Map<number, FormField[]>();
  for (const field of fields) {
    const s = Math.max(1, field.step || 1);
    const list = map.get(s) ?? [];
    list.push(field);
    map.set(s, list);
  }
  return Array.from(map.entries())
    .sort((a, b) => a[0] - b[0])
    .map((entry) => entry[1]);
}
