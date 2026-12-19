import { ArrowUp } from 'lucide-react';
import { useCallback, useRef } from 'react';
import type { Deputy, ViewRoute } from '../../types/app';
import { AmbientBrandBackground } from '../effects/AmbientBrandBackground';
import { BrandLogo, SocialIconLinks } from './SocialIcons';

interface FooterProps {
  deputies: Deputy[];
  onNavigate: (next: ViewRoute) => void;
}

/**
 * Generates an authentic full-width double-tier hollow architectural SVG path
 * of Isfahan's iconic Si-o-se-pol (سی‌وسه‌پل) bridge using rhythmic pointed Persian arches.
 */
function buildSiOSePolPaths() {
  const bays = 16;
  const startX = 0;
  const bayW = 90; // 16 * 90 = 1440 exact full width
  const parts: string[] = [];

  // Ground / river horizon lines
  parts.push('M 0 228 H 1440');
  parts.push('M 0 236 H 1440');

  // Lower deck cornice & stringcourse dividing lower/upper tiers
  parts.push('M 0 112 H 1440');
  parts.push('M 0 104 H 1440');

  // Upper parapet hairline
  parts.push('M 0 26 H 1440');
  parts.push('M 0 34 H 1440');

  // Faint lower water reflection lines
  for (let i = 0; i < bays; i++) {
    const cx = startX + i * bayW + bayW / 2;
    parts.push(`M ${cx - 20} 233 H ${cx + 20}`);
  }

  for (let i = 0; i < bays; i++) {
    const x0 = startX + i * bayW;
    const x1 = x0 + bayW;
    const cx = x0 + bayW / 2;

    // Lower Tier — Tall pointed Persian arch with pier framing
    const lx0 = x0 + 13;
    const lx1 = x1 - 13;
    parts.push(
      `M ${lx0} 228 V 172 C ${lx0} 144, ${cx - 14} 128, ${cx} 118 C ${cx + 14} 128, ${lx1} 144, ${lx1} 172 V 228`,
    );
    // Subtle inner arch recessed shadow line
    const ilx0 = x0 + 19;
    const ilx1 = x1 - 19;
    parts.push(
      `M ${ilx0} 228 V 174 C ${ilx0} 150, ${cx - 10} 136, ${cx} 128 C ${cx + 10} 136, ${ilx1} 150, ${ilx1} 174 V 228`,
    );
    // Pier vertical dividing pilaster & triangular cutwater accent
    parts.push(`M ${x0 + 3} 112 V 228`);
    parts.push(`M ${x0 + 4} 200 L ${x0} 214 L ${x0 + 4} 228`);

    // Upper Tier — Twin delicate rhythmic Persian gallery arches per lower bay
    const subW = bayW / 2;
    for (let s = 0; s < 2; s++) {
      const sx0 = x0 + s * subW;
      const sx1 = sx0 + subW;
      const scx = sx0 + subW / 2;
      const ux0 = sx0 + 9;
      const ux1 = sx1 - 9;
      parts.push(
        `M ${ux0} 104 V 66 C ${ux0} 54, ${scx - 6} 46, ${scx} 41 C ${scx + 6} 46, ${ux1} 54, ${ux1} 66 V 104`,
      );
      parts.push(`M ${sx0} 34 V 104`);
    }
  }

  return parts.join(' ');
}

const SI_O_SE_POL_D = buildSiOSePolPaths();

/**
 * Unified Dark Obsidian Footer with Interactive Mouse-Reactive Hollow Si-o-se-pol SVG.
 * Base delicate outline sits at rgba(255,255,255,0.14); moving the pointer illuminates
 * the exact synchronized SVG gradient layer with a smooth 280px radial light mask.
 */
export function Footer({ deputies, onNavigate }: FooterProps) {
  const bridgeRef = useRef<HTMLDivElement>(null);

  const handleBridgeMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = bridgeRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, []);

  const handleBridgeMouseLeave = useCallback(() => {
    const el = bridgeRef.current;
    if (!el) return;
    el.style.setProperty('--mx', '-420px');
    el.style.setProperty('--my', '-420px');
  }, []);

  return (
    <footer className="relative z-10 overflow-hidden bg-[#070911]/92 text-[#F8FAFC] border-t border-white/10 pb-24 xl:pb-0">
      <AmbientBrandBackground />

      {/* Centered Horizontal Hairline Divider cradling the official Basij logo */}
      <div className="relative z-10 mx-auto max-w-[1380px] px-4 pt-16 sm:px-6 lg:px-8 xl:pl-24">
        <div className="flex items-center gap-6">
          <div className="h-[1px] flex-1 bg-[linear-gradient(90deg,rgba(255,255,255,0.2),transparent)]" />
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/[0.08] p-2.5 shadow-[0_14px_40px_-10px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.3)] backdrop-blur-xl">
            <div className="flex h-full w-full items-center justify-center rounded-full bg-white/[0.94] p-2">
              <BrandLogo
                alt="لوگوی بسیج دانشجویی دانشگاه فرهنگیان استان اصفهان"
                className="h-full w-auto object-contain"
              />
            </div>
          </div>
          <div className="h-[1px] flex-1 bg-[linear-gradient(270deg,rgba(255,255,255,0.2),transparent)]" />
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-[1380px] px-4 pt-14 pb-6 sm:px-6 lg:px-8 xl:pl-24">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="leading-snug">
              <div className="text-lg font-extrabold text-white">بسیج دانشجویی</div>
              <div className="text-xs text-slate-400">دانشگاه فرهنگیان استان اصفهان</div>
            </div>

            <p className="max-w-sm text-[13.5px] leading-[1.9] text-slate-300">
              پایگاه اطلاع‌رسانی، روایت فعالیت‌های فرهنگی و جهادی و سامانه یکپارچه ثبت‌نام دوره‌ها و پرسشنامه‌های دانشجومعلمان تراز انقلاب در سراسر استان اصفهان.
            </p>

            <div className="pt-1">
              <div className="mb-2.5 text-[11.5px] font-medium text-[#D5BC91]">درگاه‌های رسمی ارتباطی</div>
              <SocialIconLinks variant="dark" showLabels className="flex-wrap" />
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-white">دسترسی سریع</h3>
            <ul className="space-y-2.5 text-[13px] text-slate-300">
              <li>
                <button type="button" onClick={() => onNavigate({ name: 'home' })} className="transition-colors hover:text-white">
                  صفحه اصلی
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate({ name: 'news' })} className="transition-colors hover:text-white">
                  آرشیو اخبار و اطلاعیه‌ها
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate({ name: 'news', category: 'بیانیه‌ها' })} className="transition-colors hover:text-white">
                  بیانیه‌ها و مواضع
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate({ name: 'admin' })} className="transition-colors hover:text-[#57D9E4]">
                  قالب پنل مدیریت
                </button>
              </li>
            </ul>
          </div>

          {/* Deputies Links */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-sm font-bold text-white">معاونت‌های شش‌گانه</h3>
            <ul className="space-y-2.5 text-[13px] text-slate-300">
              {deputies.map((dep) => (
                <li key={dep.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'deputy', slug: dep.slug })}
                    className="inline-flex items-center gap-2 transition-colors hover:text-white"
                  >
                    <span className="text-[11px] text-[#D5BC91] tabular-nums">{dep.index}</span>
                    <span>{dep.name}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="space-y-2 border-t border-white/10 pt-3 text-[13px]">
              <button
                type="button"
                onClick={() => onNavigate({ name: 'congress', tab: 'martyrs' })}
                className="block text-[#FCA5A5] transition-colors hover:text-white"
              >
                کنگره شهدا (دبیرخانه ویژه)
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'fadaei' })}
                className="block text-[#D5BC91] transition-colors hover:text-white"
              >
                یادمان شهید محمدمهدی فدایی
              </button>
            </div>
          </div>

          {/* Portal Links + Glass Scroll-to-Top Capsule */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-sm font-bold text-white">سامانه فرم‌ها و ثبت‌نام</h3>
            <ul className="space-y-2.5 text-[13px] text-slate-300">
              <li>
                <button type="button" onClick={() => onNavigate({ name: 'forms', filter: 'registration' })} className="transition-colors hover:text-white">
                  ثبت‌نام دوره‌ها و اردوهای فعال
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate({ name: 'forms', filter: 'survey' })} className="transition-colors hover:text-white">
                  پرسشنامه‌ها و نظرسنجی‌های بی‌نام
                </button>
              </li>
              <li className="pt-2 text-[12px] leading-[1.85] text-slate-400">
                بدون نیاز به ایجاد حساب کاربری؛ تمامی ثبت‌نام‌ها و نظرسنجی‌ها به‌صورت مستقیم در قالب نمایشی ارائه می‌شوند.
              </li>
            </ul>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 text-[12px] font-semibold text-white/90 backdrop-blur-xl transition-all hover:border-white/40 hover:bg-white/[0.12]"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>بازگشت به بالا</span>
            </button>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-[12px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>بسیج دانشجویی دانشگاه فرهنگیان استان اصفهان — قالب رابط کاربری اختصاصی</span>
          <span className="tabular-nums">۱۴۰۵ • جریان اندیشه و خدمت جهادی</span>
        </div>
      </div>

      {/* Full-Width Interactive Mouse-Reactive Hollow Si-o-se-pol Architectural Line-Art */}
      <div
        ref={bridgeRef}
        onMouseMove={handleBridgeMouseMove}
        onMouseLeave={handleBridgeMouseLeave}
        className="relative z-10 mt-6 w-full overflow-hidden select-none cursor-crosshair"
        style={
          {
            '--mx': '-420px',
            '--my': '-420px',
          } as React.CSSProperties
        }
        aria-label="طرح خطی تعاملی سی‌وسه‌پل اصفهان"
      >
        <div className="relative h-[135px] w-full sm:h-[175px] lg:h-[210px]">
          {/* Base subtle hollow architectural outline */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 240"
            fill="none"
            preserveAspectRatio="xMidYMax slice"
            className="absolute inset-0 h-full w-full pointer-events-none"
          >
            <path
              d={SI_O_SE_POL_D}
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Synchronized Mouse-Reactive Illuminated Gradient Layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              maskImage:
                'radial-gradient(280px circle at var(--mx) var(--my), black 0%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(280px circle at var(--mx) var(--my), black 0%, transparent 100%)',
            }}
          >
            <svg
              viewBox="0 0 1440 240"
              fill="none"
              preserveAspectRatio="xMidYMax slice"
              className="h-full w-full"
              style={{
                filter: 'drop-shadow(0 0 8px rgba(32,178,191,0.6)) drop-shadow(0 0 14px rgba(124,130,248,0.4))',
              }}
            >
              <defs>
                <linearGradient id="siOSePolGlowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3B3B85" />
                  <stop offset="33%" stopColor="#20B2BF" />
                  <stop offset="66%" stopColor="#236535" />
                  <stop offset="100%" stopColor="#E1211C" />
                </linearGradient>
              </defs>
              <path
                d={SI_O_SE_POL_D}
                stroke="url(#siOSePolGlowGrad)"
                strokeWidth="1.65"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Gentle edge fade along left/right & bottom */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, #070911 0%, transparent 6%, transparent 94%, #070911 100%)',
            }}
          />
        </div>
      </div>
    </footer>
  );
}
