import {parseNumericInput} from '../utils/persian.js';

/**
 * اعتبارسنجی تعریف فرم (در فرم‌ساز) و پاسخ‌های بازدیدکننده (در جریان فرم)
 */

export function validateFormDefinition(form) {
  const errors = [];
  if (!form || !String(form.title || '').trim()) {
    errors.push('عنوان فرم الزامی است.');
  }
  if (!String(form?.departmentId || '').trim()) {
    errors.push('انتخاب معاونت برگزارکننده الزامی است.');
  }
  if (form?.startsAt && form?.endsAt) {
    const startMs = new Date(form.startsAt).getTime();
    const endMs = new Date(form.endsAt).getTime();
    if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs < startMs) {
      errors.push('زمان پایان نمی‌تواند پیش از زمان شروع باشد.');
    }
  }
  if (form?.capacity !== null && form?.capacity !== undefined && form?.capacity !== '') {
    const cap = Number(form.capacity);
    if (Number.isNaN(cap) || cap < 1 || !Number.isInteger(cap)) {
      errors.push('ظرفیت باید عدد صحیح مثبت یا خالی باشد.');
    }
  }

  const steps = Array.isArray(form?.steps) ? form.steps : [];
  const allQuestions = steps.flatMap((s) => (Array.isArray(s.questions) ? s.questions : []));
  if (allQuestions.length === 0) {
    errors.push('برای انتشار فرم دست‌کم یک سؤال معتبر لازم است.');
  }

  for (const q of allQuestions) {
    if (!String(q.label || '').trim()) {
      errors.push('متن همهٔ سؤال‌ها باید تکمیل شود.');
      break;
    }
    if (['select', 'radio', 'checkbox'].includes(q.type)) {
      const validOpts = (q.options || []).map((o) => String(o).trim()).filter(Boolean);
      if (validOpts.length < 2) {
        errors.push(`سؤال «${q.label || 'بدون عنوان'}» دست‌کم به دو گزینه نیاز دارد.`);
      }
    }
  }

  return {valid: errors.length === 0, errors};
}

export function validateStepAnswers(step, answers = {}) {
  const fieldErrors = {};
  const questions = Array.isArray(step?.questions) ? step.questions : [];

  for (const q of questions) {
    const val = answers[q.id];
    const otherVal = answers[`${q.id}__other`];

    if (q.type === 'checkbox') {
      const arr = Array.isArray(val) ? val : [];
      if (q.required && arr.length === 0) {
        fieldErrors[q.id] = 'لطفاً دست‌کم یک گزینه را انتخاب کنید.';
        continue;
      }
      if (q.otherOption && arr.includes(q.otherOption) && !String(otherVal || '').trim()) {
        fieldErrors[`${q.id}__other`] = 'لطفاً توضیح گزینهٔ «سایر» را بنویسید.';
      }
      continue;
    }

    const str = String(val ?? '').trim();
    if (q.required && str === '') {
      fieldErrors[q.id] = 'تکمیل این بخش الزامی است.';
      continue;
    }

    if (str !== '' && q.type === 'number') {
      const num = parseNumericInput(str);
      if (Number.isNaN(num)) {
        fieldErrors[q.id] = 'لطفاً فقط عدد (با ارقام فارسی یا انگلیسی) وارد کنید.';
      } else if (typeof q.min === 'number' && num < q.min) {
        fieldErrors[q.id] = 'عدد واردشده از حداقل مجاز کمتر است.';
      } else if (typeof q.max === 'number' && num > q.max) {
        fieldErrors[q.id] = 'عدد واردشده از حداکثر مجاز بیشتر است.';
      }
    }

    if (str !== '' && q.pattern === 'studentId') {
      const latin = str.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
      if (!/^\d{6,12}$/.test(latin)) {
        fieldErrors[q.id] = 'شمارهٔ دانشجویی نمونه باید بین ۶ تا ۱۲ رقم باشد.';
      }
    }

    if (q.type === 'radio' && q.otherOption && str === q.otherOption && !String(otherVal || '').trim()) {
      fieldErrors[`${q.id}__other`] = 'لطفاً توضیح گزینهٔ «سایر» را بنویسید.';
    }
  }

  return {
    valid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}
