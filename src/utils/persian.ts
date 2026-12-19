const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

export function toLatinDigits(value: string): string {
  let out = String(value);
  for (let i = 0; i < 10; i++) {
    out = out.split(PERSIAN_DIGITS[i]).join(String(i));
    out = out.split(ARABIC_DIGITS[i]).join(String(i));
  }
  return out;
}

export function normalizePersian(input: string): string {
  if (!input) return '';
  return toLatinDigits(input)
    .replace(/\u064A/g, '\u06CC') // ي -> ی
    .replace(/\u0649/g, '\u06CC') // ى -> ی
    .replace(/\u0643/g, '\u06A9') // ك -> ک
    .replace(/[\u064B-\u0652\u0670]/g, '') // diacritics
    .replace(/\u200C/g, ' ') // ZWNJ -> space
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function formatJalaliDate(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      timeZone: 'Asia/Tehran',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return toPersianDigits(isoDate.slice(0, 10));
  }
}

export function formatJalaliShort(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      timeZone: 'Asia/Tehran',
      day: 'numeric',
      month: 'short',
    }).format(date);
  } catch {
    return toPersianDigits(isoDate.slice(5, 10));
  }
}

export function getDaysRemaining(deadlineISO: string, now = Date.now()): number {
  const target = new Date(deadlineISO).getTime();
  if (Number.isNaN(target)) return 0;
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}

export function computePortalFormStatus(
  form: {
    deadlineISO: string;
    startsAtISO?: string;
    statusOverride?: 'active' | 'ended' | 'upcoming';
    capacity?: number;
    registeredCount: number;
  },
  now = Date.now(),
): 'باز' | 'به‌زودی' | 'پایان‌یافته' {
  if (form.statusOverride === 'ended') return 'پایان‌یافته';
  if (form.statusOverride === 'upcoming') return 'به‌زودی';
  const deadline = new Date(form.deadlineISO).getTime();
  if (!Number.isNaN(deadline) && deadline < now) return 'پایان‌یافته';
  if (form.startsAtISO) {
    const start = new Date(form.startsAtISO).getTime();
    if (!Number.isNaN(start) && start > now) return 'به‌زودی';
  }
  if (typeof form.capacity === 'number' && form.capacity > 0 && form.registeredCount >= form.capacity) {
    return 'پایان‌یافته';
  }
  return 'باز';
}

export function formatDeadlineCountdown(deadlineISO: string, now = Date.now()): string {
  const days = getDaysRemaining(deadlineISO, now);
  if (days < 0) return 'مهلت پایان‌یافته';
  if (days === 0) return 'آخرین روز مهلت';
  if (days === 1) return '۱ روز باقی‌مانده';
  return `${toPersianDigits(days)} روز باقی‌مانده`;
}

export function escapeCsvCell(value: unknown): string {
  const raw = Array.isArray(value) ? value.join('، ') : String(value ?? '');
  const trimmed = raw.replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function buildCsvDocument(headers: string[], rows: unknown[][]): string {
  const bom = '\uFEFF';
  const headerLine = headers.map(escapeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return bom + [headerLine, ...bodyLines].join('\r\n');
}

export function generateTrackingCode(seed?: number): string {
  const n = seed ?? Math.floor(100000 + Math.random() * 899999);
  return `BSJ-${toPersianDigits(n)}`;
}

export function relativeIsoDays(offsetDays: number): string {
  const d = new Date();
  d.setHours(18, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString();
}
