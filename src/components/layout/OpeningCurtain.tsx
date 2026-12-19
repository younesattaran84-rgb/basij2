import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { BRAND_ASSETS, SOCIAL_LINKS } from '../../data/mockData';
import { BrandLogo, InstagramGlyph } from './SocialIcons';

const VOLUMETRIC_MOTES: Array<{
  top: string;
  left: string;
  size: number;
  opacity: number;
  dur: string;
  delay: string;
}> = [
  { top: '8%', left: '12%', size: 2, opacity: 0.55, dur: '13s', delay: '0s' },
  { top: '14%', left: '22%', size: 2.5, opacity: 0.45, dur: '17s', delay: '-3s' },
  { top: '18%', left: '9%', size: 2, opacity: 0.4, dur: '19s', delay: '-6s' },
  { top: '23%', left: '31%', size: 2, opacity: 0.5, dur: '15s', delay: '-2s' },
  { top: '27%', left: '19%', size: 1.5, opacity: 0.48, dur: '21s', delay: '-8s' },
  { top: '31%', left: '42%', size: 2, opacity: 0.36, dur: '16s', delay: '-5s' },
  { top: '36%', left: '26%', size: 2.5, opacity: 0.45, dur: '20s', delay: '-11s' },
  { top: '41%', left: '38%', size: 2, opacity: 0.5, dur: '14s', delay: '-1s' },
  { top: '44%', left: '53%', size: 2, opacity: 0.4, dur: '18s', delay: '-7s' },
  { top: '49%', left: '32%', size: 1.5, opacity: 0.36, dur: '22s', delay: '-9s' },
  { top: '52%', left: '61%', size: 2, opacity: 0.38, dur: '16s', delay: '-4s' },
  { top: '56%', left: '47%', size: 2, opacity: 0.42, dur: '19s', delay: '-13s' },
  { top: '61%', left: '68%', size: 2, opacity: 0.32, dur: '15s', delay: '-3.5s' },
  { top: '66%', left: '55%', size: 1.5, opacity: 0.36, dur: '21s', delay: '-10s' },
  { top: '20%', left: '39%', size: 2, opacity: 0.42, dur: '17s', delay: '-12s' },
  { top: '33%', left: '14%', size: 2, opacity: 0.34, dur: '20s', delay: '-4.5s' },
];

interface OpeningCurtainProps {
  children: ReactNode;
  onOpeningStateChange?: (isOpening: boolean) => void;
}

/**
 * True continuous, 100% REVERSIBLE scroll-driven expansion stage (`h-[185vh]` sticky viewport):
 * - Layer 1 (z-10): Thin concentric rings + volumetric God Rays + motes + Basij logo, title, subtitle & CTA.
 * - Layer 2 (z-20): ONE single `overflow-hidden` bottom-right box animating pure numeric pixel inset values
 *   (`top/right/bottom/left/borderRadius`) from exact corner size (260x155 desktop, 175x105 tablet, 132x80 mobile)
 *   straight to full viewport (0, 0, 0, 0). Scrolling UP always shrinks it cleanly back to the corner!
 */
export function OpeningCurtain({ children, onOpeningStateChange }: OpeningCurtainProps) {
  const introStageRef = useRef<HTMLElement>(null);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  const [introInteractive, setIntroInteractive] = useState(true);
  const [heroInteractive, setHeroInteractive] = useState(false);
  const [mobileHandedOff, setMobileHandedOff] = useState(false);

  const mouseNormX = useMotionValue(0.5);
  const mouseNormY = useMotionValue(0.5);
  const smoothMX = useSpring(mouseNormX, { stiffness: 55, damping: 20, mass: 0.6 });
  const smoothMY = useSpring(mouseNormY, { stiffness: 55, damping: 20, mass: 0.6 });

  const rayShiftX = useTransform(smoothMX, [0, 1], [-28, 36]);
  const rayShiftY = useTransform(smoothMY, [0, 1], [-20, 26]);
  const rayTilt = useTransform(smoothMX, [0, 1], [-3.2, 3.2]);
  const sheenX = useTransform(smoothMX, [0, 1], ['20%', '80%']);
  const sheenY = useTransform(smoothMY, [0, 1], ['15%', '85%']);
  const causticBg = useTransform(
    [sheenX, sheenY],
    ([x, y]) =>
      `radial-gradient(560px circle at ${x} ${y}, rgba(255,255,255,0.11) 0%, rgba(124,130,248,0.06) 35%, rgba(52,211,153,0.035) 56%, transparent 74%)`,
  );
  const ringRefractionMask = useTransform(
    [sheenX, sheenY],
    ([x, y]) =>
      `radial-gradient(360px circle at ${x} ${y}, rgba(0,0,0,0.95) 0%, transparent 100%)`,
  );

  const rings = useMemo(() => Array.from({ length: 28 }, (_, i) => (i + 1) * 34), []);

  useEffect(() => {
    const sync = () => {
      setViewport({
        w: window.innerWidth,
        h: window.innerHeight,
      });
    };
    sync();
    window.addEventListener('resize', sync, { passive: true });
    return () => window.removeEventListener('resize', sync);
  }, []);

  const isDesktop = viewport.w >= 1024;

  // Exact corner box pixel bounds per breakpoint (ZERO unit-mismatch interpolation bugs!)
  const startRect = useMemo(() => {
    if (viewport.w < 640) {
      return { w: 132, h: 80, right: 16, bottom: 16, radius: 12 };
    }
    if (viewport.w < 1024) {
      return { w: 175, h: 105, right: 20, bottom: 20, radius: 14 };
    }
    return { w: 260, h: 155, right: 24, bottom: 24, radius: 16 };
  }, [viewport.w]);

  const startLeft = Math.max(0, viewport.w - startRect.right - startRect.w);
  const startTop = Math.max(0, viewport.h - startRect.bottom - startRect.h);

  const { scrollYProgress } = useScroll({
    target: introStageRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.45,
  });

  // Notify parent when chrome (Top Navbar + Glass Quick Rail) should appear/hide — 100% reversible
  useEffect(() => {
    const syncState = (v: number) => {
      setIntroInteractive(v <= 0.5);
      setHeroInteractive(v >= 0.45);
      setMobileHandedOff(v >= 0.96);
      onOpeningStateChange?.(v < 0.75);
    };
    syncState(smoothProgress.get());
    const unsub = smoothProgress.on('change', syncState);
    return () => unsub();
  }, [smoothProgress, onOpeningStateChange]);

  // Layer 1 — Opening Screen glides out cleanly as scroll progresses 0 -> 0.65 (and reverses cleanly!)
  const introOpacity = useTransform(smoothProgress, [0, 0.65], [1, 0]);
  const introScale = useTransform(smoothProgress, [0, 0.65], [1, 0.93]);
  const introY = useTransform(smoothProgress, [0, 0.65], [0, -28]);
  const ringsScale = useTransform(smoothProgress, [0, 0.9], [1, 1.12]);

  // Layer 2 — Single unified expanding bottom-right container (pure numeric px insets!)
  const boxTop = useTransform(smoothProgress, [0, 1], [startTop, 0]);
  const boxRight = useTransform(smoothProgress, [0, 1], [startRect.right, 0]);
  const boxBottom = useTransform(smoothProgress, [0, 1], [startRect.bottom, 0]);
  const boxLeft = useTransform(smoothProgress, [0, 1], [startLeft, 0]);
  const boxRadius = useTransform(smoothProgress, [0, 1], [startRect.radius, 0]);
  const boxBorderAlpha = useTransform(smoothProgress, [0, 0.75, 1], [0.28, 0.14, 0]);
  const boxBorderColor = useTransform(
    boxBorderAlpha,
    (a) => `rgba(255, 255, 255, ${a.toFixed(3)})`,
  );

  // Dual-layer crossfade strictly clipped inside Layer 2
  const miniPreviewOpacity = useTransform(smoothProgress, [0, 0.35], [1, 0]);
  const realHeroOpacity = useTransform(smoothProgress, [0.25, 0.95], [0, 1]);
  // On mobile/tablet (< 1024px), cleanly fade sticky overlay at end of stage to hand off to unclipped normal-flow Hero
  const mobileStageFade = useTransform(smoothProgress, [0.88, 1], [1, 0]);

  const scrollToExpandedHero = useCallback(() => {
    const stage = introStageRef.current;
    const endY = stage
      ? Math.max(0, stage.offsetTop + stage.offsetHeight - window.innerHeight)
      : Math.round(window.innerHeight * 0.85);
    window.scrollTo({ top: endY, behavior: 'smooth' });
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'mouse') return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      mouseNormX.set((e.clientX - rect.left) / rect.width);
      mouseNormY.set((e.clientY - rect.top) / rect.height);
    },
    [mouseNormX, mouseNormY],
  );

  const handlePointerLeave = useCallback(() => {
    mouseNormX.set(0.5);
    mouseNormY.set(0.5);
  }, [mouseNormX, mouseNormY]);

  return (
    <section
      ref={introStageRef}
      id="home-intro-stage"
      data-intro-stage="true"
      className={`relative z-20 h-[160vh] w-full bg-transparent lg:z-auto lg:h-[185vh] lg:bg-[#070911] ${
        !isDesktop && mobileHandedOff ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      <motion.div
        style={!isDesktop ? { opacity: mobileStageFade } : undefined}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#070911]"
      >
        {/* Layer 1 (z-10) — Opening Screen (thin concentric rings + God Rays + Basij Logo + Title + CTA) */}
        <motion.div
          style={{
            opacity: introOpacity,
            scale: introScale,
            y: introY,
            pointerEvents: introInteractive ? 'auto' : 'none',
          }}
          className="absolute inset-0 z-10 overflow-hidden bg-[#070911] will-change-transform"
        >
          {/* Ambient Rings + Volumetric God Rays + Motes (NO diamond pattern on Opening Screen) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden bg-[#070911]"
          >
            <motion.div
              style={{
                scale: ringsScale,
                maskImage:
                  'radial-gradient(ellipse 84% 84% at 50% 50%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.68) 48%, rgba(0,0,0,0.22) 82%, rgba(0,0,0,0.08) 100%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 84% 84% at 50% 50%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.68) 48%, rgba(0,0,0,0.22) 82%, rgba(0,0,0,0.08) 100%)',
              }}
              className="absolute inset-0 flex items-center justify-center will-change-transform"
            >
              <svg
                viewBox="-960 -960 1920 1920"
                fill="none"
                preserveAspectRatio="xMidYMid slice"
                className="h-full w-full"
              >
                {rings.map((r, i) => (
                  <circle
                    key={r}
                    cx="0"
                    cy="0"
                    r={r}
                    stroke={i % 4 === 0 ? 'rgba(255,255,255,0.095)' : 'rgba(255,255,255,0.055)'}
                    strokeWidth="0.7"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </svg>
            </motion.div>

            {isDesktop && (
              <motion.div
                style={{
                  scale: ringsScale,
                  maskImage: ringRefractionMask,
                  WebkitMaskImage: ringRefractionMask,
                }}
                className="absolute inset-0 flex items-center justify-center will-change-transform"
              >
                <svg
                  viewBox="-960 -960 1920 1920"
                  fill="none"
                  preserveAspectRatio="xMidYMid slice"
                  className="h-full w-full"
                >
                  <defs>
                    <linearGradient id="ringRefractGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="rgba(165,180,252,0.5)" />
                      <stop offset="50%" stopColor="rgba(255,255,255,0.45)" />
                      <stop offset="100%" stopColor="rgba(110,231,183,0.4)" />
                    </linearGradient>
                  </defs>
                  {rings.map((r) => (
                    <circle
                      key={`glow-${r}`}
                      cx="0"
                      cy="0"
                      r={r}
                      stroke="url(#ringRefractGrad)"
                      strokeWidth="0.8"
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                </svg>
              </motion.div>
            )}

            <div
              className="absolute -top-[10%] -left-[10%] h-[85vh] w-[85vw]"
              style={{
                mixBlendMode: 'screen',
                background:
                  'radial-gradient(ellipse 68% 62% at 10% 10%, rgba(255,255,255,0.18) 0%, rgba(140,150,255,0.09) 34%, rgba(180,230,200,0.045) 56%, transparent 74%)',
              }}
            />

            {isDesktop && (
              <motion.div
                style={{
                  background: causticBg,
                  mixBlendMode: 'screen',
                }}
                className="pointer-events-none absolute inset-0"
              />
            )}

            <motion.div
              style={{
                x: isDesktop ? rayShiftX : 0,
                y: isDesktop ? rayShiftY : 0,
                rotate: isDesktop ? rayTilt : 0,
                transformOrigin: 'top left',
              }}
              className="pointer-events-none absolute inset-0 overflow-visible will-change-transform"
            >
              <div
                className="god-ray-b absolute -left-[12%] -top-[6%] h-[230px] w-[145vmax]"
                style={{
                  mixBlendMode: 'screen',
                  filter: 'blur(54px)',
                  background:
                    'linear-gradient(90deg, rgba(255,255,255,0.17) 0%, rgba(140,150,255,0.09) 34%, rgba(180,230,200,0.045) 54%, transparent 76%)',
                  maskImage:
                    'linear-gradient(180deg, transparent 0%, #000 34%, #000 66%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(180deg, transparent 0%, #000 34%, #000 66%, transparent 100%)',
                }}
              />
              <div
                className="god-ray-a absolute -left-[10%] -top-[10%] h-[180px] w-[140vmax]"
                style={{
                  mixBlendMode: 'screen',
                  filter: 'blur(48px)',
                  background:
                    'linear-gradient(90deg, rgba(255,255,255,0.15) 0%, rgba(140,150,255,0.075) 40%, transparent 74%)',
                  maskImage:
                    'linear-gradient(180deg, transparent 0%, #000 32%, #000 68%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(180deg, transparent 0%, #000 32%, #000 68%, transparent 100%)',
                }}
              />
              <div
                className="god-ray-c absolute -left-[12%] top-[2%] h-[205px] w-[140vmax]"
                style={{
                  mixBlendMode: 'screen',
                  filter: 'blur(62px)',
                  background:
                    'linear-gradient(90deg, rgba(255,255,255,0.13) 0%, rgba(180,230,200,0.065) 36%, rgba(140,150,255,0.035) 56%, transparent 75%)',
                  maskImage:
                    'linear-gradient(180deg, transparent 0%, #000 35%, #000 65%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(180deg, transparent 0%, #000 35%, #000 65%, transparent 100%)',
                }}
              />
              <div
                className="god-ray-d absolute -left-[8%] -top-[12%] h-[140px] w-[135vmax]"
                style={{
                  mixBlendMode: 'screen',
                  filter: 'blur(46px)',
                  background:
                    'linear-gradient(90deg, rgba(255,255,255,0.12) 0%, rgba(140,150,255,0.055) 38%, transparent 72%)',
                  maskImage:
                    'linear-gradient(180deg, transparent 0%, #000 30%, #000 70%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(180deg, transparent 0%, #000 30%, #000 70%, transparent 100%)',
                }}
              />
            </motion.div>

            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {VOLUMETRIC_MOTES.map((mote, i) => (
                <span
                  key={i}
                  className="mote-float absolute rounded-full bg-white"
                  style={
                    {
                      top: mote.top,
                      left: mote.left,
                      width: `${mote.size}px`,
                      height: `${mote.size}px`,
                      opacity: mote.opacity,
                      boxShadow: '0 0 8px rgba(255,255,255,0.7)',
                      '--mote-dur': mote.dur,
                      '--mote-delay': mote.delay,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          </div>

          {/* Crisp Foreground Opening Identity (pb-24 keeps zero overlap with corner preview on mobile/tablet) */}
          <div className="relative z-10 flex h-full flex-col items-center justify-center px-5 pb-24 text-center md:px-6 md:py-8 lg:pb-0">
            <div className="emblem-float-3d relative mb-5 flex h-20 w-20 items-center justify-center sm:h-28 sm:w-28 md:mb-7 md:h-40 md:w-40">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-5 rounded-full md:-inset-7"
                style={{
                  background:
                    'radial-gradient(circle, rgba(59,59,133,0.34) 0%, rgba(35,101,53,0.22) 45%, rgba(225,33,28,0.12) 66%, transparent 78%)',
                  filter: 'blur(20px)',
                }}
              />
              <div className="relative flex h-full w-full items-center justify-center rounded-full border border-white/25 bg-white/[0.08] p-2.5 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.72),inset_0_1px_1px_rgba(255,255,255,0.35)] backdrop-blur-2xl sm:p-3.5 md:p-4">
                <div className="flex h-full w-full items-center justify-center rounded-full bg-white/[0.94] p-2 shadow-[0_8px_24px_rgba(0,0,0,0.28)] sm:p-3 md:p-3.5">
                  <BrandLogo
                    alt="لوگوی رسمی بسیج دانشجویی دانشگاه فرهنگیان استان اصفهان"
                    className="h-full w-auto object-contain"
                  />
                </div>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="mb-4 h-[1px] w-16 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.72),transparent)] md:mb-5 md:w-20"
            />

            <h1 className="max-w-3xl text-xl font-black leading-snug text-white sm:text-2xl md:text-[2.15rem] md:leading-[1.45] lg:text-[2.55rem]">
              بسیج دانشجویی دانشگاه فرهنگیان استان اصفهان
            </h1>

            <p className="mt-2.5 text-xs font-medium text-slate-300/90 sm:text-sm md:mt-3 md:text-[15.5px]">
              جریان اندیشه، تربیت تشکیلاتی و خدمت جهادی
            </p>

            <button
              type="button"
              onClick={scrollToExpandedHero}
              className="kinetic-sheen-btn group mt-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.09] px-5 py-2.5 text-xs font-bold text-white shadow-[0_14px_38px_-14px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.25)] backdrop-blur-xl transition-all duration-300 hover:border-white/50 hover:bg-white/[0.16] whitespace-nowrap sm:text-[13px] md:mt-8 md:h-11 md:gap-2.5 md:px-7 md:py-0 md:text-[13.5px]"
            >
              <span>ورود به پایگاه</span>
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1 md:h-4 md:w-4" />
            </button>

            {/* Minimal logo-only official social links — fade out cleanly with Opening Screen */}
            <div className="relative z-20 mt-4 flex items-center justify-center gap-3 sm:mt-5">
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={
                    link.id === 'eitaa'
                      ? 'کانال ایتا'
                      : link.id === 'bale'
                        ? 'کانال بله'
                        : 'صفحه اینستاگرام'
                  }
                  title={link.label}
                  className="group flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/[0.07] text-white/80 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white/45 hover:bg-white/15 hover:text-white sm:h-10 sm:w-10"
                >
                  {link.id === 'eitaa' && (
                    <img
                      src={BRAND_ASSETS.eitaaLogo}
                      alt=""
                      aria-hidden="true"
                      className="h-4 w-4 sm:h-5 sm:w-5 object-contain transition-transform duration-200 group-hover:scale-105"
                    />
                  )}
                  {link.id === 'bale' && (
                    <img
                      src={BRAND_ASSETS.baleLogo}
                      alt=""
                      aria-hidden="true"
                      className="h-4 w-4 sm:h-5 sm:w-5 object-contain transition-transform duration-200 group-hover:scale-105"
                    />
                  )}
                  {link.id === 'instagram' && (
                    <InstagramGlyph className="h-4 w-4 sm:h-[18px] sm:w-[18px] transition-colors duration-200 group-hover:text-white" />
                  )}
                </a>
              ))}
            </div>

            <button
              type="button"
              onClick={scrollToExpandedHero}
              className="hidden md:inline-flex items-center gap-2 absolute bottom-8 left-8 text-[12px] font-medium text-slate-300/80 transition-colors hover:text-white"
            >
              <span>اسکرول کنید</span>
              <motion.span
                animate={{ y: [0, 5, 0] }}
                transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
                className="inline-flex"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </motion.span>
            </button>
          </div>
        </motion.div>

        {/* Layer 2 (z-20) — SINGLE Strictly-Clipped Expanding Bottom-Right Container (100% Reversible!) */}
        <motion.div
          style={{
            top: boxTop,
            right: boxRight,
            bottom: boxBottom,
            left: boxLeft,
            borderRadius: boxRadius,
            borderColor: boxBorderColor,
          }}
          className="absolute z-20 overflow-hidden border bg-[#070911] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.85)] will-change-[top,right,bottom,left,border-radius]"
        >
          {/* Real Live Home Hero Content (fixed at viewport width so text never squishes during expansion) */}
          <motion.div
            style={{
              opacity: realHeroOpacity,
              pointerEvents: heroInteractive ? 'auto' : 'none',
            }}
            className="absolute inset-0 overflow-hidden"
          >
            <div
              style={{ width: viewport.w, minHeight: viewport.h }}
              className="absolute top-0 right-0 flex flex-col justify-start lg:justify-center"
            >
              {children}
            </div>
          </motion.div>

          {/* Self-Contained Miniature Corner Preview + Click Hitbox (smoothly fades out 0 -> 0.35) */}
          <motion.button
            type="button"
            onClick={scrollToExpandedHero}
            aria-label="مشاهده صفحه اصلی"
            style={{
              opacity: miniPreviewOpacity,
              pointerEvents: introInteractive ? 'auto' : 'none',
            }}
            className="group absolute inset-0 z-10 h-full w-full cursor-pointer overflow-hidden bg-[#0B0E18]/95 text-right"
          >
            <div aria-hidden="true" className="obsidian-square-pattern pointer-events-none absolute inset-0" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 -right-6 h-20 w-20 rounded-full opacity-45"
              style={{
                background: 'radial-gradient(circle, #3B3B85 0%, transparent 72%)',
                filter: 'blur(14px)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-6 -left-6 h-20 w-20 rounded-full opacity-40"
              style={{
                background: 'radial-gradient(circle, #236535 0%, transparent 72%)',
                filter: 'blur(14px)',
              }}
            />

            <div className="relative z-10 flex h-full w-full flex-col justify-between p-1.5 sm:p-2 lg:p-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-1">
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
                  <span className="h-1 w-7 rounded-full bg-white/45 sm:w-10" />
                </div>
                <span className="h-1 w-4 rounded-full bg-white/20" />
              </div>

              <div className="my-auto grid grid-cols-12 items-center gap-1.5 py-0.5 lg:gap-2">
                <div className="col-span-7 space-y-1 text-right">
                  <span className="block h-1 w-9 rounded-full bg-[#34D399]/75 lg:h-1.5 lg:w-14" />
                  <span className="block h-1.5 w-full rounded-full bg-white/85 lg:h-2" />
                  <span className="block h-1.5 w-4/5 rounded-full bg-[linear-gradient(270deg,#7C82F8,#34D399,#F87171)] lg:h-2" />
                  <div className="flex items-center gap-1 pt-0.5">
                    <span className="h-2 w-8 rounded bg-[linear-gradient(135deg,#3B3B85,#236535)] lg:h-3 lg:w-12" />
                    <span className="h-2 w-5 rounded border border-white/20 bg-white/10 lg:h-3 lg:w-9" />
                  </div>
                </div>
                <div className="col-span-5">
                  <div className="aspect-[4/3] w-full rounded border border-white/15 bg-white/[0.06] p-0.5">
                    <div className="h-full w-full rounded-sm bg-[linear-gradient(135deg,rgba(59,59,133,0.45),rgba(35,101,53,0.35),rgba(225,33,28,0.25))]" />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-1 rounded-md border border-white/15 bg-[#070911]/88 px-1.5 py-0.5 text-[9px] font-bold text-white/95 transition-colors group-hover:bg-[#070911] sm:text-[10px] lg:py-1">
                <span>صفحه اصلی</span>
                <ArrowDown className="h-2.5 w-2.5 shrink-0" />
              </div>
            </div>
          </motion.button>
        </motion.div>
      </motion.div>
    </section>
  );
}
