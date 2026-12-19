/**
 * محاسبهٔ واحد و قطعی وضعیت فرم‌ها در همهٔ بخش‌های عمومی و مدیریت
 * اولویت: پیش‌نویس/بایگانی > پایان‌یافته > ظرفیت تکمیل > به‌زودی > باز
 */

export const FORM_STATUS_META = {
  open: {
    code: 'open',
    label: 'باز',
    cssClass: 'status-label--open',
    ctaRegister: 'شروع ثبت‌نام',
    ctaSurvey: 'پاسخ به پرسشنامه',
  },
  upcoming: {
    code: 'upcoming',
    label: 'به‌زودی',
    cssClass: 'status-label--upcoming',
    ctaRegister: 'زمان شروع هنوز نرسیده',
    ctaSurvey: 'زمان پاسخ‌گویی نرسیده',
  },
  full: {
    code: 'full',
    label: 'ظرفیت تکمیل',
    cssClass: 'status-label--full',
    ctaRegister: 'ظرفیت تکمیل شده است',
    ctaSurvey: 'ظرفیت پاسخ‌گویی تکمیل',
  },
  ended: {
    code: 'ended',
    label: 'پایان‌یافته',
    cssClass: 'status-label--ended',
    ctaRegister: 'مهلت ثبت‌نام پایان یافته',
    ctaSurvey: 'مهلت پاسخ پایان یافته',
  },
  draft: {
    code: 'draft',
    label: 'پیش‌نویس',
    cssClass: 'status-label--draft',
    ctaRegister: 'منتشر نشده',
    ctaSurvey: 'منتشر نشده',
  },
  archived: {
    code: 'archived',
    label: 'بایگانی‌شده',
    cssClass: 'status-label--ended',
    ctaRegister: 'بایگانی شده است',
    ctaSurvey: 'بایگانی شده است',
  },
};

export function computeFormStatus(form, now = new Date()) {
  if (!form) return 'ended';
  if (form.publishState === 'draft') return 'draft';
  if (form.publishState === 'archived') return 'archived';

  const nowMs = now instanceof Date ? now.getTime() : new Date(now).getTime();
  const startMs = form.startsAt ? new Date(form.startsAt).getTime() : null;
  const endMs = form.endsAt ? new Date(form.endsAt).getTime() : null;

  // اگر هم منقضی و هم تکمیل ظرفیت است، «پایان‌یافته» اولویت دارد
  if (endMs !== null && !Number.isNaN(endMs) && nowMs > endMs) {
    return 'ended';
  }

  const hasCapacity = typeof form.capacity === 'number' && form.capacity > 0;
  const filled = typeof form.filledCount === 'number' ? form.filledCount : 0;
  if (hasCapacity && filled >= form.capacity) {
    return 'full';
  }

  if (startMs !== null && !Number.isNaN(startMs) && nowMs < startMs) {
    return 'upcoming';
  }

  return 'open';
}

export function getFormStatusMeta(status) {
  return FORM_STATUS_META[status] || FORM_STATUS_META.ended;
}

export function getFormCtaLabel(form, status) {
  const meta = getFormStatusMeta(status);
  return form?.kind === 'survey' ? meta.ctaSurvey : meta.ctaRegister;
}

export function hasDefinedCapacity(form) {
  return typeof form?.capacity === 'number' && form.capacity > 0;
}
