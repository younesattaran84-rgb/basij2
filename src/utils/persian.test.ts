import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCsvDocument,
  computePortalFormStatus,
  normalizePersian,
  toLatinDigits,
  toPersianDigits,
  relativeIsoDays,
} from './persian';
import { filterNewsItems, groupFieldsByStep, validateFormStepFields } from './filters';
import { INITIAL_FORMS, INITIAL_NEWS } from '../data/mockData';

test('toPersianDigits and toLatinDigits convert accurately', () => {
  assert.equal(toPersianDigits('2026-09'), '۲۰۲۶-۰۹');
  assert.equal(toLatinDigits('۰۹۱۳۴۵۶۷۸۹۰'), '09134567890');
  assert.equal(toLatinDigits('١٢٣'), '123');
});

test('normalizePersian unifies Arabic ي/ك, digits, and ZWNJ', () => {
  assert.equal(normalizePersian('دانشجومعلمانِ كشور يادداشت'), 'دانشجومعلمان کشور یادداشت');
  assert.equal(normalizePersian('ثبت‌نام ۱۴۰۵'), normalizePersian('ثبت نام 1405'));
});

test('computePortalFormStatus resolves ended, upcoming, full, and active', () => {
  const now = Date.now();
  assert.equal(
    computePortalFormStatus({ deadlineISO: relativeIsoDays(-2), registeredCount: 10 }, now),
    'پایان‌یافته',
  );
  assert.equal(
    computePortalFormStatus({ deadlineISO: relativeIsoDays(5), statusOverride: 'upcoming', registeredCount: 0 }, now),
    'به‌زودی',
  );
  assert.equal(
    computePortalFormStatus({ deadlineISO: relativeIsoDays(5), capacity: 50, registeredCount: 50 }, now),
    'پایان‌یافته',
  );
  assert.equal(
    computePortalFormStatus({ deadlineISO: relativeIsoDays(5), capacity: 50, registeredCount: 25 }, now),
    'باز',
  );
});

test('buildCsvDocument adds BOM and neutralizes formula injection', () => {
  const csv = buildCsvDocument(['نام', 'یادداشت'], [['=SUM(A1)', 'گزارش، «نمونه»']]);
  assert.equal(csv.startsWith('\uFEFF'), true);
  assert.equal(csv.includes('"\'=SUM(A1)"'), true);
  assert.equal(csv.includes('"گزارش، «نمونه»"'), true);
});

test('filterNewsItems normalizes Arabic search characters and sorts by importance', () => {
  const hits = filterNewsItems(INITIAL_NEWS, { query: 'بيانيه' });
  assert.ok(hits.some((n) => n.category === 'بیانیه‌ها'));

  const sorted = filterNewsItems(INITIAL_NEWS, { sort: 'important' });
  assert.ok(sorted[0].importance >= sorted[1].importance);
});

test('validateFormStepFields validates required fields, Persian phones, and ratings', () => {
  const errors = validateFormStepFields(
    [
      { id: 'fullName', label: 'نام', type: 'text', required: true, step: 1 },
      { id: 'phone', label: 'تلفن', type: 'text', required: true, step: 1 },
      { id: 'score', label: 'امتیاز', type: 'rating', required: true, step: 1 },
    ],
    { fullName: '', phone: '۰۹۱۲۳', score: 0 },
  );
  assert.ok(errors.fullName);
  assert.ok(errors.phone);
  assert.ok(errors.score);

  const okErrors = validateFormStepFields(
    [{ id: 'phone', label: 'تلفن', type: 'text', required: true, step: 1 }],
    { phone: '۰۹۱۳۱۲۳۴۵۶۷' },
  );
  assert.deepEqual(okErrors, {});
});

test('groupFieldsByStep groups form fields cleanly in ascending order', () => {
  const steps = groupFieldsByStep(INITIAL_FORMS[0].fields);
  assert.equal(steps.length, 4);
  assert.ok(steps[0].length >= 1);
});
