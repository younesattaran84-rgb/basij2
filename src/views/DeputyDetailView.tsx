import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Calendar, MapPin, Sparkles } from 'lucide-react';
import { useId, useState } from 'react';
import { AmbientBrandBackground } from '../components/effects/AmbientBrandBackground';
import { ArchMediaFrame } from '../components/effects/ArchMediaFrame';
import { AnimatedCounter } from '../components/effects/ScrollReveal';
import { DeputyIcon } from '../components/layout/SocialIcons';
import { MinimalArchClipDefs, MinimalPointedArchSVG } from '../components/ornaments/MinimalIsfahanAccents';
import type { CourseItem, Deputy, NewsItem, ViewRoute } from '../types/app';
import { formatJalaliShort, toPersianDigits } from '../utils/persian';

interface DeputyDetailViewProps {
  deputy: Deputy;
  allDeputies: Deputy[];
  courses: CourseItem[];
  news: NewsItem[];
  onNavigate: (next: ViewRoute) => void;
  onSelectArticle: (item: NewsItem) => void;
}

type DeputyTab = 'about' | 'courses' | 'news';

export function DeputyDetailView({
  deputy,
  allDeputies,
  courses,
  news,
  onNavigate,
  onSelectArticle,
}: DeputyDetailViewProps) {
  const [tab, setTab] = useState<DeputyTab>('about');
  const deputyHeroArchId = useId();

  const depCourses = courses.filter((c) => c.deputySlug === deputy.slug);
  const depNews = news.filter((n) => n.deputySlug === deputy.slug);

  const tabs: Array<{ id: DeputyTab; label: string; count?: number }> = [
    { id: 'about', label: 'معرفی و ساختار معاونت' },
    { id: 'courses', label: 'دوره‌ها و کارگاه‌ها', count: depCourses.length },
    { id: 'news', label: 'اخبار و اطلاعیه‌های معاونت', count: depNews.length },
  ];

  return (
    <div className="min-h-[80vh] bg-transparent">
      <MinimalArchClipDefs id={deputyHeroArchId} />

      {/* Full Dark Obsidian Hero Banner */}
      <section className="relative overflow-hidden py-14 text-white lg:py-20 border-b border-white/10">
        <AmbientBrandBackground />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-1/4 h-[420px] w-[420px] rounded-full opacity-28"
          style={{
            background: `radial-gradient(circle, ${deputy.accentColor} 0%, transparent 68%)`,
            filter: 'blur(90px)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 xl:pl-24">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 text-white shadow-lg"
                  style={{ background: deputy.accentColor }}
                >
                  <DeputyIcon iconKey={deputy.iconKey} className="h-6 w-6" />
                </span>
                <span className="text-[12.5px] font-semibold text-[#D5BC91] tabular-nums">
                  معاونت تخصصی شماره {deputy.index}
                </span>
              </div>

              <h1 className="text-2xl font-black leading-[1.35] text-white sm:text-3xl lg:text-[2.65rem]">
                {deputy.name}
              </h1>

              <p className="max-w-2xl text-sm leading-[1.9] text-slate-300 sm:text-[15.5px]">
                {deputy.mission}
              </p>

              {/* Animated Persian Stat Counters */}
              <div className="flex flex-wrap items-center gap-8 border-t border-white/12 pt-6">
                <div>
                  <div className="text-[1.6rem] font-black text-white">
                    <AnimatedCounter value={depCourses.length} />
                  </div>
                  <div className="text-[12px] text-slate-400">دوره و کارگاه</div>
                </div>
                <div>
                  <div className="text-[1.6rem] font-black text-white">
                    <AnimatedCounter value={depNews.length} />
                  </div>
                  <div className="text-[12px] text-slate-400">خبر و اطلاعیه</div>
                </div>
                <div>
                  <div className="text-[1.6rem] font-black text-[#34D399]">
                    <AnimatedCounter value={deputy.workingGroups.length} />
                  </div>
                  <div className="text-[12px] text-slate-400">کارگروه فعال</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 hidden lg:block">
              <div className="relative mx-auto max-w-[300px]">
                <MinimalPointedArchSVG
                  animateDraw
                  solidColor={deputy.accentColor}
                  strokeWidth={1.6}
                  className="pointer-events-none absolute -inset-1.5 z-20 h-[calc(100%+12px)] w-[calc(100%+12px)]"
                />
                <div
                  className="overflow-hidden"
                  style={{
                    clipPath: `url(#${deputyHeroArchId})`,
                    WebkitClipPath: `url(#${deputyHeroArchId})`,
                  }}
                >
                  <ArchMediaFrame
                    label={deputy.frameTag}
                    accent={deputy.accentColor}
                    secondary={deputy.secondaryColor}
                    className="h-[290px] w-full pt-8"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Frosted Glass Sticky Tab Bar */}
      <div className="liquid-glass-nav sticky top-[61px] z-20">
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
                className={`relative flex items-center gap-2 py-4 px-3 text-[13.5px] font-bold whitespace-nowrap transition-colors ${
                  active ? 'text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>{t.label}</span>
                {typeof t.count === 'number' && (
                  <span className="text-[11.5px] font-medium text-slate-400 tabular-nums">
                    ({toPersianDigits(t.count)})
                  </span>
                )}
                {active && (
                  <motion.span
                    layoutId="deputyPageTabUnderline"
                    className="absolute right-0 left-0 bottom-0 h-[2.5px] rounded-full"
                    style={{ background: deputy.accentColor }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Unified Dark Obsidian Tab Content */}
      <div className="mx-auto max-w-[1380px] px-4 py-12 sm:px-6 lg:px-8 xl:pl-24 lg:py-16">
        <AnimatePresence mode="wait">
          {tab === 'about' && (
            <motion.div
              key="about"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
              className="grid gap-10 lg:grid-cols-12"
            >
              <div className="lg:col-span-7 space-y-6">
                <h2 className="text-[1.45rem] font-extrabold text-white">درباره مأموریت معاونت</h2>
                <p className="text-[15.5px] leading-[1.95] text-slate-300">{deputy.description}</p>

                <div className="pt-2">
                  <h3 className="text-[1.1rem] font-bold text-white">اهداف و اولویت‌های محوری</h3>
                  <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
                    {deputy.goals.map((goal, i) => (
                      <li key={i} className="flex items-start gap-3 py-4 text-[14.5px] leading-[1.85] text-slate-200">
                        <span className="mt-0.5 text-[12px] font-bold text-[#D5BC91] tabular-nums">
                          {toPersianDigits(`0${i + 1}`)}
                        </span>
                        <span>{goal}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <h2 className="text-[1.25rem] font-extrabold text-white">کارگروه‌های تخصصی</h2>
                <div className="space-y-3">
                  {deputy.workingGroups.map((wg, i) => (
                    <div
                      key={i}
                      className="liquid-glass-card rounded-2xl p-5 transition-colors hover:border-white/25 hover:bg-white/[0.07]"
                    >
                      <div className="text-[15px] font-bold text-white">{wg.title}</div>
                      <p className="mt-1.5 text-[13.5px] leading-[1.8] text-slate-300">{wg.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {tab === 'courses' && (
            <motion.div
              key="courses"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
            >
              {depCourses.length === 0 ? (
                <div className="liquid-glass-card rounded-2xl py-16 text-center text-sm text-slate-400">
                  در حال حاضر دوره فعالی برای این معاونت ثبت نشده است.
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {depCourses.map((course) => {
                    const isOpen = course.status === 'باز';
                    return (
                      <article
                        key={course.id}
                        className={`liquid-glass-card border-beam-card flex flex-col rounded-2xl p-5 transition-all hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.07] sm:p-6 ${
                          course.isFlagship ? 'border-[#34D399]/35 bg-[#236535]/[0.09]' : ''
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                          <div className="flex items-center gap-2">
                            {course.isFlagship && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#34D399]/40 bg-[#236535]/35 px-2 py-0.5 text-[10.5px] font-bold text-[#6EE7B7]">
                                <Sparkles className="h-3 w-3" />
                                دوره شاخص
                              </span>
                            )}
                            <span
                              className={`font-bold ${
                                isOpen
                                  ? 'text-[#34D399]'
                                  : course.status === 'تکمیل ظرفیت'
                                    ? 'text-[#F87171]'
                                    : 'text-[#7C82F8]'
                              }`}
                            >
                              {course.status}
                            </span>
                          </div>
                          <span className="text-slate-400">{course.mode}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onNavigate({ name: 'course', courseId: course.id })}
                          className="mt-3 text-right"
                        >
                          <h3 className="text-base font-extrabold leading-[1.5] text-white transition-colors hover:text-[#57D9E4] sm:text-[17px]">
                            {course.title}
                          </h3>
                        </button>
                        <p className="mt-2 text-xs leading-[1.8] text-slate-300 sm:text-[13.5px]">
                          {course.summary}
                        </p>

                        <div className="mt-4 space-y-1.5 border-t border-white/10 pt-4 text-xs text-slate-400 sm:text-[12.5px]">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            <span>{course.campus}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3.5 w-3.5 shrink-0" />
                            <span>{course.dateLabel} · {course.sessions}</span>
                          </div>
                        </div>

                        <div className="mt-auto flex flex-col gap-2 pt-5">
                          <button
                            type="button"
                            onClick={() => onNavigate({ name: 'course', courseId: course.id })}
                            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/18 bg-white/[0.06] text-xs font-bold text-white transition-colors hover:border-white/35 hover:bg-white/[0.12] sm:text-[13px]"
                          >
                            <span>مشاهده جزئیات، اطلاعیه‌ها و روایت‌ها</span>
                            <ArrowLeft className="h-3.5 w-3.5" />
                          </button>
                          {isOpen && course.linkedFormId && (
                            <button
                              type="button"
                              onClick={() => onNavigate({ name: 'forms', formId: course.linkedFormId })}
                              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-[#236535] text-xs font-bold text-white transition-colors hover:bg-[#2d8244]"
                            >
                              <span>ثبت‌نام مستقیم در دوره</span>
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {tab === 'news' && (
            <motion.div
              key="news"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
            >
              {depNews.length === 0 ? (
                <div className="liquid-glass-card rounded-2xl py-16 text-center text-sm text-slate-400">
                  هنوز خبری برای این معاونت ثبت نشده است.
                </div>
              ) : (
                <div className="liquid-glass-card divide-y divide-white/10 overflow-hidden rounded-2xl">
                  {depNews.map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-col gap-3 p-4 transition-colors hover:bg-white/[0.04] sm:flex-row sm:items-center sm:justify-between sm:p-6"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-[12px] text-slate-400">
                          <span className="font-semibold text-[#D5BC91]">
                            {item.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{formatJalaliShort(item.dateISO)}</span>
                        </div>
                        <h3 className="text-[16.5px] font-bold text-white">{item.title}</h3>
                        <p className="max-w-2xl text-[13.5px] text-slate-300">{item.excerpt}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectArticle(item)}
                        className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.10] px-5 text-[13px] font-semibold text-white hover:bg-white hover:text-[#070911] transition-colors whitespace-nowrap"
                      >
                        <span>مطالعه</span>
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick switcher to other deputies */}
        <div className="mt-14 border-t border-white/10 pt-8">
          <div className="mb-4 text-[12.5px] font-semibold text-slate-400">مشاهده سایر معاونت‌ها</div>
          <div className="flex flex-wrap gap-2">
            {allDeputies.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setTab('about');
                  onNavigate({ name: 'deputy', slug: d.slug });
                }}
                className={`rounded-xl border px-4 py-2 text-[13px] font-semibold transition-colors ${
                  d.slug === deputy.slug
                    ? 'border-white/30 bg-[linear-gradient(135deg,#3B3B85,#236535)] text-white'
                    : 'border-white/12 bg-white/[0.05] text-slate-300 hover:border-white/30 hover:text-white'
                }`}
              >
                {d.shortName}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
