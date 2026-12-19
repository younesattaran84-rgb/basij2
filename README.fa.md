# پایگاه بسیج دانشجویی دانشگاه فرهنگیان استان اصفهان

این پروژه یک اپلیکیشن تک‌صفحه‌ای (SPA)، راست‌به‌چپ، واکنش‌گرا و فوق‌سبک با **React، TypeScript، Tailwind CSS v4، Framer Motion و Vite** است که با تم تیره یکپارچه (`#070911`)، انیمیشن برگشت‌پذیر صفحه ورود، بخش‌های معاونت‌ها، کنگره شهدا، یادمان شهید فدایی، دوره آرما، سامانه فرم‌ها و پنل مدیریت دمو پیاده‌سازی شده است.

## پیش‌نیاز و اجرا

- نسخه پیشنهادی Node.js: **۲۰ یا بالاتر**
- نصب وابستگی‌ها:
  ```bash
  npm install
  ```
- اجرای محیط توسعه:
  ```bash
  npm run dev
  ```
- ساخت خروجی تولیدی (`dist/`):
  ```bash
  npm run build
  ```
- پیش‌نمایش خروجی ساخته‌شده:
  ```bash
  npm run preview
  ```
- بررسی تایپ‌اسکریپت:
  ```bash
  npm run lint
  ```

## ساختار پوشه‌ها

- `src/App.tsx`: روتر داخلی، بارگذاری تنبل (Code Splitting) صفحات فرعی و چیدمان سراسری
- `src/views/`: صفحات اصلی (`HomeView`, `NewsArchiveView`, `DeputyDetailView`, `CourseDetailView`, `MartyrsCongressView`, `FadaeiView`, `FormsPortalView`, `AdminDashboardView`)
- `src/components/layout/`: نوار ناوبری بالا (`HorizontalNavbar`)، داک پایین موبایل و دکمه بازگشت به بالا دسکتاپ (`VerticalQuickRail`)، صفحه ورود برگشت‌پذیر (`OpeningCurtain`)، فوتر تعاملی (`Footer`) و جستجوی سریع (`QuickSearchModal`)
- `src/components/effects/`: پس‌زمینه زنده ابسیدین، نشانگر قلم دسکتاپ (`PenCursor`)، افکت‌های اسکرول و کارت سه‌بعدی
- `src/data/mockData.ts`: داده‌های نمونه، لینک شبکه‌های رسمی و مسیر فایل‌های لوگو
- `src/styles/tokens.css`: متغیرها و توکن‌های رنگ و تایپوگرافی برند
- `src/index.css`: استایل‌های سراسری، فونت‌های محلی `Vazirmatn` و الگوی SVG پس‌زمینه
- `public/assets/`: دارایی‌های بهینه‌شده و سبک

## مسیر فایل‌های قابل‌تعویض

- **لوگوی رسمی بسیج دانشجویی:** `public/assets/basij-logo.webp`
- **آیکون رسمی ایتا:** `public/assets/eitaa-logo.webp`
- **آیکون رسمی بله:** `public/assets/bale-logo.webp`
- **الگوی هندسی پس‌زمینه (مربع/لوزی):** `public/assets/patterns/diamond-square.svg`
- **فونت‌های محلی Vazirmatn (وزن‌های ۴۰۰ تا ۸۰۰):** `public/assets/fonts/`

> تمامی تصاویر خام حجیم، الگوهای قدیمی و فایل‌های اضافی حذف شده‌اند تا خروجی پروژه کاملاً سبک، سریع و آماده تحویل باشد.
