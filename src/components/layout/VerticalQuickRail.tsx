import { motion, useScroll } from 'framer-motion';
import {
  ArrowUp,
  ClipboardCheck,
  Home,
  Layers,
  Newspaper,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ViewRoute } from '../../types/app';
import { toPersianDigits } from '../../utils/persian';

export type QuickNavTarget = 'home' | 'news' | 'deputies' | 'forms' | 'search' | 'admin';

interface VerticalQuickRailProps {
  route: ViewRoute;
  openFormsCount: number;
  searchOpen?: boolean;
  onQuickNavigate: (target: QuickNavTarget) => void;
  hidden?: boolean;
}

/**
 * Persistent Translucent Frosted-Glass Quick-Access Bar:
 * - Desktop (>= 1024px / lg): Left Vertical Glass Rail with scroll-progress ring
 * - Mobile & Tablet (< 1024px): Bottom Floating Glass Dock
 * Synchronizes active glass highlight with BOTH current route AND visible Home section.
 */
export function VerticalQuickRail({
  route,
  openFormsCount,
  searchOpen = false,
  onQuickNavigate,
  hidden = false,
}: VerticalQuickRailProps) {
  const { scrollYProgress } = useScroll();
  const [percent, setPercent] = useState(0);
  const [homeSection, setHomeSection] = useState<'home' | 'deputies'>('home');
  const [clickedHighlight, setClickedHighlight] = useState<QuickNavTarget | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => setPercent(v));
    return () => unsub();
  }, [scrollYProgress]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  // Track active Home section (#home-hero vs #deputies-showcase) when viewing Home
  useEffect(() => {
    if (route.name !== 'home' || hidden) {
      setHomeSection('home');
      return;
    }

    const deputiesEl = document.getElementById('deputies-showcase');
    if (!deputiesEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setHomeSection('deputies');
        } else if (window.scrollY < (deputiesEl.offsetTop ?? 900) - 240) {
          setHomeSection('home');
        }
      },
      {
        rootMargin: '-28% 0px -38% 0px',
        threshold: [0, 0.15, 0.35],
      },
    );

    observer.observe(deputiesEl);

    const onScroll = () => {
      if (window.scrollY < 260) {
        setHomeSection('home');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [route.name, hidden]);

  const activeId: QuickNavTarget = useMemo(() => {
    if (searchOpen) return 'search';
    if (clickedHighlight && clickedHighlight !== 'search') return clickedHighlight;
    if (route.name === 'news') return 'news';
    if (
      route.name === 'deputy' ||
      route.name === 'course' ||
      route.name === 'congress' ||
      route.name === 'fadaei'
    ) {
      return 'deputies';
    }
    if (route.name === 'forms') return 'forms';
    if (route.name === 'admin') return 'admin';
    return homeSection;
  }, [route.name, homeSection, searchOpen, clickedHighlight]);

  const handlePress = (target: QuickNavTarget) => {
    if (target !== 'search') {
      setClickedHighlight(target);
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      highlightTimerRef.current = window.setTimeout(() => {
        setClickedHighlight(null);
      }, 650);
    }
    onQuickNavigate(target);
  };

  const circumference = 2 * Math.PI * 16;
  const strokeDashoffset = circumference * (1 - percent);

  const items: Array<{
    id: QuickNavTarget;
    label: string;
    shortLabel: string;
    icon: typeof Home;
    badge?: number;
  }> = [
    { id: 'home', label: 'خانه', shortLabel: 'خانه', icon: Home },
    { id: 'news', label: 'اخبار و اطلاعیه‌ها', shortLabel: 'اخبار', icon: Newspaper },
    { id: 'deputies', label: 'معاونت‌ها و کنگره', shortLabel: 'معاونت‌ها', icon: Layers },
    {
      id: 'forms',
      label: 'ثبت‌نام و پرسشنامه‌ها',
      shortLabel: 'ثبت‌نام',
      icon: ClipboardCheck,
      badge: openFormsCount,
    },
    { id: 'search', label: 'جستجو', shortLabel: 'جستجو', icon: Search },
    { id: 'admin', label: 'پنل مدیریت', shortLabel: 'مدیریت', icon: ShieldCheck },
  ];

  return (
    <>
      {/* Desktop (>= 1024px) Unified Dark Translucent Liquid Glass Left Vertical Rail */}
      <aside
        aria-label="نوار دسترسی سریع"
        className={`fixed left-4 top-1/2 z-50 hidden -translate-y-1/2 flex-col items-center gap-1.5 rounded-full border border-white/20 bg-[#0B0E18]/35 p-2 shadow-[0_12px_36px_rgba(0,0,0,0.48),inset_0_1px_1px_rgba(255,255,255,0.18)] backdrop-blur-2xl transition-all duration-500 lg:flex ${
          hidden ? 'opacity-0 -translate-x-4 pointer-events-none' : 'opacity-100 translate-x-0'
        }`}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handlePress(item.id)}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              className={`group relative flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-200 ${
                active
                  ? 'border-transparent text-white'
                  : 'border-transparent text-slate-300 hover:border-white/25 hover:bg-white/12 hover:text-white hover:backdrop-blur-xl'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="rail-active-glass-ring"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="pointer-events-none absolute inset-0 rounded-full border border-white/55 bg-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.75)] backdrop-blur-xl"
                />
              )}
              <Icon className="relative z-10 h-[18px] w-[18px]" />
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="absolute -top-0.5 -right-0.5 z-20 flex h-4 min-w-4 items-center justify-center rounded-full border border-white/35 bg-[#0B0E18]/85 px-1 text-[9.5px] font-bold text-[#6EE7B7] tabular-nums backdrop-blur-md">
                  {toPersianDigits(item.badge)}
                </span>
              )}
              <span className="pointer-events-none absolute left-[calc(100%+12px)] z-30 whitespace-nowrap rounded-lg border border-white/15 bg-[#0B0E18]/92 px-3 py-1.5 text-[11.5px] font-medium text-white opacity-0 shadow-xl backdrop-blur-xl transition-all duration-200 -translate-x-1 group-hover:translate-x-0 group-hover:opacity-100">
                {item.label}
              </span>
            </button>
          );
        })}

        <div className="my-1 h-px w-5 bg-white/15" aria-hidden="true" />

        {/* Back to top with 3-color progress ring */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="بازگشت به بالا"
          className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-transparent text-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/12 hover:text-white hover:backdrop-blur-xl"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 38 38"
            className="absolute inset-0 h-full w-full -rotate-90"
          >
            <circle
              cx="19"
              cy="19"
              r="16"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.8"
              fill="none"
            />
            <motion.circle
              cx="19"
              cy="19"
              r="16"
              stroke="url(#railScrollGrad)"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
            <defs>
              <linearGradient id="railScrollGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7C82F8" />
                <stop offset="50%" stopColor="#34D399" />
                <stop offset="100%" stopColor="#F87171" />
              </linearGradient>
            </defs>
          </svg>
          <ArrowUp className="relative z-10 h-4 w-4" />
          <span className="pointer-events-none absolute left-[calc(100%+12px)] whitespace-nowrap rounded-lg border border-white/15 bg-[#0B0E18]/92 px-3 py-1.5 text-[11.5px] font-medium text-white opacity-0 shadow-xl backdrop-blur-xl transition-all duration-200 -translate-x-1 group-hover:translate-x-0 group-hover:opacity-100">
            بازگشت به بالا
          </span>
        </button>
      </aside>

      {/* Tablet & Mobile (< 1024px) Unified Dark Translucent Liquid Glass Floating Bottom Dock */}
      <nav
        aria-label="دسترسی سریع موبایل"
        className={`fixed bottom-3 inset-x-3 z-50 flex h-14 items-center justify-around gap-0.5 rounded-2xl border border-white/20 bg-[#0B0E18]/55 px-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.58),inset_0_1px_1px_rgba(255,255,255,0.18)] backdrop-blur-2xl transition-all duration-500 lg:hidden ${
          hidden ? 'opacity-0 translate-y-6 pointer-events-none' : 'opacity-100 translate-y-0'
        }`}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeId === item.id;
          return (
            <button
              key={`m-${item.id}`}
              type="button"
              onClick={() => handlePress(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl border border-transparent px-1 text-[10px] font-semibold transition-colors ${
                active ? 'text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-dock-active-glass"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="pointer-events-none absolute inset-0 rounded-xl border border-white/55 bg-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.75)] backdrop-blur-xl"
                />
              )}
              <span className="relative z-10 flex items-center justify-center">
                <Icon className="h-4 w-4" />
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full border border-white/35 bg-[#0B0E18]/90 px-1 text-[8.5px] font-bold text-[#6EE7B7] tabular-nums">
                    {toPersianDigits(item.badge)}
                  </span>
                )}
              </span>
              <span className="relative z-10 truncate leading-none">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
