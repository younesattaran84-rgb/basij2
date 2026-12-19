import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ChevronDown, Menu, Search, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Deputy, ViewRoute } from '../../types/app';
import { toPersianDigits } from '../../utils/persian';
import { TulipEmblem } from '../ornaments/DeputyEmblems';
import { BrandLogo, DeputyIcon, SocialIconLinks } from './SocialIcons';

interface HorizontalNavbarProps {
  route: ViewRoute;
  deputies: Deputy[];
  openFormsCount: number;
  onNavigate: (next: ViewRoute) => void;
  onOpenSearch: () => void;
  onReplayCurtain?: () => void;
  hidden?: boolean;
}

/**
 * Always-dark unified translucent frosted-glass Navbar (bg-[#0B0E18]/45, border-white/15).
 * Eliminates all light/dark scroll toggling and header color jumps.
 */
export function HorizontalNavbar({
  route,
  deputies,
  openFormsCount,
  onNavigate,
  onOpenSearch,
  onReplayCurtain,
  hidden = false,
}: HorizontalNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28, mass: 0.4 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  const navGo = (next: ViewRoute) => {
    setMegaOpen(false);
    setMobileOpen(false);
    onNavigate(next);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 w-full bg-[#0B0E18]/55 backdrop-blur-2xl border-b border-white/15 shadow-[0_14px_38px_-18px_rgba(0,0,0,0.65)] transition-all duration-500 ${
        scrolled ? 'lg:py-2.5' : 'lg:py-3.5'
      } ${hidden ? 'opacity-0 -translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'}`}
    >
      {/* Thin animated 3-color scroll-progress beam along bottom edge */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: 'right center' }}
        className="pointer-events-none absolute right-0 bottom-0 h-[2px] w-full bg-[linear-gradient(270deg,#7C82F8_0%,#34D399_50%,#F87171_100%)]"
      />

      <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-2.5 px-3 sm:px-6 lg:h-auto lg:gap-4 lg:px-8 xl:pl-24">
        {/* Right: Official Basij Logo + two-line title */}
        <button
          type="button"
          onClick={() => navGo({ name: 'home' })}
          className="flex items-center gap-2 text-right shrink-0 whitespace-nowrap group sm:gap-3"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/[0.94] p-1 sm:h-9 sm:w-9 lg:h-10 lg:w-10">
            <BrandLogo className="h-full w-auto object-contain transition-transform duration-200 group-hover:scale-[1.04]" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-xs font-bold text-white sm:text-[14px] lg:text-[15px] lg:font-extrabold">
              بسیج دانشجویی
            </span>
            <span className="text-[10px] font-medium text-slate-300/80 sm:text-[11px]">
              دانشگاه فرهنگیان استان اصفهان
            </span>
          </span>
        </button>

        {/* Center: Primary navigation */}
        <nav aria-label="منوی اصلی" className="hidden lg:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => navGo({ name: 'home' })}
            className={`relative px-3.5 py-2 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              route.name === 'home' ? 'text-white font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            خانه
            {route.name === 'home' && (
              <motion.span
                layoutId="topNavUnderline"
                className="absolute bottom-0.5 right-3.5 left-3.5 h-[2px] rounded-full bg-[linear-gradient(270deg,#7C82F8,#34D399)]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => navGo({ name: 'news' })}
            className={`relative px-3.5 py-2 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              route.name === 'news' ? 'text-white font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            اخبار و اطلاعیه‌ها
            {route.name === 'news' && (
              <motion.span
                layoutId="topNavUnderline"
                className="absolute bottom-0.5 right-3.5 left-3.5 h-[2px] rounded-full bg-[linear-gradient(270deg,#7C82F8,#34D399)]"
              />
            )}
          </button>

          {/* Deputies Dark Frosted Glass Mega-Menu */}
          <div ref={megaRef} className="relative">
            <button
              type="button"
              aria-expanded={megaOpen}
              onClick={() => setMegaOpen((v) => !v)}
              className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                route.name === 'deputy' ||
                route.name === 'course' ||
                route.name === 'congress' ||
                route.name === 'fadaei'
                  ? 'text-white font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <span>معاونت‌ها</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${megaOpen ? 'rotate-180' : ''}`}
              />
              {(route.name === 'deputy' ||
                route.name === 'course' ||
                route.name === 'congress' ||
                route.name === 'fadaei') && (
                <motion.span
                  layoutId="topNavUnderline"
                  className="absolute bottom-0.5 right-3.5 left-3.5 h-[2px] rounded-full bg-[linear-gradient(270deg,#7C82F8,#34D399)]"
                />
              )}
            </button>

            <AnimatePresence>
              {megaOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 top-[calc(100%+12px)] w-[660px] rounded-2xl border border-white/15 bg-[#0B0E18]/92 p-4 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-white/10 px-2 pb-2.5">
                    <span className="text-xs font-bold text-white">معاونت‌ها و دبیرخانه ویژه</span>
                    <span className="text-[11px] text-slate-400">انتخاب برای ورود به صفحه اختصاصی</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {deputies.map((dep) => (
                      <button
                        key={dep.id}
                        type="button"
                        onClick={() => navGo({ name: 'deputy', slug: dep.slug })}
                        className="group flex items-start gap-3 rounded-xl border border-transparent p-3 text-right transition-colors hover:border-white/12 hover:bg-white/[0.06]"
                      >
                        <span
                          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white transition-transform group-hover:scale-105"
                          style={{ boxShadow: `inset 0 0 0 1px ${dep.accentColor}33` }}
                        >
                          <DeputyIcon iconKey={dep.iconKey} className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5 text-[13px] font-bold text-white">
                            <span className="text-[11px] font-medium text-[#D5BC91] tabular-nums">{dep.index}</span>
                            <span>{dep.shortName}</span>
                          </span>
                          <span className="mt-0.5 block line-clamp-1 text-[11.5px] text-slate-400">
                            {dep.mission}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Distinguished 7th entry: کنگره شهدا (STRICTLY دبیرخانه ویژه, NOT a معاونت) */}
                  <div className="mt-2.5 border-t border-white/10 pt-2.5">
                    <button
                      type="button"
                      onClick={() => navGo({ name: 'congress', tab: 'martyrs' })}
                      className="group flex w-full items-center justify-between gap-3 rounded-xl border border-[#E1211C]/25 bg-[#E1211C]/[0.08] p-3 text-right transition-colors hover:border-[#E1211C]/50 hover:bg-[#E1211C]/[0.14]"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E1211C]/40 bg-[#E1211C]/15 text-[#F87171]">
                          <TulipEmblem className="h-4.5 w-4.5" />
                        </span>
                        <span className="min-w-0">
                          <span className="flex items-center gap-2 text-[13px] font-bold text-white">
                            <span>کنگره شهدا</span>
                            <span className="rounded-full border border-[#E1211C]/35 bg-[#E1211C]/15 px-2 py-0.5 text-[10px] font-bold text-[#FCA5A5]">
                              دبیرخانه ویژه
                            </span>
                          </span>
                          <span className="mt-0.5 block text-[11.5px] text-slate-300">
                            شهدای دانشجومعلم، معرفی کنگره و یادواره‌ها و اجلاسیه‌های استانی
                          </span>
                        </span>
                      </span>
                      <span className="shrink-0 text-[11.5px] font-bold text-[#FCA5A5]">ورود ←</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => navGo({ name: 'forms' })}
            className={`kinetic-sheen-btn mr-1 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[13px] font-bold backdrop-blur-xl whitespace-nowrap shrink-0 transition-all ${
              route.name === 'forms'
                ? 'border-[#34D399]/70 bg-[#236535]/75 text-white shadow-[0_0_20px_rgba(52,211,153,0.28)]'
                : 'border-white/20 bg-white/[0.07] text-[#6EE7B7] hover:border-[#34D399]/60 hover:bg-[#236535]/70 hover:text-white'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-[#34D399] shadow-[0_0_8px_rgba(52,211,153,0.85)]" />
            <span>ثبت‌نام و پرسشنامه‌ها</span>
            <span className="text-[11px] tabular-nums opacity-90">({toPersianDigits(openFormsCount)})</span>
          </button>
        </nav>

        {/* Left: Social icons + Replay Opening + Search + Admin switcher */}
        <div className="flex items-center gap-2 shrink-0">
          <SocialIconLinks
            variant="dark"
            className="hidden xl:flex pl-2 border-l border-white/15"
          />

          {onReplayCurtain && (
            <button
              type="button"
              onClick={onReplayCurtain}
              aria-label="مشاهده دوباره صفحه ورود"
              title="صفحه ورود سینمایی"
              className="hidden md:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-slate-200 backdrop-blur-xl transition-colors hover:border-white/35 hover:bg-white/[0.12] hover:text-white"
            >
              <Sparkles className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="جستجوی سریع در سایت"
            title="جستجو (Ctrl+K)"
            className="inline-flex h-9 w-9 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.06] text-xs font-medium text-slate-200 backdrop-blur-xl transition-colors hover:border-white/35 hover:bg-white/[0.12] hover:text-white sm:w-auto sm:rounded-lg sm:px-2.5"
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline text-[12px]">جستجو</span>
          </button>

          <button
            type="button"
            onClick={() => navGo({ name: 'admin' })}
            className="kinetic-sheen-btn hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/[0.10] px-3 text-[12px] font-semibold text-white whitespace-nowrap shrink-0 backdrop-blur-md transition-all hover:bg-white hover:text-[#070911]"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>پنل مدیریت</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={mobileOpen}
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-full border border-white/18 bg-white/[0.07] text-white backdrop-blur-md"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dark Frosted Glass Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-white/12 bg-[#0B0E18]/92 lg:hidden backdrop-blur-2xl"
          >
            <div className="space-y-3 px-4 py-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => navGo({ name: 'home' })}
                  className="rounded-xl border border-white/12 bg-white/[0.06] px-3 py-2.5 text-sm font-semibold text-white text-right"
                >
                  خانه
                </button>
                <button
                  type="button"
                  onClick={() => navGo({ name: 'news' })}
                  className="rounded-xl border border-white/12 bg-white/[0.06] px-3 py-2.5 text-sm font-semibold text-white text-right"
                >
                  اخبار و اطلاعیه‌ها
                </button>
                <button
                  type="button"
                  onClick={() => navGo({ name: 'forms' })}
                  className="rounded-xl bg-[#236535] px-3 py-2.5 text-sm font-semibold text-white text-right"
                >
                  ثبت‌نام‌ها ({toPersianDigits(openFormsCount)})
                </button>
                <button
                  type="button"
                  onClick={() => navGo({ name: 'admin' })}
                  className="rounded-xl border border-white/20 bg-white/[0.12] px-3 py-2.5 text-sm font-semibold text-white text-right"
                >
                  پنل مدیریت
                </button>
              </div>

              <div className="border-t border-white/10 pt-3 space-y-2">
                <div className="text-[11px] font-semibold text-slate-400">معاونت‌ها و دبیرخانه ویژه</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {deputies.map((dep) => (
                    <button
                      key={dep.id}
                      type="button"
                      onClick={() => navGo({ name: 'deputy', slug: dep.slug })}
                      className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-2 text-xs font-medium text-slate-200 text-right"
                    >
                      <DeputyIcon iconKey={dep.iconKey} className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{dep.shortName}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => navGo({ name: 'congress', tab: 'martyrs' })}
                    className="flex items-center gap-2 rounded-lg border border-[#E1211C]/35 bg-[#E1211C]/[0.12] px-2.5 py-2 text-xs font-bold text-[#FECACA] text-right"
                  >
                    <TulipEmblem className="h-3.5 w-3.5 shrink-0 text-[#F87171]" />
                    <span className="truncate">کنگره شهدا</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navGo({ name: 'fadaei' })}
                    className="flex items-center gap-2 rounded-lg border border-[#D5BC91]/30 bg-[#D5BC91]/[0.08] px-2.5 py-2 text-xs font-bold text-[#FDE68A] text-right"
                  >
                    <TulipEmblem className="h-3.5 w-3.5 shrink-0 text-[#D5BC91]" />
                    <span className="truncate">یادمان فدایی</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3">
                <span className="text-[11px] text-slate-400">شبکه‌های رسمی:</span>
                <SocialIconLinks variant="dark" showLabels />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
