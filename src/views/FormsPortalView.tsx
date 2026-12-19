import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  FileUp,
  Lock,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { MinimalPointedArchSVG } from '../components/ornaments/MinimalIsfahanAccents';
import type { Deputy, DynamicForm, FormField, ViewRoute } from '../types/app';
import { groupFieldsByStep, validateFormStepFields } from '../utils/filters';
import {
  computePortalFormStatus,
  formatDeadlineCountdown,
  generateTrackingCode,
  toPersianDigits,
} from '../utils/persian';

interface FormsPortalViewProps {
  forms: DynamicForm[];
  deputies: Deputy[];
  initialFormId?: string;
  initialFilter?: 'all' | 'registration' | 'survey';
  onNavigate: (next: ViewRoute) => void;
  onSubmitForm: (payload: {
    formId: string;
    trackingCode: string;
    respondentLabel: string;
    campus: string;
    answers: Record<string, string | string[] | number>;
  }) => void;
}

/**
 * Serene Unified Dark Obsidian-Indigo Studio for registrations & anonymous surveys.
 * Inherits the single persistent root LivingLogoCanvas with the attached square pattern PNG.
 */
export function FormsPortalView({
  forms,
  deputies,
  initialFormId,
  initialFilter = 'all',
  onNavigate,
  onSubmitForm,
}: FormsPortalViewProps) {
  const [selectedFormId, setSelectedFormId] = useState<string | null>(initialFormId ?? null);
  const [filterKind, setFilterKind] = useState<'all' | 'registration' | 'survey'>(initialFilter);

  const [stepIdx, setStepIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [answers, setAnswers] = useState<Record<string, string | string[] | number>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  useEffect(() => {
    setSelectedFormId(initialFormId ?? null);
    setStepIdx(0);
    setAnswers({});
    setErrors({});
    setSubmittedCode(null);
  }, [initialFormId]);

  const activeForm = useMemo(
    () => forms.find((f) => f.id === selectedFormId) ?? null,
    [forms, selectedFormId],
  );

  const stepGroups = useMemo(
    () => (activeForm ? groupFieldsByStep(activeForm.fields) : []),
    [activeForm],
  );

  const visibleForms = useMemo(() => {
    return forms.filter((f) => (filterKind === 'all' ? true : f.kind === filterKind));
  }, [forms, filterKind]);

  const openForm = (form: DynamicForm) => {
    const status = computePortalFormStatus(form);
    if (status !== 'باز') return;
    setSelectedFormId(form.id);
    setStepIdx(0);
    setDirection(1);
    setAnswers({});
    setErrors({});
    setSubmittedCode(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setAnswerValue = (fieldId: string, value: string | string[] | number) => {
    setAnswers((prev) => ({ ...prev, [fieldId]: value }));
    if (errors[fieldId]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[fieldId];
        return next;
      });
    }
  };

  const toggleMultiOption = (fieldId: string, option: string) => {
    const current = Array.isArray(answers[fieldId]) ? (answers[fieldId] as string[]) : [];
    const next = current.includes(option)
      ? current.filter((v) => v !== option)
      : [...current, option];
    setAnswerValue(fieldId, next);
  };

  const handleNextOrSubmit = () => {
    if (!activeForm) return;
    const currentFields = stepGroups[stepIdx] ?? [];
    const stepErrors = validateFormStepFields(currentFields, answers);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    if (stepIdx < stepGroups.length - 1) {
      setDirection(1);
      setStepIdx((s) => s + 1);
      return;
    }

    const code = generateTrackingCode();
    const respondentLabel = activeForm.anonymous
      ? 'پاسخ‌دهنده بدون نام'
      : String(answers.fullName || 'ثبت‌نامی جدید');
    const campus = String(answers.campus || 'تعیین‌نشده');

    onSubmitForm({
      formId: activeForm.id,
      trackingCode: code,
      respondentLabel,
      campus,
      answers,
    });
    setSubmittedCode(code);
    setAnswers({});
  };

  const handleBackStep = () => {
    if (stepIdx === 0) return;
    setDirection(-1);
    setStepIdx((s) => s - 1);
  };

  const renderField = (field: FormField) => {
    const val = answers[field.id];
    const error = errors[field.id];

    return (
      <div key={field.id} className="space-y-2.5">
        <label
          htmlFor={`field-${field.id}`}
          className="flex items-baseline justify-between gap-2 text-[14.5px] font-bold text-white"
        >
          <span>
            {field.label}
            {field.required && <span className="mr-1 text-[#F87171]">*</span>}
          </span>
          {!field.required && <span className="text-[11.5px] font-normal text-slate-400">اختیاری</span>}
        </label>

        {field.type === 'text' && (
          <input
            id={`field-${field.id}`}
            type="text"
            value={String(val ?? '')}
            onChange={(e) => setAnswerValue(field.id, e.target.value)}
            placeholder={field.placeholder ?? 'پاسخ خود را بنویسید...'}
            className={`obsidian-input h-12 w-full rounded-xl px-4 text-[14.5px] ${
              error ? '!border-[#F87171]' : ''
            }`}
          />
        )}

        {field.type === 'textarea' && (
          <textarea
            id={`field-${field.id}`}
            rows={4}
            value={String(val ?? '')}
            onChange={(e) => setAnswerValue(field.id, e.target.value)}
            placeholder={field.placeholder ?? 'توضیحات خود را وارد کنید...'}
            className={`obsidian-input w-full rounded-xl p-4 text-[14.5px] leading-[1.85] ${
              error ? '!border-[#F87171]' : ''
            }`}
          />
        )}

        {field.type === 'single' && (
          <div className="grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label={field.label}>
            {(field.options ?? []).map((opt) => {
              const selected = val === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setAnswerValue(field.id, opt)}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-right text-[13.5px] font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
                    selected
                      ? 'border-[#7C82F8] bg-[linear-gradient(135deg,rgba(59,59,133,0.9)_0%,rgba(35,101,53,0.85)_100%)] text-white shadow-[0_14px_30px_-14px_rgba(59,59,133,0.65)]'
                      : 'border-white/12 bg-white/[0.05] text-slate-200 hover:border-white/30 hover:bg-white/[0.09] hover:text-white'
                  }`}
                >
                  <span>{opt}</span>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      selected ? 'border-white bg-white text-[#3B3B85]' : 'border-white/30'
                    }`}
                  >
                    {selected && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {field.type === 'multi' && (
          <div className="grid gap-2.5 sm:grid-cols-2" role="group" aria-label={field.label}>
            {(field.options ?? []).map((opt) => {
              const selected = Array.isArray(val) && val.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  role="checkbox"
                  aria-checked={selected}
                  onClick={() => toggleMultiOption(field.id, opt)}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-right text-[13.5px] font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
                    selected
                      ? 'border-[#34D399] bg-[linear-gradient(135deg,rgba(35,101,53,0.9)_0%,rgba(59,59,133,0.85)_100%)] text-white shadow-[0_14px_30px_-14px_rgba(35,101,53,0.6)]'
                      : 'border-white/12 bg-white/[0.05] text-slate-200 hover:border-white/30 hover:bg-white/[0.09] hover:text-white'
                  }`}
                >
                  <span>{opt}</span>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      selected ? 'border-white bg-white text-[#236535]' : 'border-white/30'
                    }`}
                  >
                    {selected && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {field.type === 'rating' && (
          <div className="flex items-center gap-2.5" role="radiogroup" aria-label={field.label}>
            {[1, 2, 3, 4, 5].map((num) => {
              const selected = val === num;
              return (
                <button
                  key={num}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setAnswerValue(field.id, num)}
                  className={`flex h-12 flex-1 items-center justify-center rounded-xl border text-[15px] font-extrabold tabular-nums transition-all ${
                    selected
                      ? 'border-[#7C82F8] bg-[linear-gradient(135deg,#3B3B85,#236535)] text-white shadow-md -translate-y-0.5'
                      : 'border-white/12 bg-white/[0.05] text-slate-200 hover:border-white/35 hover:text-white'
                  }`}
                >
                  {toPersianDigits(num)}
                </button>
              );
            })}
          </div>
        )}

        {field.type === 'file' && (
          <label
            htmlFor={`field-${field.id}`}
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/25 bg-white/[0.04] px-5 py-7 text-center transition-colors hover:border-[#7C82F8] hover:bg-white/[0.08]"
          >
            <FileUp className="h-6 w-6 text-[#7C82F8]" />
            <span className="text-[13.5px] font-semibold text-white">
              {val ? `فایل انتخاب‌شده: ${String(val)}` : 'برای انتخاب فایل کلیک کنید (حالت نمایشی)'}
            </span>
            <span className="text-[11.5px] text-slate-400">
              PDF، JPG یا PNG — در قالب نمایشی فایلی به سرور ارسال نمی‌شود
            </span>
            <input
              id={`field-${field.id}`}
              type="file"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setAnswerValue(field.id, file.name);
              }}
            />
          </label>
        )}

        {error && (
          <p role="alert" className="text-[12.5px] font-semibold text-[#F87171]">
            {error}
          </p>
        )}
      </div>
    );
  };

  const progressPct =
    stepGroups.length > 0 ? Math.round(((stepIdx + 1) / stepGroups.length) * 100) : 0;

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="relative z-10 mx-auto max-w-[1160px] px-4 py-10 sm:px-6 lg:py-14">
        {!activeForm ? (
          /* PORTAL INDEX */
          <div className="space-y-10">
            <div className="relative mx-auto max-w-2xl text-center">
              <div className="mx-auto mb-4 inline-flex items-center gap-2 text-[12px] font-semibold text-[#34D399]">
                <Lock className="h-3.5 w-3.5" />
                <span>بدون نیاز به ایجاد حساب کاربری یا ورود</span>
              </div>
              <h1 className="text-[2rem] font-black text-white sm:text-[2.6rem]">
                درگاه متمرکز ثبت‌نام‌ها و پرسشنامه‌ها
              </h1>
              <p className="mt-3 text-[15px] leading-[1.9] text-slate-300">
                ثبت‌نام دوره‌ها، اردوهای جهادی و پاسخ‌گویی به نظرسنجی‌های استانی در فضایی آرام، سریع و چندمرحله‌ای.
              </p>

              {/* Kind filter tabs */}
              <div className="liquid-glass-card mt-7 inline-flex items-center gap-1 rounded-xl p-1">
                {[
                  { id: 'all', label: 'همه' },
                  { id: 'registration', label: 'ثبت‌نام دوره و اردو' },
                  { id: 'survey', label: 'پرسشنامه و نظرسنجی' },
                ].map((tab) => {
                  const active = filterKind === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilterKind(tab.id as 'all' | 'registration' | 'survey')}
                      className={`relative rounded-lg px-4 py-2 text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                        active ? 'text-white' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="portalKindTab"
                          className="absolute inset-0 rounded-lg border border-white/20 bg-[linear-gradient(135deg,#3B3B85,#236535)]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleForms.map((form) => {
                const status = computePortalFormStatus(form);
                const dep = deputies.find((d) => d.slug === form.deputySlug);
                const isOpen = status === 'باز';

                return (
                  <article
                    key={form.id}
                    className={`border-beam-card liquid-glass-card flex h-full flex-col rounded-2xl p-4 sm:p-6 transition-all duration-200 ${
                      isOpen
                        ? 'hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.07]'
                        : 'opacity-65'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[12px]">
                      <span
                        className={`font-bold ${
                          status === 'باز'
                            ? 'text-[#34D399]'
                            : status === 'به‌زودی'
                              ? 'text-[#7C82F8]'
                              : 'text-slate-400'
                        }`}
                      >
                        {status}
                      </span>
                      <span className="text-slate-400">
                        {form.kind === 'survey' ? 'پرسشنامه' : 'ثبت‌نام'}
                      </span>
                    </div>

                    <h2 className="mt-3 text-[16.5px] font-extrabold leading-[1.55] text-white">
                      {form.title}
                    </h2>
                    <p className="mt-2 text-[13px] leading-[1.8] text-slate-300">
                      {form.subtitle}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2 text-[11.5px] text-slate-400">
                      <span>{dep?.shortName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3 w-3" />
                        حدود {toPersianDigits(form.estimatedMinutes)} دقیقه
                      </span>
                    </div>

                    <div className="mt-auto pt-5">
                      <button
                        type="button"
                        disabled={!isOpen}
                        onClick={() => openForm(form)}
                        className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[13px] font-bold transition-colors ${
                          isOpen
                            ? 'bg-[linear-gradient(135deg,#3B3B85,#236535)] text-white hover:brightness-110'
                            : 'border border-white/10 bg-white/[0.04] text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <span>
                          {isOpen
                            ? form.kind === 'survey'
                              ? 'شروع پرسشنامه'
                              : 'تکمیل فرم ثبت‌نام'
                            : status === 'به‌زودی'
                              ? 'به‌زودی فعال می‌شود'
                              : 'مهلت به پایان رسیده'}
                        </span>
                        {isOpen && <ArrowLeft className="h-4 w-4" />}
                      </button>
                      {isOpen && (
                        <div className="mt-2 text-center text-[11px] text-slate-400 tabular-nums">
                          {formatDeadlineCountdown(form.deadlineISO)}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ) : submittedCode ? (
          /* SUCCESS CONFIRMATION SCREEN */
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="liquid-glass-card relative mx-auto max-w-xl overflow-hidden rounded-3xl p-5 text-center shadow-[0_32px_80px_-24px_rgba(0,0,0,0.8)] sm:p-12"
          >
            <MinimalPointedArchSVG
              animateDraw
              solidColor="#34D399"
              strokeWidth={1.2}
              className="pointer-events-none absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] opacity-35"
            />

            <div className="relative z-10">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#34D399]/30 bg-[#236535]/25">
                <svg viewBox="0 0 52 52" className="h-12 w-12" fill="none">
                  <motion.circle
                    cx="26"
                    cy="26"
                    r="23"
                    stroke="#34D399"
                    strokeWidth="2.5"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                  />
                  <motion.path
                    d="M15 27 L23 35 L37 19"
                    stroke="#34D399"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.4, delay: 0.42, ease: 'easeOut' }}
                  />
                </svg>
              </div>

              <h1 className="mt-6 text-[1.65rem] font-black text-white">
                پاسخ شما با موفقیت ثبت شد
              </h1>
              <p className="mt-2.5 text-[14px] leading-[1.85] text-slate-300">
                این سامانه در حالت قالب نمایشی اجرا می‌شود و اطلاعات شما برای بررسی در بخش «پاسخ‌ها و ثبت‌نامی‌ها» پنل مدیریت همین نشست نمایش داده می‌شود.
              </p>

              <div className="mt-6 inline-block rounded-2xl border border-white/15 bg-white/[0.06] px-6 py-3.5">
                <div className="text-[11px] font-medium text-slate-400">کد رهگیری نمایشی</div>
                <div className="mt-1 text-[1.35rem] font-black text-[#7C82F8] tabular-nums">
                  {submittedCode}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFormId(null);
                    setSubmittedCode(null);
                  }}
                  className="inline-flex h-11 items-center rounded-xl border border-white/15 bg-white/[0.06] px-5 text-[13px] font-bold text-white hover:border-white/35 hover:bg-white/[0.12]"
                >
                  بازگشت به فهرست فرم‌ها
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'home' })}
                  className="inline-flex h-11 items-center rounded-xl bg-[linear-gradient(135deg,#3B3B85,#236535)] px-5 text-[13px] font-bold text-white hover:brightness-110"
                >
                  صفحه اصلی سایت
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          /* MULTI-STEP INTERACTIVE FORM STUDIO */
          <div className="mx-auto max-w-2xl">
            <button
              type="button"
              onClick={() => setSelectedFormId(null)}
              className="mb-5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-slate-300 hover:text-white"
            >
              <ArrowRight className="h-4 w-4" />
              <span>بازگشت به فهرست فرم‌ها</span>
            </button>

            <div className="liquid-glass-card overflow-hidden rounded-3xl shadow-[0_32px_84px_-24px_rgba(0,0,0,0.8)]">
              {/* Glowing 3-Color Gradient Progress Bar */}
              <div className="h-2 w-full bg-white/10">
                <motion.div
                  className="h-full bg-[linear-gradient(270deg,#7C82F8_0%,#34D399_55%,#F87171_100%)] shadow-[0_0_16px_rgba(124,130,248,0.55)]"
                  initial={false}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>

              <div className="p-4 sm:p-9">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                  <span className="font-semibold text-[#7C82F8]">
                    {activeForm.kind === 'survey' ? 'پرسشنامه بدون نام' : 'ثبت‌نام مستقیم'}
                  </span>
                  <span className="font-bold text-[#34D399] tabular-nums">
                    مرحله {toPersianDigits(stepIdx + 1)} از {toPersianDigits(stepGroups.length)}
                  </span>
                </div>

                <h1 className="mt-2.5 text-[1.45rem] font-black leading-[1.45] text-white sm:text-[1.7rem]">
                  {activeForm.title}
                </h1>
                <p className="mt-1.5 text-[13.5px] text-slate-300">{activeForm.subtitle}</p>

                {/* Animated Directional RTL Step Body */}
                <div className="mt-8 overflow-x-clip">
                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.div
                      key={stepIdx}
                      custom={direction}
                      initial={{ opacity: 0, x: direction > 0 ? -28 : 28 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: direction > 0 ? 28 : -28 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-6"
                    >
                      {(stepGroups[stepIdx] ?? []).map(renderField)}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Footer Controls */}
                <div className="mt-9 flex items-center justify-between gap-3 border-t border-white/10 pt-6">
                  <button
                    type="button"
                    disabled={stepIdx === 0}
                    onClick={handleBackStep}
                    className={`inline-flex h-11 items-center gap-1.5 rounded-xl px-4 text-[13.5px] font-semibold transition-colors ${
                      stepIdx === 0
                        ? 'text-slate-600 cursor-not-allowed'
                        : 'border border-white/15 bg-white/[0.06] text-white hover:border-white/35 hover:bg-white/[0.12]'
                    }`}
                  >
                    <ArrowRight className="h-4 w-4" />
                    <span>مرحله قبل</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextOrSubmit}
                    className="kinetic-sheen-btn inline-flex h-11 items-center gap-2 rounded-xl bg-[linear-gradient(135deg,#3B3B85_0%,#236535_100%)] px-6 text-[13.5px] font-bold text-white shadow-[0_14px_30px_-14px_rgba(35,101,53,0.65)] transition-transform hover:-translate-y-0.5"
                  >
                    {stepIdx < stepGroups.length - 1 ? (
                      <>
                        <span>مرحله بعد</span>
                        <ArrowLeft className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        <span>ثبت نهایی</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
