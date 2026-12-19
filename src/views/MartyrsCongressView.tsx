import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Images,
  MapPin,
  Quote,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AmbientBrandBackground } from '../components/effects/AmbientBrandBackground';
import { ArchMediaFrame } from '../components/effects/ArchMediaFrame';
import { TulipEmblem } from '../components/ornaments/DeputyEmblems';
import { CONGRESS_INFO } from '../data/mockData';
import type {
  CongressMemorial,
  CongressTab,
  MartyrProfile,
  ViewRoute,
} from '../types/app';
import { normalizePersian, toPersianDigits } from '../utils/persian';

interface MartyrsCongressViewProps {
  martyrs: MartyrProfile[];
  memorials: CongressMemorial[];
  initialTab?: CongressTab;
  initialMartyrId?: string;
  onNavigate: (next: ViewRoute) => void;
}

/**
 * Dignified Obsidian-Crimson «کنگره شهدا» page (NOT a deputy — دبیرخانه ویژه).
 * Features searchable Student-Teacher Martyrs gallery with full Memorial Profiles + lightbox,
 * Congress introduction & committees, and Memorials/Summits timeline.
 */
export function MartyrsCongressView({
  martyrs,
  memorials,
  initialTab = 'martyrs',
  initialMartyrId,
  onNavigate,
}: MartyrsCongressViewProps) {
  const [tab, setTab] = useState<CongressTab>(initialTab);
  const [query, setQuery] = useState('');
  const [selectedMartyrId, setSelectedMartyrId] = useState<string | null>(initialMartyrId ?? null);
  const [lightboxTag, setLightboxTag] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setSelectedMartyrId(initialMartyrId ?? null);
  }, [initialMartyrId]);

  const selectedMartyr = useMemo(
    () => martyrs.find((m) => m.id === selectedMartyrId) ?? null,
    [martyrs, selectedMartyrId],
  );

  const filteredMartyrs = useMemo(() => {
    const q = normalizePersian(query);
    if (!q) return martyrs;
    return martyrs.filter((m) =>
      normalizePersian(`${m.fullName} ${m.campus} ${m.city} ${m.shortBio}`).includes(q),
    );
  }, [martyrs, query]);

  const tabs: Array<{ id: CongressTab; label: string; count?: number }> = [
    { id: 'martyrs', label: 'شهدای دانشجومعلم', count: martyrs.length },
    { id: 'about', label: 'معرفی کنگره' },
    { id: 'memorials', label: 'یادواره و اجلاسیه', count: memorials.length },
  ];

  // Dedicated full-page respectful Martyr Memorial Profile
  if (selectedMartyr) {
    return (
      <div className="min-h-[82vh] bg-transparent pb-24 lg:pb-14">
        <section className="relative overflow-hidden border-b border-white/10 py-10 sm:py-14 lg:py-16">
          <AmbientBrandBackground />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-1/4 h-[380px] w-[380px] rounded-full opacity-22"
            style={{
              background: 'radial-gradient(circle, #E1211C 0%, transparent 70%)',
              filter: 'blur(90px)',
            }}
          />

          <div className="relative z-10 mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-8 xl:pl-24">
            <button
              type="button"
              onClick={() => setSelectedMartyrId(null)}
              className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors hover:text-white sm:text-[13px]"
            >
              <ArrowRight className="h-4 w-4" />
              <span>بازگشت به فهرست شهدای دانشجومعلم</span>
            </button>

            <div className="grid items-center gap-8 md:grid-cols-12 lg:gap-12">
              <div className="md:col-span-4">
                <div className="liquid-glass-card relative mx-auto max-w-[300px] overflow-hidden rounded-3xl border-[#E1211C]/25 p-3">
                  <ArchMediaFrame
                    label={selectedMartyr.galleryTags[0] ?? 'محل تصویر شهید / ۳:۴'}
                    accent="#E1211C"
                    secondary="#3B3B85"
                    className="h-[300px] w-full sm:h-[340px]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-5 left-5 flex h-8 w-8 items-center justify-center rounded-full border border-[#E1211C]/35 bg-[#0B0E18]/80 text-[#F87171]"
                  >
                    <TulipEmblem className="h-4 w-4" />
                  </span>
                </div>
              </div>

              <div className="space-y-4 md:col-span-8">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#E1211C]/35 bg-[#E1211C]/12 px-3 py-1 text-xs font-bold text-[#FCA5A5]">
                  <TulipEmblem className="h-3.5 w-3.5" />
                  <span>{selectedMartyr.title}</span>
                </span>

                <h1 className="text-2xl font-black text-white sm:text-3xl lg:text-4xl">
                  {selectedMartyr.fullName}
                </h1>

                <p className="text-sm leading-[1.9] text-slate-300 sm:text-[15.5px]">
                  {selectedMartyr.shortBio}
                </p>

                <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
                  {[
                    { label: 'پردیس / دانشسرا', val: selectedMartyr.campus },
                    { label: 'شهر', val: selectedMartyr.city },
                    { label: 'تاریخ تولد', val: selectedMartyr.birthYear },
                    { label: 'تاریخ و محل شهادت', val: `${selectedMartyr.martyrdomDate} · ${selectedMartyr.martyrdomLocation}` },
                  ].map((meta) => (
                    <div
                      key={meta.label}
                      className="rounded-xl border border-white/10 bg-white/[0.04] p-3"
                    >
                      <div className="text-[10.5px] text-slate-400">{meta.label}</div>
                      <div className="mt-1 text-xs font-bold text-white leading-snug">
                        {meta.val}
                      </div>
                    </div>
                  ))}
                </div>

                {selectedMartyr.id === 'm-fadaei' && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'fadaei' })}
                      className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E1211C]/40 bg-[#E1211C]/15 px-5 text-xs font-bold text-[#FECACA] transition-colors hover:bg-[#E1211C]/28 hover:text-white"
                    >
                      <span>ورود به صفحه ویژه یادمان شهید محمدمهدی فدایی</span>
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-[1220px] space-y-10 px-4 py-10 sm:px-6 lg:px-8 xl:pl-24">
          {/* Biography */}
          <div className="liquid-glass-card rounded-3xl p-5 sm:p-8">
            <h2 className="text-lg font-extrabold text-white sm:text-xl">زندگینامه و سلوک</h2>
            <div className="mt-4 space-y-3.5 text-sm leading-[2] text-slate-300 sm:text-[15px]">
              {selectedMartyr.biography.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>

          {/* Quotes & Testament */}
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-white sm:text-xl">فرازهایی از وصیت‌نامه و خاطرات</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {selectedMartyr.quotes.map((q, i) => (
                <blockquote
                  key={i}
                  className="liquid-glass-card relative rounded-2xl border-r-2 border-r-[#E1211C]/70 p-5 sm:p-6"
                >
                  <Quote className="h-5 w-5 text-[#F87171]/60" />
                  <p className="mt-3 text-sm leading-[2] text-white sm:text-[15px]">{q}</p>
                </blockquote>
              ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {selectedMartyr.memories.map((mem, i) => (
                <article key={i} className="liquid-glass-card rounded-2xl p-5">
                  <h3 className="text-sm font-bold text-white sm:text-base">{mem.title}</h3>
                  <div className="mt-1 text-[11px] text-[#D5BC91]">{mem.narrator}</div>
                  <p className="mt-2.5 text-xs leading-[1.9] text-slate-300 sm:text-sm">
                    {mem.text}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* Gallery with Lightbox */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Images className="h-4 w-4 text-[#F87171]" />
              <h2 className="text-lg font-extrabold text-white sm:text-xl">گالری تصاویر شهید</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {selectedMartyr.galleryTags.map((tag, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setLightboxTag(tag)}
                  className="liquid-glass-card group overflow-hidden rounded-2xl p-2.5 text-right transition-colors hover:border-[#E1211C]/40"
                >
                  <ArchMediaFrame
                    label={tag}
                    caption="کلیک برای بزرگ‌نمایی"
                    accent="#E1211C"
                    secondary="#236535"
                    className="h-[180px] w-full sm:h-[210px]"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Lightbox */}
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
                className="relative w-full max-w-3xl rounded-3xl border border-white/15 bg-[#0B0E18] p-4 sm:p-6"
              >
                <button
                  type="button"
                  onClick={() => setLightboxTag(null)}
                  aria-label="بستن پیش‌نمایش"
                  className="mb-3 mr-auto flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-slate-300 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
                <ArchMediaFrame
                  label={lightboxTag}
                  caption={`آلبوم تصاویر ${selectedMartyr.fullName}`}
                  accent="#E1211C"
                  secondary="#3B3B85"
                  className="h-[280px] w-full sm:h-[420px]"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="min-h-[82vh] bg-transparent pb-24 lg:pb-14">
      {/* Reverent Obsidian-Crimson Hero */}
      <section className="relative overflow-hidden border-b border-white/10 py-12 sm:py-16 lg:py-20">
        <AmbientBrandBackground />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-1/3 h-[420px] w-[420px] rounded-full opacity-22"
          style={{
            background: 'radial-gradient(circle, #E1211C 0%, rgba(59,59,133,0.28) 55%, transparent 72%)',
            filter: 'blur(95px)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 xl:pl-24">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E1211C]/40 bg-[#E1211C]/15 text-[#F87171] shadow-[0_0_24px_rgba(225,33,28,0.2)] sm:h-12 sm:w-12">
                  <TulipEmblem className="h-6 w-6" />
                </span>
                <span className="rounded-full border border-[#E1211C]/35 bg-[#E1211C]/12 px-3 py-1 text-xs font-bold text-[#FCA5A5]">
                  {CONGRESS_INFO.badgeLabel}
                </span>
              </div>

              <h1 className="text-2xl font-black text-white sm:text-3xl lg:text-[2.7rem]">
                {CONGRESS_INFO.title}
              </h1>
              <p className="text-sm font-semibold text-[#D5BC91] sm:text-base">
                {CONGRESS_INFO.fullTitle}
              </p>
              <p className="text-sm leading-[1.9] text-slate-300 sm:text-[15px]">
                {CONGRESS_INFO.mission}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate({ name: 'fadaei' })}
              className="liquid-glass-card group inline-flex shrink-0 items-center gap-3 rounded-2xl border-[#E1211C]/30 p-4 text-right transition-colors hover:border-[#E1211C]/60 hover:bg-[#E1211C]/10"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E1211C]/35 bg-[#E1211C]/15 text-[#F87171]">
                <TulipEmblem className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-[11px] font-semibold text-[#FCA5A5]">یادمان ویژه</span>
                <span className="block text-sm font-bold text-white">شهید محمدمهدی فدایی</span>
              </span>
              <ArrowLeft className="h-4 w-4 text-slate-300 transition-transform group-hover:-translate-x-1" />
            </button>
          </div>
        </div>
      </section>

      {/* Sticky layoutId Tabs */}
      <div className="liquid-glass-nav sticky top-[58px] z-20 sm:top-[64px]">
        <div className="mx-auto flex max-w-[1380px] items-center gap-2 overflow-x-auto no-scrollbar px-4 sm:px-6 lg:px-8 xl:pl-24">
          {tabs.map((t) => {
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
                <span>{t.label}</span>
                {typeof t.count === 'number' && (
                  <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                    ({toPersianDigits(t.count)})
                  </span>
                )}
                {active && (
                  <motion.span
                    layoutId="congressTabUnderline"
                    className="absolute right-0 bottom-0 left-0 h-[2.5px] rounded-full bg-[linear-gradient(270deg,#E1211C,#D5BC91)]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Body */}
      <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 xl:pl-24">
        <AnimatePresence mode="wait">
          {tab === 'martyrs' && (
            <motion.div
              key="martyrs"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-7"
            >
              <div className="relative max-w-md">
                <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="جستجو بر اساس نام شهید، پردیس یا شهر..."
                  className="obsidian-input h-11 w-full rounded-xl pr-10 pl-4 text-xs sm:text-sm"
                />
              </div>

              {filteredMartyrs.length === 0 ? (
                <div className="liquid-glass-card rounded-2xl py-16 text-center text-sm text-slate-400">
                  موردی با عبارت واردشده یافت نشد.
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredMartyrs.map((m) => (
                    <article
                      key={m.id}
                      onClick={() => setSelectedMartyrId(m.id)}
                      className="liquid-glass-card group cursor-pointer overflow-hidden rounded-3xl p-3.5 transition-all duration-300 hover:-translate-y-1 hover:border-[#E1211C]/45 sm:p-4"
                    >
                      <div className="relative">
                        <ArchMediaFrame
                          label={m.galleryTags[0] ?? 'محل تصویر شهید / ۳:۴'}
                          accent="#E1211C"
                          secondary="#3B3B85"
                          className="h-[230px] w-full sm:h-[260px]"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute top-3 left-3 flex h-7 w-7 items-center justify-center rounded-full border border-[#E1211C]/40 bg-[#0B0E18]/80 text-[#F87171]"
                        >
                          <TulipEmblem className="h-3.5 w-3.5" />
                        </span>
                      </div>

                      <div className="px-1 pt-4">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#FCA5A5]">
                          <span>{m.city}</span>
                          <span className="tabular-nums text-slate-400">{m.martyrdomDate}</span>
                        </div>
                        <h3 className="mt-1.5 text-base font-extrabold text-white sm:text-[17px]">
                          {m.fullName}
                        </h3>
                        <p className="mt-1 text-xs text-[#D5BC91]">{m.campus}</p>
                        <p className="mt-2 line-clamp-2 text-xs leading-[1.8] text-slate-300">
                          {m.shortBio}
                        </p>
                        <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-white transition-colors group-hover:text-[#FCA5A5]">
                          <span>مشاهده زندگینامه و گالری</span>
                          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {tab === 'about' && (
            <motion.div
              key="about"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid gap-8 lg:grid-cols-12"
            >
              <div className="liquid-glass-card rounded-3xl p-5 sm:p-8 lg:col-span-7">
                <h2 className="text-lg font-extrabold text-white sm:text-xl">اهداف و رسالت کنگره شهدا</h2>
                <p className="mt-3 text-sm leading-[1.95] text-slate-300">
                  {CONGRESS_INFO.mission}
                </p>
                <ul className="mt-6 space-y-3.5 border-t border-white/10 pt-5">
                  {CONGRESS_INFO.goals.map((goal, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm leading-[1.85] text-slate-200">
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#F87171]" />
                      <span>{goal}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4 lg:col-span-5">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#F87171]" />
                  <h2 className="text-lg font-extrabold text-white sm:text-xl">کمیته‌های تخصصی</h2>
                </div>
                <div className="space-y-3">
                  {CONGRESS_INFO.committees.map((c, i) => (
                    <div key={i} className="liquid-glass-card rounded-2xl p-4 sm:p-5">
                      <h3 className="text-sm font-bold text-white sm:text-[15px]">{c.title}</h3>
                      <p className="mt-1.5 text-xs leading-[1.8] text-slate-300 sm:text-[13px]">
                        {c.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {tab === 'memorials' && (
            <motion.div
              key="memorials"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid gap-6 md:grid-cols-2"
            >
              {memorials.map((item) => (
                <article
                  key={item.id}
                  className="liquid-glass-card flex flex-col overflow-hidden rounded-3xl p-4 sm:p-5"
                >
                  <ArchMediaFrame
                    label={item.aspectTag}
                    accent={item.status === 'پیش‌رو' ? '#E1211C' : '#3B3B85'}
                    secondary="#236535"
                    className="h-[185px] w-full sm:h-[210px]"
                  />

                  <div className="mt-4 flex flex-1 flex-col">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-bold ${
                          item.status === 'پیش‌رو'
                            ? 'border-[#E1211C]/35 bg-[#E1211C]/12 text-[#FCA5A5]'
                            : 'border-white/15 bg-white/[0.06] text-slate-300'
                        }`}
                      >
                        {item.status}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Calendar className="h-3.5 w-3.5" />
                        {item.dateLabel}
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-extrabold text-white sm:text-lg">
                      {item.title}
                    </h3>
                    <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#D5BC91]">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{item.location}</span>
                    </div>
                    <p className="mt-2.5 text-xs leading-[1.85] text-slate-300 sm:text-sm">
                      {item.summary}
                    </p>

                    <ul className="mt-4 space-y-1.5 border-t border-white/10 pt-3.5 text-xs text-slate-300">
                      {item.highlights.map((h, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <span className="h-1 w-1 rounded-full bg-[#F87171]" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    {item.linkedFormId && item.status === 'پیش‌رو' && (
                      <button
                        type="button"
                        onClick={() => onNavigate({ name: 'forms', formId: item.linkedFormId })}
                        className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#E1211C]/35 bg-[#E1211C]/16 text-xs font-bold text-white transition-colors hover:bg-[#E1211C]/30"
                      >
                        <span>ثبت‌نام / اعلام حضور</span>
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
