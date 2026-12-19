import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Newspaper,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AmbientBrandBackground } from '../components/effects/AmbientBrandBackground';
import { ArchMediaFrame } from '../components/effects/ArchMediaFrame';
import {
  AnimatedCounter,
  KineticHeading,
  MagneticButton,
  RotatingPhraseSlot,
  ScrollReveal,
} from '../components/effects/ScrollReveal';
import { Tilt3DCard } from '../components/effects/Tilt3DCard';
import { OpeningCurtain } from '../components/layout/OpeningCurtain';
import { BrandLogo, DeputyIcon } from '../components/layout/SocialIcons';
import { TulipEmblem } from '../components/ornaments/DeputyEmblems';
import { CONGRESS_INFO, FADAEI_PROFILE } from '../data/mockData';
import type {
  Deputy,
  DynamicForm,
  NewsCategory,
  NewsItem,
  ViewRoute,
} from '../types/app';
import {
  computePortalFormStatus,
  formatDeadlineCountdown,
  formatJalaliDate,
  formatJalaliShort,
  toPersianDigits,
} from '../utils/persian';

interface HomeViewProps {
  news: NewsItem[];
  deputies: Deputy[];
  forms: DynamicForm[];
  onNavigate: (next: ViewRoute) => void;
  onSelectArticle: (item: NewsItem) => void;
  onOpeningStateChange?: (isOpening: boolean) => void;
}

const NEWS_TABS: Array<NewsCategory | 'همه'> = [
  'همه',
  'اخبار تشکیلاتی',
  'اطلاعیه‌ها',
  'بیانیه‌ها',
  'گزارش رویدادها',
];

const HERO_PHRASES = [
  'جهاد تبیین و رسانه',
  'رشد و کادرسازی تشکیلاتی',
  'سیاست‌ورزی و مطالبه‌گری',
  'خدمت جهادی و فرهنگی',
];

export function HomeView({
  news,
  deputies,
  forms,
  onNavigate,
  onSelectArticle,
  onOpeningStateChange,
}: HomeViewProps) {
  const featuredSlides = useMemo(() => {
    const f = news.filter((n) => n.featured);
    return (f.length >= 3 ? f : news).slice(0, 3);
  }, [news]);

  const urgentItems = useMemo(() => news.filter((n) => n.urgent), [news]);

  const [slideIdx, setSlideIdx] = useState(0);
  const [urgentIdx, setUrgentIdx] = useState(0);
  const [urgentPaused, setUrgentPaused] = useState(false);
  const [activeTab, setActiveTab] = useState<NewsCategory | 'همه'>('همه');
  // 0..5 = deputies, 6 = «کنگره شهدا» (دبیرخانه ویژه — strictly NOT a deputy)
  const [activeUnitIdx, setActiveUnitIdx] = useState(0);
  const homeScrollRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: pageScroll } = useScroll({
    target: homeScrollRef,
    offset: ['start start', 'end end'],
  });
  // Delicate scroll-choreographed ambient light washes gliding across sections
  const lightWashX1 = useTransform(pageScroll, [0, 0.5, 1], ['-18%', '24%', '-10%']);
  const lightWashX2 = useTransform(pageScroll, [0, 0.5, 1], ['22%', '-18%', '16%']);
  const dividerGlowOpacity = useTransform(pageScroll, [0.15, 0.45, 0.78], [0.25, 0.85, 0.45]);

  useEffect(() => {
    if (urgentItems.length <= 1 || urgentPaused) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const t = window.setInterval(() => {
      setUrgentIdx((prev) => (prev + 1) % urgentItems.length);
    }, 5200);
    return () => window.clearInterval(t);
  }, [urgentItems.length, urgentPaused]);

  const activeSlide = featuredSlides[slideIdx] ?? featuredSlides[0];
  const activeSlideDeputy = deputies.find((d) => d.slug === activeSlide?.deputySlug);
  const activeUrgent = urgentItems[urgentIdx % Math.max(1, urgentItems.length)];

  const filteredNews = useMemo(() => {
    const list =
      activeTab === 'همه'
        ? news
        : news.filter((item) => item.category === activeTab);
    return list.slice(0, 5);
  }, [news, activeTab]);

  const isCongressActive = activeUnitIdx === deputies.length;
  const activeDeputy = deputies[Math.min(activeUnitIdx, deputies.length - 1)] ?? deputies[0];
  const activeDeputyLatestNews = useMemo(
    () => (isCongressActive ? undefined : news.find((n) => n.deputySlug === activeDeputy?.slug)),
    [news, activeDeputy, isCongressActive],
  );

  const openForms = useMemo(
    () =>
      forms
        .filter((f) => computePortalFormStatus(f) === 'باز')
        .slice(0, 4),
    [forms],
  );

  const stepSlide = (delta: number) => {
    setSlideIdx((prev) => (prev + delta + featuredSlides.length) % featuredSlides.length);
  };

  const stepUrgent = (delta: number) => {
    if (urgentItems.length === 0) return;
    setUrgentIdx((prev) => (prev + delta + urgentItems.length) % urgentItems.length);
  };

  const featuredSpotlightCard = (
    <div className="relative w-full max-w-[482px]" style={{ perspective: 1200 }}>
      {/* Calibrated 3-color ambient halo beneath card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[36px] opacity-65"
        style={{
          background:
            'radial-gradient(circle at 22% 18%, rgba(59,59,133,0.45), transparent 56%), radial-gradient(circle at 80% 76%, rgba(35,101,53,0.38), transparent 56%), radial-gradient(circle at 50% 92%, rgba(225,33,28,0.24), transparent 56%)',
          filter: 'blur(30px)',
        }}
      />

      <Tilt3DCard maxTilt={5} glareOpacity={0.14} borderBeam className="group relative rounded-3xl">
        <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#0B0E18]/92 shadow-[0_38px_90px_-28px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-2xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)]"
          />

          <AnimatePresence mode="wait">
            {activeSlide && (
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, clipPath: 'inset(0 6% 0 0)' }}
                animate={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }}
                exit={{ opacity: 0, clipPath: 'inset(0 0 0 6%)' }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 flex flex-col"
              >
                <div className="p-3 pb-0 sm:p-5 sm:pb-0">
                  <div className="relative">
                    <ArchMediaFrame
                      label={activeSlide.aspectTag}
                      caption="قالب گرافیکی آماده جایگزینی تصویر شاخص"
                      accent={activeSlideDeputy?.accentColor ?? '#3B3B85'}
                      secondary={activeSlideDeputy?.secondaryColor ?? '#236535'}
                      className="h-[138px] w-full sm:h-[210px] lg:h-[245px]"
                    />
                    <div className="absolute bottom-2 right-2 left-2 flex items-center justify-between rounded-xl border border-white/15 bg-[#0B0E18]/78 px-2.5 py-1 text-[10px] text-white backdrop-blur-xl sm:bottom-3 sm:right-3 sm:left-3 sm:px-3.5 sm:py-2 sm:text-[11.5px]">
                      <span className="truncate font-semibold">
                        {activeSlideDeputy?.shortName ?? activeSlide.category}
                      </span>
                      <span className="shrink-0 text-[#D5BC91] tabular-nums">
                        {formatJalaliShort(activeSlide.dateISO)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-3 text-right sm:px-6 sm:pb-6 sm:pt-5">
                  <div className="flex items-center justify-between gap-2 text-[10.5px] sm:text-[11.5px]">
                    <div className="flex items-center gap-1.5 text-[#57D9E4] sm:gap-2">
                      <span className="font-semibold">{activeSlide.category}</span>
                      <span aria-hidden="true" className="text-white/30">·</span>
                      <span className="text-slate-400 tabular-nums">
                        {toPersianDigits(activeSlide.readMinutes)} دقیقه مطالعه
                      </span>
                    </div>
                    <span className="text-[10.5px] font-semibold text-[#34D399] sm:text-[11px]">
                      رویداد شاخص
                    </span>
                  </div>

                  <h2 className="mt-1.5 line-clamp-2 text-[14.5px] font-extrabold leading-[1.45] text-white sm:mt-2 sm:text-[19px] sm:leading-[1.5]">
                    {activeSlide.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-[1.7] text-slate-300 sm:text-[13px] sm:leading-[1.8]">
                    {activeSlide.excerpt}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5 sm:mt-4 sm:pt-3.5">
                    <button
                      type="button"
                      onClick={() => onSelectArticle(activeSlide)}
                      className="group/btn inline-flex items-center gap-1.5 text-[13px] font-bold text-white transition-colors hover:text-[#57D9E4] whitespace-nowrap"
                    >
                      <span>مطالعه کامل</span>
                      <ArrowLeft className="h-4 w-4 transition-transform group-hover/btn:-translate-x-1" />
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => stepSlide(-1)}
                        aria-label="اسلاید قبلی"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-slate-200 backdrop-blur-md transition-colors hover:border-white/35 hover:bg-white/[0.12] hover:text-white"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                      <span className="min-w-[46px] text-center text-[12px] font-semibold text-slate-200 tabular-nums">
                        {toPersianDigits(`0${slideIdx + 1}`)} / {toPersianDigits(`0${featuredSlides.length}`)}
                      </span>
                      <button
                        type="button"
                        onClick={() => stepSlide(1)}
                        aria-label="اسلاید بعدی"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-slate-200 backdrop-blur-md transition-colors hover:border-white/35 hover:bg-white/[0.12] hover:text-white"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Tilt3DCard>
    </div>
  );

  const heroTextColumn = (
    <div className="lg:col-span-6 space-y-3 sm:space-y-4 lg:space-y-6">
      {/* Fixed single-line baseline alignment for محور فعالیت */}
      <div className="inline-flex max-w-full items-center gap-2 flex-nowrap overflow-hidden rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-[11px] font-semibold text-slate-200 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.5)] backdrop-blur-2xl sm:gap-2.5 sm:px-4 sm:py-1.5 sm:text-[12.5px]">
        <span className="leading-6 whitespace-nowrap shrink-0 sm:leading-7">محور فعالیت:</span>
        <RotatingPhraseSlot
          phrases={HERO_PHRASES}
          className="font-extrabold text-[#34D399] shrink-0"
        />
        <span aria-hidden="true" className="hidden sm:inline leading-7 text-[#D5BC91] shrink-0">•</span>
        <span className="leading-7 whitespace-nowrap font-bold text-[#F87171] shrink-0 hidden sm:inline">
          استان اصفهان
        </span>
      </div>

      <h1 className="text-[22px] font-black leading-[1.35] text-white sm:text-3xl lg:text-5xl lg:leading-[1.28]">
        معلم تراز انقلاب؛
        <span className="flowing-gradient-text-dark mt-1 block">
          پیشگام اندیشه، فرهنگ و خدمت
        </span>
      </h1>

      <p className="max-w-[52ch] text-[13px] leading-6 text-slate-300 sm:text-sm sm:leading-[1.85] lg:text-base lg:leading-[1.9]">
        روایت رسمی فعالیت‌های تشکیلاتی، بیانیه‌ها، دوره‌های توانمندسازی و اردوهای جهادی بسیج دانشجویی دانشگاه فرهنگیان استان اصفهان در یک درگاه منسجم و بدون نیاز به حساب کاربری.
      </p>

      <div className="flex flex-wrap items-center gap-2.5 pt-1 sm:gap-3">
        <MagneticButton
          onClick={() => onNavigate({ name: 'forms' })}
          className="group inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-[linear-gradient(135deg,#3B3B85_0%,#236535_100%)] px-4 py-2.5 text-xs font-bold text-white shadow-[0_18px_40px_-14px_rgba(59,59,133,0.65)] whitespace-nowrap sm:h-12 sm:gap-2.5 sm:px-6 sm:text-sm"
        >
          <span>ثبت‌نام رویدادها و پرسشنامه‌ها</span>
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1.5 sm:h-4 sm:w-4" />
        </MagneticButton>

        <MagneticButton
          strength={0.16}
          onClick={() => {
            const el = document.getElementById('deputies-showcase');
            el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          className="liquid-glass-card group inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white transition-colors hover:border-white/30 hover:bg-white/[0.10] whitespace-nowrap sm:h-12 sm:px-6 sm:text-sm"
        >
          <Layers className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span>معاونت‌ها و کنگره شهدا</span>
        </MagneticButton>
      </div>

      {/* Single compact 3-column dark frosted glass stats bar */}
      <div className="liquid-glass-card grid w-full max-w-md grid-cols-3 divide-x divide-x-reverse divide-white/10 rounded-2xl py-2.5 px-2 text-center text-[11px] text-slate-300 sm:max-w-fit sm:px-3 sm:py-3 sm:text-[12.5px]">
        <span className="px-1.5 sm:px-4 whitespace-nowrap">
          <AnimatedCounter
            value={deputies.length}
            className="font-black text-white"
          />{' '}
          معاونت تخصصی
        </span>
        <span className="px-1.5 sm:px-4 whitespace-nowrap">
          <AnimatedCounter
            value={openForms.length}
            className="font-black text-[#34D399]"
          />{' '}
          فرم باز
        </span>
        <span className="px-1.5 sm:px-4 whitespace-nowrap">
          <AnimatedCounter
            value={news.length}
            className="font-black text-[#7C82F8]"
          />{' '}
          گزارش و بیانیه
        </span>
      </div>
    </div>
  );

  return (
    <div ref={homeScrollRef} className="relative bg-transparent">
      {/* Scroll-Choreographed Subtle Diagonal Ambient Light Washes across Home Page */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <motion.div
          style={{ x: lightWashX1 }}
          className="absolute top-[28%] right-[10%] h-[360px] w-[62vw] rounded-full opacity-[0.11]"
        >
          <div
            className="h-full w-full rounded-full"
            style={{
              background:
                'linear-gradient(115deg, rgba(124,130,248,0.65) 0%, rgba(52,211,153,0.45) 55%, transparent 100%)',
              filter: 'blur(110px)',
            }}
          />
        </motion.div>
        <motion.div
          style={{ x: lightWashX2 }}
          className="absolute bottom-[18%] left-[8%] h-[320px] w-[54vw] rounded-full opacity-[0.09]"
        >
          <div
            className="h-full w-full rounded-full"
            style={{
              background:
                'linear-gradient(245deg, rgba(225,33,28,0.55) 0%, rgba(59,59,133,0.45) 58%, transparent 100%)',
              filter: 'blur(115px)',
            }}
          />
        </motion.div>
      </div>

      {/* CHAPTER 1 — TRUE REVERSIBLE SCROLL-DRIVEN EXPANSION FROM BOTTOM-RIGHT PREVIEW INTO HOME HERO */}
      <OpeningCurtain onOpeningStateChange={onOpeningStateChange}>
        <section
          id="home-hero"
          className="relative flex min-h-[100dvh] w-full flex-col justify-start overflow-hidden bg-[#070911]/94 px-4 pt-[68px] pb-6 sm:px-6 sm:pt-20 lg:justify-center lg:px-8 lg:pt-24 lg:pb-12"
        >
          <div
            aria-hidden="true"
            className="obsidian-square-pattern pointer-events-none absolute inset-0"
            style={{
              maskImage:
                'radial-gradient(ellipse 92% 84% at 50% 44%, rgba(0,0,0,0.95) 0%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 92% 84% at 50% 44%, rgba(0,0,0,0.95) 0%, transparent 100%)',
            }}
          />
          <AmbientBrandBackground />

          <div className="relative z-10 mx-auto w-full max-w-[1380px]">
            <div className="grid items-center gap-5 sm:gap-6 lg:grid-cols-12 lg:gap-12">
              {heroTextColumn}
              <div className="flex justify-center lg:col-span-6 lg:justify-end">
                {featuredSpotlightCard}
              </div>
            </div>
          </div>
        </section>
      </OpeningCurtain>

      {/* Mobile & Tablet (< 1024px ONLY): Real unclipped normal-flow Hero stack (ZERO h-[100dvh] overflow-hidden clipping, ZERO overlap with Urgent bar!) */}
      <section
        aria-label="معرفی پایگاه"
        className="relative z-10 -mt-[100dvh] flex h-auto w-full flex-col gap-5 overflow-visible bg-[#070911]/94 px-4 pt-[68px] pb-5 sm:gap-6 sm:px-6 sm:pt-20 sm:pb-6 lg:hidden"
      >
        <div
          aria-hidden="true"
          className="obsidian-square-pattern pointer-events-none absolute inset-0"
          style={{
            maskImage:
              'radial-gradient(ellipse 92% 84% at 50% 34%, rgba(0,0,0,0.95) 0%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 92% 84% at 50% 34%, rgba(0,0,0,0.95) 0%, transparent 100%)',
          }}
        />
        <AmbientBrandBackground />

        <div className="relative z-10 mx-auto flex w-full max-w-[640px] flex-col gap-5 sm:gap-6">
          {heroTextColumn}
          <div className="flex justify-center">
            {featuredSpotlightCard}
          </div>
        </div>
      </section>

      {/* UNIFIED DARK FROSTED GLASS URGENT ANNOUNCEMENTS BAR */}
      {urgentItems.length > 0 && activeUrgent && (
        <section
          id="urgent-strip"
          aria-label="اطلاعیه‌های فوری"
          className="relative z-10 mx-auto max-w-[1380px] px-4 pt-0 pb-2 sm:px-6 lg:px-8 lg:pt-4"
          onMouseEnter={() => setUrgentPaused(true)}
          onMouseLeave={() => setUrgentPaused(false)}
        >
          <div className="liquid-glass-urgent urgent-border-sweep flex flex-col gap-2.5 rounded-2xl p-4 sm:gap-3 sm:px-5 sm:py-3.5 md:flex-row md:items-center md:gap-4">
            <div className="flex shrink-0 items-center gap-2 text-[12.5px] font-extrabold text-[#F87171]">
              <span className="h-2 w-2 rounded-full bg-[#F87171] shadow-[0_0_10px_rgba(248,113,113,0.85)]" aria-hidden="true" />
              <span className="whitespace-nowrap">اطلاعیه‌های فوری</span>
            </div>

            <span aria-hidden="true" className="hidden h-5 w-px bg-white/15 md:block" />

            <div className="relative min-h-[26px] flex-1 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.button
                  key={activeUrgent.id}
                  type="button"
                  onClick={() => onSelectArticle(activeUrgent)}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="flex w-full items-center gap-2.5 text-right text-[13.5px] font-semibold text-white transition-colors hover:text-[#7C82F8]"
                >
                  <span className="truncate">{activeUrgent.title}</span>
                  <span className="shrink-0 text-[11px] font-medium text-slate-400 tabular-nums">
                    ({formatJalaliShort(activeUrgent.dateISO)})
                  </span>
                </motion.button>
              </AnimatePresence>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 md:justify-end">
              {urgentItems.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepUrgent(-1)}
                    aria-label="اطلاعیه قبلی"
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-slate-300 backdrop-blur-xl transition-colors hover:border-white/35 hover:bg-white/[0.12] hover:text-white"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[40px] text-center text-[11px] font-bold text-slate-200 tabular-nums">
                    {toPersianDigits(`0${(urgentIdx % urgentItems.length) + 1}`)} / {toPersianDigits(`0${urgentItems.length}`)}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepUrgent(1)}
                    aria-label="اطلاعیه بعدی"
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-slate-300 backdrop-blur-xl transition-colors hover:border-white/35 hover:bg-white/[0.12] hover:text-white"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => onNavigate({ name: 'news', category: 'اطلاعیه‌ها' })}
                className="group inline-flex items-center gap-1 text-[12.5px] font-bold text-[#7C82F8] hover:text-white whitespace-nowrap transition-colors"
              >
                <span>همه اطلاعیه‌ها</span>
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* CHAPTER 2 — DARK OBSIDIAN NEWS & ANNOUNCEMENTS BENTO GRID */}
      <section className="relative bg-transparent py-10 sm:py-14 lg:py-20">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="block text-[12px] font-bold text-[#57D9E4]">آرشیو روزآمد</span>
              <KineticHeading className="mt-1.5 text-[1.75rem] font-black sm:text-[2.15rem]" underlineWidth={160}>
                اخبار، بیانیه‌ها و اطلاعیه‌ها
              </KineticHeading>
            </div>

            <div
              role="tablist"
              aria-label="فیلتر دسته‌بندی اخبار"
              className="liquid-glass-card flex flex-wrap items-center gap-1 rounded-xl p-1"
            >
              {NEWS_TABS.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab)}
                    className={`relative rounded-lg px-3.5 py-2 text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                      isActive ? 'text-white' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="newsBentoTab"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="absolute inset-0 rounded-lg border border-white/20 bg-[linear-gradient(135deg,rgba(59,59,133,0.85)_0%,rgba(35,101,53,0.72)_100%)]"
                      />
                    )}
                    <span className="relative z-10">{tab}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            {filteredNews.length === 0 ? (
              <div className="liquid-glass-card lg:col-span-12 rounded-2xl py-16 text-center text-sm text-slate-400">
                مطلبی در این دسته‌بندی یافت نشد.
              </div>
            ) : (
              <>
                {filteredNews[0] && (
                  <ScrollReveal mode="curtain" className="lg:col-span-6">
                    <Tilt3DCard maxTilt={5} borderBeam className="group h-full rounded-2xl">
                      <article className="liquid-glass-card relative flex h-full flex-col overflow-hidden rounded-2xl transition-all duration-300 group-hover:border-white/25 group-hover:bg-white/[0.07]">
                        <div className="p-5 pb-0">
                          <ArchMediaFrame
                            label={filteredNews[0].aspectTag}
                            accent={deputies.find((d) => d.slug === filteredNews[0].deputySlug)?.accentColor}
                            secondary={deputies.find((d) => d.slug === filteredNews[0].deputySlug)?.secondaryColor}
                            className="h-[240px] w-full"
                          />
                        </div>
                        <div className="flex flex-1 flex-col p-4 sm:p-5">
                          <div className="flex flex-wrap items-center gap-2 text-[12px] text-slate-400">
                            <span className="font-bold text-[#7C82F8]">{filteredNews[0].category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{formatJalaliDate(filteredNews[0].dateISO)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{toPersianDigits(filteredNews[0].readMinutes)} دقیقه</span>
                          </div>
                          <h3 className="mt-3 text-[1.35rem] font-extrabold leading-[1.45] text-white">
                            {filteredNews[0].title}
                          </h3>
                          <p className="mt-3 text-[14.5px] leading-[1.85] text-slate-300">
                            {filteredNews[0].excerpt}
                          </p>
                          <div className="mt-auto flex items-center justify-between pt-6">
                            <button
                              type="button"
                              onClick={() => onSelectArticle(filteredNews[0])}
                              className="group/link inline-flex items-center gap-1.5 text-[13.5px] font-bold text-white transition-colors hover:text-[#57D9E4]"
                            >
                              <span>مطالعه گزارش</span>
                              <ArrowLeft className="h-4 w-4 transition-transform group-hover/link:-translate-x-1.5" />
                            </button>
                            {filteredNews[0].linkedFormId && (
                              <button
                                type="button"
                                onClick={() => onNavigate({ name: 'forms', formId: filteredNews[0].linkedFormId })}
                                className="text-[12.5px] font-bold text-[#34D399] hover:underline"
                              >
                                ورود به ثبت‌نام مرتبط
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    </Tilt3DCard>
                  </ScrollReveal>
                )}

                <div className="lg:col-span-6 grid gap-4 sm:gap-5 sm:grid-cols-2">
                  {filteredNews.slice(1, 5).map((item, idx) => {
                    const dep = deputies.find((d) => d.slug === item.deputySlug);
                    return (
                      <ScrollReveal key={item.id} delay={idx * 0.08} className="h-full">
                        <Tilt3DCard maxTilt={5} borderBeam className="group h-full rounded-2xl">
                          <article className="liquid-glass-card flex h-full flex-col overflow-hidden rounded-2xl transition-all duration-300 group-hover:border-white/25 group-hover:bg-white/[0.07]">
                            <div
                              className="h-[2px] w-full opacity-75 transition-opacity duration-300 group-hover:opacity-100"
                              style={{ background: dep?.accentColor ?? '#7C82F8' }}
                            />
                            <div className="flex flex-1 flex-col p-4 sm:p-5">
                              <div className="flex items-center justify-between gap-2 text-[11.5px] text-slate-400">
                                <span className="font-bold text-[#D5BC91]">
                                  {item.category}
                                </span>
                                <span className="tabular-nums">{formatJalaliShort(item.dateISO)}</span>
                              </div>
                              <h3 className="mt-2.5 line-clamp-3 text-[15.5px] font-bold leading-[1.55] text-white">
                                {item.title}
                              </h3>
                              <p className="mt-2 line-clamp-2 text-[13px] leading-[1.75] text-slate-300">
                                {item.excerpt}
                              </p>
                              <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-3.5 mt-4">
                                <button
                                  type="button"
                                  onClick={() => onSelectArticle(item)}
                                  className="group/link inline-flex items-center gap-1 text-[12.5px] font-bold text-white hover:text-[#57D9E4]"
                                >
                                  <span>ادامه مطلب</span>
                                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover/link:-translate-x-1" />
                                </button>
                                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 tabular-nums">
                                  <Clock className="h-3 w-3" />
                                  {toPersianDigits(item.readMinutes)} د
                                </span>
                              </div>
                            </div>
                          </article>
                        </Tilt3DCard>
                      </ScrollReveal>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'news' })}
              className="liquid-glass-card kinetic-sheen-btn group inline-flex items-center gap-2 rounded-xl px-6 py-3 text-[13.5px] font-bold text-white transition-colors hover:border-white/30 hover:bg-white/[0.10]"
            >
              <Newspaper className="h-4 w-4" />
              <span>مشاهده آرشیو جامع اخبار و اطلاعیه‌ها</span>
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1.5" />
            </button>
          </div>
        </div>
      </section>

      {/* CHAPTER 3 — DEEP OBSIDIAN DEPUTIES & «کنگره شهدا» SHOWCASE */}
      <section
        id="deputies-showcase"
        className="relative overflow-hidden py-10 text-white sm:py-14 lg:py-20 border-t border-white/10"
      >
        {/* Scroll-illuminated hairline divider */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: dividerGlowOpacity }}
          className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-[linear-gradient(90deg,transparent,rgba(124,130,248,0.75),rgba(52,211,153,0.75),rgba(248,113,113,0.65),transparent)]"
        />
        <AmbientBrandBackground />

        <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col items-center text-center sm:mb-14">
            <div className="emblem-float-3d relative mb-5 flex h-20 w-20 items-center justify-center sm:mb-6 sm:h-24 sm:w-24">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-5 rounded-full opacity-55"
                style={{
                  background:
                    'radial-gradient(circle, rgba(59,59,133,0.5) 0%, rgba(35,101,53,0.3) 45%, transparent 72%)',
                  filter: 'blur(20px)',
                }}
              />
              <div className="relative flex h-full w-full items-center justify-center rounded-full border border-white/25 bg-white/[0.08] p-3 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.35)] backdrop-blur-xl">
                <div className="flex h-full w-full items-center justify-center rounded-full bg-white/[0.94] p-2">
                  <BrandLogo className="h-full w-auto object-contain" />
                </div>
              </div>
            </div>

            <span className="block text-xs font-bold text-[#57D9E4]">ساختار تشکیلاتی</span>
            <div className="mt-1.5 w-full">
              <KineticHeading center className="text-xl font-black sm:text-2xl lg:text-[2.3rem] text-center" underlineWidth={155}>
                معاونت‌ها و کنگره شهدا
              </KineticHeading>
            </div>
            <p className="mt-2.5 max-w-xl text-sm leading-[1.85] text-slate-300 sm:text-[14.5px]">
              هر معاونت و دبیرخانه ویژه «کنگره شهدا» دارای صفحه اختصاصی، برنامه‌ها و آرشیو مستقل است.
            </p>
          </div>

          {/* Desktop Split Interactive Stage (6 Deputies + 7th «کنگره شهدا» — NOT a معاونت) */}
          <div className="hidden lg:grid lg:grid-cols-12 lg:gap-8 lg:items-stretch">
            <div className="liquid-glass-dark lg:col-span-6 flex flex-col divide-y divide-white/10 overflow-hidden rounded-3xl">
              {deputies.map((dep, idx) => {
                const isSelected = activeUnitIdx === idx;
                return (
                  <button
                    key={dep.id}
                    type="button"
                    onMouseEnter={() => setActiveUnitIdx(idx)}
                    onFocus={() => setActiveUnitIdx(idx)}
                    onClick={() => setActiveUnitIdx(idx)}
                    className={`group relative flex flex-1 items-center justify-between gap-4 px-6 py-4 text-right transition-all duration-200 ${
                      isSelected ? 'bg-white/[0.09]' : 'hover:bg-white/[0.05]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="deputyActiveBar"
                        className="absolute right-0 top-3 bottom-3 w-[3px] rounded-full"
                        style={{ background: dep.accentColor }}
                      />
                    )}
                    <div className="flex items-center gap-4 min-w-0">
                      <span
                        className={`text-[13px] font-bold tabular-nums transition-colors ${
                          isSelected ? 'text-[#D5BC91]' : 'text-slate-500'
                        }`}
                      >
                        {dep.index}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[15.5px] font-bold text-white">
                          {dep.name}
                        </div>
                        <div className="mt-0.5 line-clamp-1 text-[12px] text-slate-400">
                          {dep.mission}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 ${
                        isSelected
                          ? 'border-white/35 bg-white/14 text-white'
                          : 'border-white/12 bg-white/[0.04] text-slate-300'
                      }`}
                      style={{ boxShadow: `inset 0 0 0 1px ${dep.accentColor}30` }}
                    >
                      <DeputyIcon iconKey={dep.iconKey} className="h-[18px] w-[18px]" />
                    </span>
                  </button>
                );
              })}

              {/* 7th Distinguished Entry: کنگره شهدا (دبیرخانه ویژه — strictly NOT a معاونت!) */}
              <button
                type="button"
                onMouseEnter={() => setActiveUnitIdx(deputies.length)}
                onFocus={() => setActiveUnitIdx(deputies.length)}
                onClick={() => setActiveUnitIdx(deputies.length)}
                className={`group relative flex flex-1 items-center justify-between gap-4 px-6 py-4 text-right transition-all duration-200 ${
                  isCongressActive ? 'bg-[#E1211C]/[0.12]' : 'hover:bg-[#E1211C]/[0.06]'
                }`}
              >
                {isCongressActive && (
                  <motion.span
                    layoutId="deputyActiveBar"
                    className="absolute right-0 top-3 bottom-3 w-[3px] rounded-full bg-[#E1211C]"
                  />
                )}
                <div className="flex items-center gap-4 min-w-0">
                  <span className="shrink-0 rounded-full border border-[#E1211C]/35 bg-[#E1211C]/15 px-2 py-0.5 text-[10px] font-bold text-[#FCA5A5]">
                    {CONGRESS_INFO.badgeLabel}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[15.5px] font-bold text-white">
                      {CONGRESS_INFO.title}
                    </div>
                    <div className="mt-0.5 line-clamp-1 text-[12px] text-slate-300">
                      شهدای دانشجومعلم، معرفی کنگره، یادواره و اجلاسیه
                    </div>
                  </div>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E1211C]/40 bg-[#E1211C]/15 text-[#F87171]">
                  <TulipEmblem className="h-5 w-5" />
                </span>
              </button>
            </div>

            {/* Active preview card */}
            <div className="relative lg:col-span-6">
              <Tilt3DCard maxTilt={5} borderBeam className="group relative h-full rounded-3xl">
                <div className="relative flex h-full min-h-[540px] flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0B0E18]/86 px-9 py-10 text-white shadow-[0_38px_90px_-30px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-2xl">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px]"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${
                        isCongressActive ? '#E1211C' : activeDeputy.accentColor
                      }, transparent)`,
                    }}
                  />

                  <AnimatePresence mode="wait">
                    {isCongressActive ? (
                      <motion.div
                        key="congress-preview"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="relative z-10 flex h-full flex-col items-center text-center"
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full opacity-35"
                          style={{
                            background: 'radial-gradient(circle, #E1211C 0%, transparent 70%)',
                            filter: 'blur(55px)',
                          }}
                        />

                        <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E1211C]/40 bg-[#E1211C]/15 text-[#F87171] shadow-[0_18px_40px_-14px_rgba(225,33,28,0.45)]">
                          <TulipEmblem className="h-8 w-8" />
                        </span>

                        <span className="mt-5 rounded-full border border-[#E1211C]/35 bg-[#E1211C]/15 px-3 py-0.5 text-xs font-bold text-[#FCA5A5]">
                          {CONGRESS_INFO.badgeLabel}
                        </span>

                        <h3 className="mt-2.5 text-[1.85rem] font-black text-white">
                          {CONGRESS_INFO.title}
                        </h3>
                        <p className="mt-1 text-xs font-semibold text-[#D5BC91]">
                          {CONGRESS_INFO.fullTitle}
                        </p>

                        <p className="mt-4 max-w-md text-[14.5px] leading-[1.9] text-slate-300">
                          {CONGRESS_INFO.mission}
                        </p>

                        <div className="mt-7 grid w-full max-w-md grid-cols-3 gap-2.5 text-xs">
                          {[
                            { tab: 'martyrs' as const, label: 'شهدای دانشجومعلم' },
                            { tab: 'about' as const, label: 'معرفی کنگره' },
                            { tab: 'memorials' as const, label: 'یادواره و اجلاسیه' },
                          ].map((sub) => (
                            <button
                              key={sub.tab}
                              type="button"
                              onClick={() => onNavigate({ name: 'congress', tab: sub.tab })}
                              className="rounded-xl border border-[#E1211C]/25 bg-[#E1211C]/[0.08] px-2.5 py-2.5 font-semibold text-slate-200 transition-colors hover:border-[#E1211C]/50 hover:text-white"
                            >
                              {sub.label}
                            </button>
                          ))}
                        </div>

                        <div className="mt-auto pt-8">
                          <button
                            type="button"
                            onClick={() => onNavigate({ name: 'congress', tab: 'martyrs' })}
                            className="kinetic-sheen-btn group inline-flex h-11 items-center gap-2 rounded-full border border-[#E1211C]/45 bg-[#E1211C]/20 px-7 text-[13.5px] font-bold text-white backdrop-blur-md transition-colors hover:bg-[#E1211C]"
                          >
                            <span>ورود به صفحه کنگره شهدا</span>
                            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key={activeDeputy.id}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                        className="relative z-10 flex h-full flex-col items-center text-center"
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full opacity-40"
                          style={{
                            background: `radial-gradient(circle, ${activeDeputy.accentColor} 0%, transparent 70%)`,
                            filter: 'blur(55px)',
                          }}
                        />

                        <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/25 bg-white/[0.08] text-white shadow-[0_18px_40px_-14px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.3)] backdrop-blur-xl">
                          <DeputyIcon iconKey={activeDeputy.iconKey} className="h-7 w-7" />
                        </span>

                        <span className="mt-5 text-[12px] font-semibold text-[#D5BC91] tabular-nums">
                          معاونت شماره {activeDeputy.index}
                        </span>

                        <h3 className="mt-1.5 text-[1.75rem] font-black text-white">
                          {activeDeputy.name}
                        </h3>

                        <p className="mt-3 max-w-md text-[14.5px] leading-[1.88] text-slate-300">
                          {activeDeputy.description}
                        </p>

                        <div className="mt-6 flex items-center gap-6 border-y border-white/12 py-4 text-[13px]">
                          <span>
                            <strong className="font-bold text-white tabular-nums">
                              {toPersianDigits(activeDeputy.activeCoursesCount)}
                            </strong>{' '}
                            <span className="text-slate-400">دوره فعال</span>
                          </span>
                          <span aria-hidden="true" className="text-white/20">|</span>
                          <span>
                            <strong className="font-bold text-white tabular-nums">
                              {toPersianDigits(activeDeputy.workingGroups.length)}
                            </strong>{' '}
                            <span className="text-slate-400">کارگروه تخصصی</span>
                          </span>
                          <span aria-hidden="true" className="text-white/20">|</span>
                          <span>
                            <strong className="font-bold text-white tabular-nums">
                              {toPersianDigits(activeDeputy.newsCount)}
                            </strong>{' '}
                            <span className="text-slate-400">خبر و گزارش</span>
                          </span>
                        </div>

                        {activeDeputy.slug === 'scientific' && (
                          <button
                            type="button"
                            onClick={() => onNavigate({ name: 'course', courseId: 'c-arma' })}
                            className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#34D399]/40 bg-[#236535]/30 px-4 py-1.5 text-xs font-bold text-[#6EE7B7] transition-colors hover:bg-[#236535]/55 hover:text-white"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>مشاهده دوره شاخص «آرما»</span>
                            <ArrowLeft className="h-3.5 w-3.5" />
                          </button>
                        )}

                        {activeDeputyLatestNews && (
                          <button
                            type="button"
                            onClick={() => onSelectArticle(activeDeputyLatestNews)}
                            className="mt-5 w-full max-w-md rounded-xl border border-white/12 bg-white/[0.05] px-4 py-3 text-right backdrop-blur-md transition-colors hover:border-white/30 hover:bg-white/[0.09]"
                          >
                            <div className="text-[11px] font-semibold text-[#57D9E4]">آخرین عنوان مرتبط</div>
                            <div className="mt-1 line-clamp-1 text-[13.5px] font-semibold text-white">
                              {activeDeputyLatestNews.title}
                            </div>
                          </button>
                        )}

                        <div className="mt-auto pt-7">
                          <button
                            type="button"
                            onClick={() => onNavigate({ name: 'deputy', slug: activeDeputy.slug })}
                            className="kinetic-sheen-btn group inline-flex h-11 items-center gap-2 rounded-full border border-white/30 bg-white/[0.10] px-7 text-[13.5px] font-bold text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#070911]"
                          >
                            <span>ورود به صفحه معاونت</span>
                            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Tilt3DCard>
            </div>
          </div>

          {/* Mobile & Tablet Clean Horizontal Pill Selector + Single Unified Compact Preview Card (ZERO reflow flicker!) */}
          <div className="space-y-4 lg:hidden">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {deputies.map((dep, idx) => {
                const selected = activeUnitIdx === idx;
                return (
                  <button
                    key={dep.id}
                    type="button"
                    onClick={() => setActiveUnitIdx(idx)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                      selected
                        ? 'border-white/35 bg-white/[0.14] text-white'
                        : 'border-white/12 bg-white/[0.04] text-slate-300'
                    }`}
                  >
                    <DeputyIcon iconKey={dep.iconKey} className="h-3.5 w-3.5" />
                    <span>{dep.shortName}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setActiveUnitIdx(deputies.length)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                  isCongressActive
                    ? 'border-[#E1211C]/55 bg-[#E1211C]/22 text-white'
                    : 'border-[#E1211C]/28 bg-[#E1211C]/[0.08] text-[#FCA5A5]'
                }`}
              >
                <TulipEmblem className="h-3.5 w-3.5" />
                <span>{CONGRESS_INFO.title}</span>
              </button>
            </div>

            <div
              className={`liquid-glass-dark rounded-2xl p-4 sm:p-5 ${
                isCongressActive ? 'border-[#E1211C]/35' : ''
              }`}
            >
              {isCongressActive ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E1211C]/40 bg-[#E1211C]/15 text-[#F87171]">
                      <TulipEmblem className="h-5 w-5" />
                    </span>
                    <div>
                      <span className="text-[10.5px] font-bold text-[#FCA5A5]">
                        {CONGRESS_INFO.badgeLabel}
                      </span>
                      <h3 className="text-lg font-black text-white">{CONGRESS_INFO.title}</h3>
                    </div>
                  </div>
                  <p className="text-xs leading-[1.85] text-slate-300 sm:text-sm">
                    {CONGRESS_INFO.mission}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'congress', tab: 'martyrs' })}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#E1211C]/45 bg-[#E1211C]/20 text-xs font-bold text-white"
                  >
                    <span>ورود به صفحه کنگره شهدا</span>
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/[0.08] text-white">
                      <DeputyIcon iconKey={activeDeputy.iconKey} className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10.5px] font-semibold text-[#D5BC91] tabular-nums">
                        معاونت شماره {activeDeputy.index}
                      </span>
                      <h3 className="truncate text-base font-black text-white sm:text-lg">
                        {activeDeputy.name}
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs leading-[1.85] text-slate-300 sm:text-sm">
                    {activeDeputy.mission}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'deputy', slug: activeDeputy.slug })}
                      className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 text-xs font-bold text-white"
                    >
                      <span>ورود به معاونت</span>
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    {activeDeputy.slug === 'scientific' && (
                      <button
                        type="button"
                        onClick={() => onNavigate({ name: 'course', courseId: 'c-arma' })}
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#34D399]/40 bg-[#236535]/35 px-4 text-xs font-bold text-[#6EE7B7]"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>دوره آرما</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* DEDICATED «فدایی» SPOTLIGHT SECTION (between Deputies/Congress and Active Registrations) */}
      <section className="relative overflow-hidden border-t border-[#E1211C]/18 py-10 sm:py-14 lg:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[340px] w-[70vw] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-18"
          style={{
            background:
              'radial-gradient(ellipse, rgba(225,33,28,0.45) 0%, rgba(213,188,145,0.22) 48%, transparent 72%)',
            filter: 'blur(90px)',
          }}
        />
        <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-[#D5BC91]/25 bg-[linear-gradient(135deg,rgba(15,12,20,0.92)_0%,rgba(28,14,18,0.88)_52%,rgba(11,14,24,0.94)_100%)] p-5 shadow-[0_32px_84px_-28px_rgba(0,0,0,0.82)] backdrop-blur-2xl sm:p-8 lg:p-12">
            {/* Razor-thin luminous top crimson/gold hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-[linear-gradient(90deg,transparent,rgba(225,33,28,0.75),rgba(213,188,145,0.7),transparent)]"
            />

            <div className="grid items-center gap-8 md:grid-cols-12 lg:gap-12">
              {/* Architectural Portrait Frame */}
              <div className="md:col-span-4">
                <div className="relative mx-auto max-w-[260px] rounded-2xl border border-[#D5BC91]/28 bg-[#070911]/80 p-2.5 sm:max-w-[290px]">
                  <ArchMediaFrame
                    label="محل تصویر شهید محمدمهدی فدایی / ۳:۴"
                    accent="#E1211C"
                    secondary="#D5BC91"
                    className="h-[250px] w-full sm:h-[300px]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-4 left-4 flex h-8 w-8 items-center justify-center rounded-full border border-[#E1211C]/40 bg-[#0B0E18]/85 text-[#F87171]"
                  >
                    <TulipEmblem className="h-4 w-4" />
                  </span>
                </div>
              </div>

              {/* Editorial Spotlight Content */}
              <div className="space-y-4 text-center md:col-span-8 md:text-right sm:space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#E1211C]/35 bg-[#E1211C]/12 px-3.5 py-1 text-xs font-bold text-[#FCA5A5]">
                  <TulipEmblem className="h-3.5 w-3.5" />
                  <span>بخش ویژه فدایی</span>
                </div>

                <h2 className="text-2xl font-black text-white sm:text-3xl lg:text-[2.4rem]">
                  {FADAEI_PROFILE.fullName}
                </h2>

                <p className="mx-auto max-w-2xl text-sm leading-[1.95] text-slate-300 md:mx-0 sm:text-[15.5px]">
                  {FADAEI_PROFILE.spotlightIntro}
                </p>

                <blockquote className="mx-auto max-w-xl border-r-0 border-[#E1211C]/65 text-xs font-medium leading-[1.95] text-[#FDE68A] md:mx-0 md:border-r-2 md:pr-4 sm:text-sm">
                  {FADAEI_PROFILE.spotlightQuote}
                </blockquote>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'fadaei' })}
                    className="kinetic-sheen-btn group inline-flex h-11 items-center gap-2 rounded-full border border-[#D5BC91]/35 bg-white/[0.08] px-6 text-xs font-bold text-white backdrop-blur-xl transition-all hover:border-[#E1211C]/60 hover:bg-[#E1211C]/22 sm:text-sm"
                  >
                    <span>ورود به صفحه یادمان شهید محمدمهدی فدایی</span>
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 4 — ACTIVE REGISTRATIONS & SURVEYS (Unified Dark Obsidian) */}
      <section className="relative overflow-hidden py-10 text-white sm:py-14 lg:py-20 border-t border-white/10">
        <AmbientBrandBackground />

        <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <span className="block text-[12px] font-bold text-[#57D9E4]">سامانه تعاملی بدون نیاز به حساب کاربری</span>
              <KineticHeading className="mt-2 text-[1.85rem] font-black sm:text-[2.25rem]" underlineWidth={165}>
                ثبت‌نام‌ها و پرسشنامه‌های فعال
              </KineticHeading>
              <p className="mt-2.5 text-[14.5px] leading-[1.85] text-slate-300">
                با انتخاب هر کارت وارد فضای آرام و متمرکز سامانه فرم‌ها می‌شوید و می‌توانید در چند مرحله ساده ثبت‌نام یا نظرسنجی را تکمیل کنید.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'forms' })}
              className="kinetic-sheen-btn group shrink-0 inline-flex h-11 items-center gap-2 rounded-full border border-white/25 bg-white/[0.08] px-6 text-[13.5px] font-bold text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#070911] whitespace-nowrap"
            >
              <span>ورود به همه فرم‌ها</span>
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            </button>
          </div>

          <div className="mt-8 grid gap-4 sm:mt-10 sm:gap-5 md:grid-cols-2 lg:grid-cols-4">
            {openForms.map((form, idx) => {
              const dep = deputies.find((d) => d.slug === form.deputySlug);
              const capacityPct =
                form.capacity && form.capacity > 0
                  ? Math.min(100, Math.round((form.registeredCount / form.capacity) * 100))
                  : null;

              return (
                <ScrollReveal key={form.id} delay={idx * 0.08} className="h-full">
                  <Tilt3DCard maxTilt={5} borderBeam className="group h-full rounded-2xl">
                    <div className="liquid-glass-dark flex h-full flex-col rounded-2xl p-4 sm:p-5 transition-all duration-300 group-hover:border-white/25 group-hover:bg-white/[0.07]">
                      <div className="flex items-center justify-between gap-2 text-[11.5px]">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#34D399]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#34D399] shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                          <span>در حال ثبت‌نام</span>
                        </span>
                        <span className="text-slate-400">
                          {form.kind === 'survey' ? 'پرسشنامه' : 'ثبت‌نام'}
                        </span>
                      </div>

                      <h3 className="mt-3.5 text-[16px] font-bold leading-[1.55] text-white">
                        {form.title}
                      </h3>

                      <p className="mt-2 line-clamp-2 text-[12.5px] leading-[1.8] text-slate-300">
                        {dep?.shortName} · {formatDeadlineCountdown(form.deadlineISO)}
                      </p>

                      {capacityPct !== null && (
                        <div className="mt-5 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] text-slate-300 tabular-nums">
                            <span>ظرفیت تکمیل‌شده</span>
                            <span>{toPersianDigits(capacityPct)}٪</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/12">
                            <motion.div
                              initial={{ scaleX: 0 }}
                              whileInView={{ scaleX: capacityPct / 100 }}
                              viewport={{ once: true, amount: 'some' }}
                              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                              style={{ transformOrigin: 'right center' }}
                              className="h-full w-full rounded-full bg-[linear-gradient(270deg,#7C82F8,#34D399,#20B2BF)]"
                            />
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => onNavigate({ name: 'forms', formId: form.id })}
                        className="mt-auto pt-6 inline-flex items-center justify-between text-[13px] font-bold text-white transition-colors group-hover:text-[#57D9E4]"
                      >
                        <span>{form.kind === 'survey' ? 'شروع پرسشنامه' : 'ورود به ثبت‌نام'}</span>
                        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1.5" />
                      </button>
                    </div>
                  </Tilt3DCard>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
