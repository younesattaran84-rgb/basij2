# راهنمای تحویل به برنامه‌نویس (Handoff)

## ۱. هویت بصری و دارایی‌ها

تمامی سه رنگ اصلی برند مستقیماً از فایل لوگوی اصلی پیوست نمونه‌برداری شده‌اند:

- لاجوردی/نیلی برند (`--brand-indigo`): `#37337F`
- سبز برند (`--brand-green`): `#256837`
- قرمز تأکید (`--brand-red`): `#E31E24`
- قرمز تیره‌تر ویژهٔ متن خطا (`--danger-text`): `#B61923`

### فهرست دارایی‌های استفاده‌شده

| دارایی | مسیر | محل استفاده |
| --- | --- | --- |
| لوگوی اصلی PNG (`3656×3069`) | `public/assets/aistudio/___________________0e8e9337.png` | سربرگ، پابرگ، سربرگ فرم و پنل مدیریت (بدون بازطراحی یا انیمیشن) |
| قلم محلی Vazirmatn (WOFF2 + OFL) | `public/assets/fonts/` | تمام صفحات عمومی و مدیریت |
| تصویرسازی‌های اختصاصی لایه‌کاغذی (۶ اثر) | `public/assets/images/*.jpg` | خبرهای منتخب، کارت‌های آرشیو، معاونت‌ها و بخش روایت |

**نکتهٔ دارایی‌های واقعی:** شش تصویرسازی فعلی برای نمایش منسجم و بدون لینک خارجی تولید شده‌اند. پیش از انتشار رسمی، در صورت تمایل عکس‌های واقعی و دارای مجوز دانشگاه و اردوها را جایگزین آن‌ها کنید. همچنین نشانی‌ها و راه‌های ارتباطی واقعی در `about.html` و فوتر باید پس از تأیید درج شوند.

## ۲. ساختار موجودیت‌های داده

- **Department:** `{ id, slug, order, name, shortDesc, intro, accentColor, image, imageAlt, focusAreas[] }`
- **Post:** `{ id, slug, type: 'news'|'announcement'|'photo', topic, kicker, title, summary, departmentId, publishedAt, publishState: 'published'|'draft'|'archived', image, imageAlt, imageCaption, gallery[], quote, body[], relatedCourseId, relatedFormId }`
- **Course:** `{ id, title, departmentId, status, publishState, format, audience, schedule, location, capacity, deadline, summary, syllabus[], formId }`
- **Form:** `{ id, kind: 'register'|'survey', title, departmentId, organizer, summary, approxMinutes, publishState, startsAt, endsAt, capacity, filledCount, relatedCourseId, steps[] }`
- **Step:** `{ id, title, description, questions[] }`
- **Question:** `{ id, type: 'text'|'textarea'|'number'|'select'|'radio'|'checkbox'|'scale', label, hint, required, options?, otherOption?, pattern?, scaleLabels? }`
- **DemoResponse:** `{ id, formId, submittedAt, answers }` (صرفاً دادهٔ ساختگی برای قالب نمایش پاسخ‌ها در مدیریت)

## ۳. لایهٔ خدمات و محل اتصال API واقعی

کلیهٔ عملیات خواندن و نوشتن در `src/services/store.js` متمرکز شده‌اند. منطق خالص و مستقل از DOM نیز در فایل‌های زیر جدا شده است:

- `src/services/status.js` — تعیین قطعی وضعیت فرم (با اولویت `draft/archived > ended > full > upcoming > open`)
- `src/services/filter.js` — فیلتر، مرتب‌سازی و جست‌وجوی یکسان‌سازی‌شدهٔ فارسی
- `src/services/validation.js` — اعتبارسنجی تعریف فرم در فرم‌ساز و اعتبارسنجی پاسخ‌های هر گام
- `src/utils/persian.js` — تبدیل ارقام، نرمال‌سازی حروف عربی/فارسی، `Intl.DateTimeFormat` با تقویم `persian` و منطقهٔ `Asia/Tehran`، و ساخت امن CSV فارسی

برای اتصال به بک‌اند واقعی (REST یا GraphQL)، تنها توابع `src/services/store.js` را با درخواست‌های شبکه جایگزین کنید.

## ۴. محدودیت‌های حالت نمایشی و الزامات نسخهٔ عملیاتی

این قالب صرفاً فرانت‌اند نمایشی است. موارد زیر باید پیش از بهره‌برداری واقعی در **بک‌اند** پیاده‌سازی شوند:

1. احراز هویت واقعی و کنترل دسترسی مبتنی بر نقش (RBAC) برای مسیرهای `admin/*`
2. اعتبارسنجی سمت سرور، کنترل اتمی ظرفیت و زمان شروع/پایان ثبت‌نام‌ها
3. ذخیره‌سازی امن، حریم خصوصی و گزارش‌گیری واقعی پاسخ‌های ثبت‌نام و پرسشنامه‌ها
4. آپلود امن و بهینه‌سازی تصاویر (با بررسی نوع فایل، حجم و مجوز)
5. تولید کد پیگیری رسمی و سامانهٔ اطلاع‌رسانی تأییدشده
