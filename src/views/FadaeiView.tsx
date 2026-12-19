import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Images, Quote, ScrollText, X } from 'lucide-react';
import { useState } from 'react';
import { AmbientBrandBackground } from '../components/effects/AmbientBrandBackground';
import { ArchMediaFrame } from '../components/effects/ArchMediaFrame';
import { TulipEmblem } from '../components/ornaments/DeputyEmblems';
import { FADAEI_PROFILE } from '../data/mockData';
import type { ViewRoute } from '../types/app';

interface FadaeiViewProps {
  onNavigate: (next: ViewRoute) => void;
}

type FadaeiTab = 'bio' | 'memories' | 'quotes' | 'album';

/**
 * Dedicated dignified memorial page for «شهید محمدمهدی فدایی».
 */
export function FadaeiView({ onNavigate }: FadaeiViewProps) {
  const [tab, setTab] = useState<FadaeiTab>('bio');
  const [lightboxTag, setLightboxTag] = useState<string | null>(null);

  const tabs: Array<{ id: FadaeiTab; label: string; icon: typeof BookOpen }> = [
    { id: 'bio', label: 'زندگینامه و شخصیت', icon: BookOpen },
    { id: 'memories', label: 'خاطرات و روایت‌ها', icon: ScrollText },
    { id: 'quotes', label: 'دل‌نوشته‌ها و وصیت', icon: Quote },
    { id: 'album', label: 'آلبوم تصاویر', icon: Images },
  ];

  return (
    <div className="min-h-[82vh] bg-transparent pb-24 lg:pb-14">
      {/* Velvet Obsidian-Crimson Memorial Hero */}
      <section className="relative overflow-hidden border-b border-[#E1211C]/20 py-12 sm:py-16 lg:py-20">
        <AmbientBrandBackground />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-1/4 h-[440px] w-[440px] rounded-full opacity-22"
          style={{
            background: 'radial-gradient(circle, #E1211C 0%, rgba(213,188,145,0.22) 52%, transparent 72%)',
            filter: 'blur(96px)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 xl:pl-24">
          <div className="mb-6 flex flex-wrap items-center gap-4 text-xs sm:text-[13px]">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'congress', tab: 'martyrs' })}
              className="text-slate-300 transition-colors hover:text-[#FCA5A5]"
            >
              مشاهده صفحه کنگره شهدا
            </button>
          </div>

          <div className="grid items-center gap-8 md:grid-cols-12 lg:gap-12">
            <div className="md:col-span-5 lg:col-span-4">
              <div className="relative mx-auto max-w-[320px] rounded-3xl border border-[#D5BC91]/30 bg-[#0B0E18]/85 p-3 shadow-[0_28px_72px_-20px_rgba(0,0,0,0.85)]">
                <ArchMediaFrame
                  label={FADAEI_PROFILE.albumTags[0]}
                  caption="قاب اختصاصی یادمان"
                  accent="#E1211C"
                  secondary="#D5BC91"
                  className="h-[310px] w-full sm:h-[360px]"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-5 left-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#E1211C]/40 bg-[#0B0E18]/85 text-[#F87171]"
                >
                  <TulipEmblem className="h-4.5 w-4.5" />
                </span>
              </div>
            </div>

            <div className="space-y-5 md:col-span-7 lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E1211C]/35 bg-[#E1211C]/12 px-3.5 py-1 text-xs font-bold text-[#FCA5A5]">
                <TulipEmblem className="h-3.5 w-3.5" />
                <span>یادمان ویژه «فدایی»</span>
              </div>

              <h1 className="text-2xl font-black text-white sm:text-4xl lg:text-[3rem]">
                {FADAEI_PROFILE.fullName}
              </h1>

              <p className="text-sm font-semibold text-[#D5BC91] sm:text-base">
                {FADAEI_PROFILE.subtitle}
              </p>

              <blockquote className="border-r-2 border-[#E1211C]/65 pr-4 text-sm leading-[2] text-slate-200 sm:text-base">
                {FADAEI_PROFILE.spotlightQuote}
              </blockquote>

              <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
                {FADAEI_PROFILE.timeline.map((t) => (
                  <div
                    key={t.label}
                    className="rounded-xl border border-white/10 bg-white/[0.04] p-3"
                  >
                    <div className="text-[10.5px] text-slate-400">{t.label}</div>
                    <div className="mt-1 text-xs font-bold text-white leading-snug">{t.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky layoutId Tabs */}
      <div className="liquid-glass-nav sticky top-[58px] z-20 sm:top-[64px]">
        <div className="mx-auto flex max-w-[1280px] items-center gap-1 overflow-x-auto no-scrollbar px-4 sm:gap-2 sm:px-6 lg:px-8 xl:pl-24">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`relative flex shrink-0 items-center gap-2 px-3 py-3.5 text-xs font-bold whitespace-nowrap transition-colors sm:px-4 sm:py-4 sm:text-[13.5px] ${
                  active ? 'text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span>{t.label}</span>
                {active && (
                  <motion.span
                    layoutId="fadaeiTabUnderline"
                    className="absolute right-0 bottom-0 left-0 h-[2.5px] rounded-full bg-[linear-gradient(270deg,#E1211C,#D5BC91)]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 xl:pl-24">
        <AnimatePresence mode="wait">
          {tab === 'bio' && (
            <motion.div
              key="bio"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="liquid-glass-card mx-auto max-w-4xl rounded-3xl border-[#D5BC91]/18 p-6 sm:p-10"
            >
              <h2 className="text-lg font-extrabold text-white sm:text-2xl">زندگینامه و شخصیت</h2>
              <div className="mt-5 space-y-4 text-sm leading-[2.1] text-slate-300 sm:text-[15.5px]">
                {FADAEI_PROFILE.biography.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </motion.div>
          )}

          {tab === 'memories' && (
            <motion.div
              key="memories"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid gap-5 md:grid-cols-3"
            >
              {FADAEI_PROFILE.memories.map((m, i) => (
                <article key={i} className="liquid-glass-card rounded-2xl p-5 sm:p-6">
                  <span className="text-[11px] font-semibold text-[#D5BC91]">{m.narrator}</span>
                  <h3 className="mt-2 text-base font-extrabold text-white">{m.title}</h3>
                  <p className="mt-2 text-xs leading-[1.9] text-slate-300 sm:text-sm">{m.excerpt}</p>
                  <p className="mt-4 border-t border-white/10 pt-3.5 text-xs leading-[1.85] text-slate-400">
                    {m.body}
                  </p>
                </article>
              ))}
            </motion.div>
          )}

          {tab === 'quotes' && (
            <motion.div
              key="quotes"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="mx-auto max-w-4xl space-y-5"
            >
              {FADAEI_PROFILE.quotes.map((q, i) => (
                <blockquote
                  key={i}
                  className="liquid-glass-card rounded-3xl border-r-2 border-r-[#E1211C]/75 p-6 sm:p-8"
                >
                  <Quote className="h-5 w-5 text-[#F87171]/60" />
                  <p className="mt-3 text-base font-medium leading-[2.05] text-white sm:text-lg">
                    {q.text}
                  </p>
                  <footer className="mt-4 text-xs font-semibold text-[#D5BC91]">
                    — {q.source}
                  </footer>
                </blockquote>
              ))}
            </motion.div>
          )}

          {tab === 'album' && (
            <motion.div
              key="album"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {FADAEI_PROFILE.albumTags.map((tag, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setLightboxTag(tag)}
                  className="liquid-glass-card overflow-hidden rounded-2xl p-2.5 text-right transition-colors hover:border-[#D5BC91]/40"
                >
                  <ArchMediaFrame
                    label={tag}
                    caption="کلیک برای بزرگ‌نمایی"
                    accent="#E1211C"
                    secondary="#D5BC91"
                    className="h-[190px] w-full sm:h-[220px]"
                  />
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Album Lightbox */}
      <AnimatePresence>
        {lightboxTag && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxTag(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060C]/85 px-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl rounded-3xl border border-white/15 bg-[#0B0E18] p-4 sm:p-6"
            >
              <button
                type="button"
                onClick={() => setLightboxTag(null)}
                aria-label="بستن"
                className="mb-3 mr-auto flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
              <ArchMediaFrame
                label={lightboxTag}
                caption={`آلبوم تصاویر ${FADAEI_PROFILE.fullName}`}
                accent="#E1211C"
                secondary="#D5BC91"
                className="h-[280px] w-full sm:h-[420px]"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
