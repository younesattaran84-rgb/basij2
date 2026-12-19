import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  Images,
  MapPin,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { AmbientBrandBackground } from '../components/effects/AmbientBrandBackground';
import { ArchMediaFrame } from '../components/effects/ArchMediaFrame';
import { DeputyIcon } from '../components/layout/SocialIcons';
import type {
  CourseAnnouncement,
  CourseItem,
  CourseStory,
  Deputy,
  ViewRoute,
} from '../types/app';
import { formatJalaliDate, formatJalaliShort, toPersianDigits } from '../utils/persian';

interface CourseDetailViewProps {
  course: CourseItem;
  deputy?: Deputy;
  onNavigate: (next: ViewRoute) => void;
}

type CourseTab = 'about' | 'announcements' | 'stories' | 'gallery';

export function CourseDetailView({ course, deputy, onNavigate }: CourseDetailViewProps) {
  const [tab, setTab] = useState<CourseTab>('about');
  const [activeNotice, setActiveNotice] = useState<CourseAnnouncement | null>(null);
  const [activeStory, setActiveStory] = useState<CourseStory | null>(null);

  const isOpen = course.status === 'باز';
  const accent = deputy?.accentColor ?? '#3B3B85';
  const secondary = deputy?.secondaryColor ?? '#236535';

  // Sensible structured fallbacks so every single course renders a complete rich page
  const objectives = useMemo(
    () =>
      course.objectives ?? [
        'ارتقای دانش کاربردی و مهارت‌های عملی متناسب با نیازهای واقعی دانشجومعلمان',
        'هم‌افزایی و شبکه‌سازی تخصصی میان دانشجویان پردیس‌ها و مراکز استان اصفهان',
        'تولید خروجی‌های ملموس، پروژه‌محور و قابل ارائه در فضاهای آموزشی و دانشگاهی',
      ],
    [course.objectives],
  );

  const syllabus = useMemo(
    () =>
      course.syllabus ?? [
        {
          title: 'بخش اول: معارفه و مبانی نظری',
          detail: 'آشنایی با چارچوب دوره، انتظارات و ترسیم مسیر یادگیری گام‌به‌گام.',
          duration: '۱ جلسه',
        },
        {
          title: 'بخش دوم: کارگاه‌های تخصصی و مهارتی',
          detail: 'آموزش عملی سرفصل‌های اصلی به همراه بررسی مثال‌های عینی و مسئله‌محور.',
          duration: '۲ تا ۴ جلسه',
        },
        {
          title: 'بخش سوم: تمرین گروهی و جمع‌بندی نهایی',
          detail: 'ارائه خروجی شرکت‌کنندگان، دریافت بازخورد منتورها و معرفی آثار برگزیده.',
          duration: 'نشست پایانی',
        },
      ],
    [course.syllabus],
  );

  const announcements = useMemo<CourseAnnouncement[]>(
    () =>
      course.announcements ?? [
        {
          id: `${course.id}-a1`,
          title: `اطلاعیه برنامه برگزاری «${course.title}»`,
          dateISO: new Date().toISOString(),
          important: true,
          body: `این دوره در ${course.campus} به‌صورت ${course.mode} (${course.dateLabel}) برگزار می‌شود. جزئیات تکمیلی زمان‌بندی و مکان کلاس‌ها پس از تکمیل ثبت‌نام از طریق کانال رسمی در ایتا و بله اعلام می‌گردد.`,
        },
      ],
    [course],
  );

  const stories = useMemo<CourseStory[]>(
    () =>
      course.stories ?? [
        {
          id: `${course.id}-s1`,
          title: 'تجربه‌ای متفاوت از یادگیری عملی و کار تیمی',
          author: 'راوی شرکت‌کننده (قالب نمایشی)',
          role: deputy?.shortName ?? 'بسیج دانشجویی استان اصفهان',
          tag: 'روایت دوره',
          excerpt: `مروری کوتاه بر دستاوردهای شرکت‌کنندگان در دوره‌های قبلی ${course.title} و فضای تعاملی کارگاه‌ها.`,
          body: [
            'شرکت در کارگاه‌های عملی و تعاملی این دوره فرصت مناسبی بود تا مفاهیم نظری دانشگاه در کنار پروژه‌های واقعی محک بخورند.',
            'بخش‌های گفت‌وگو و هم‌اندیشی گروهی با حضور اساتید و منتورها، نگاه تازه‌ای به مسیر حرفه‌ای و تشکیلاتی دانشجومعلمان بخشید.',
          ],
        },
      ],
    [course, deputy],
  );

  const galleryTags = useMemo(
    () =>
      course.galleryTags ?? [
        `محل تصویر ${course.title} / ۱۶:۹`,
        'محل تصویر فضای کارگاه / ۱۶:۹',
        'محل تصویر جمعی شرکت‌کنندگان / ۱۶:۹',
      ],
    [course],
  );

  const tabs: Array<{ id: CourseTab; label: string; icon: typeof BookOpen; count?: number }> = [
    { id: 'about', label: 'معرفی و سرفصل‌ها', icon: BookOpen },
    { id: 'announcements', label: 'اطلاعیه‌های دوره', icon: Bell, count: announcements.length },
    { id: 'stories', label: 'داستان‌ها و روایت‌ها', icon: Sparkles, count: stories.length },
    { id: 'gallery', label: 'گزارش و مستندات', icon: Images, count: galleryTags.length },
  ];

  return (
    <div className="min-h-[82vh] bg-transparent pb-24 lg:pb-12">
      {/* Architectural Course Hero */}
      <section className="relative overflow-hidden border-b border-white/10 py-10 sm:py-14 lg:py-20">
        <AmbientBrandBackground />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-1/4 h-[380px] w-[380px] rounded-full opacity-25"
          style={{
            background: `radial-gradient(circle, ${accent} 0%, transparent 70%)`,
            filter: 'blur(90px)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 xl:pl-24">
          {deputy && (
            <div className="mb-6 flex flex-wrap items-center gap-3 text-xs sm:text-[13px]">
              <button
                type="button"
                onClick={() => onNavigate({ name: 'deputy', slug: deputy.slug })}
                className="inline-flex items-center gap-1.5 font-medium text-slate-300 transition-colors hover:text-white"
              >
                <ArrowRight className="h-4 w-4" />
                <span>بازگشت به {deputy.name}</span>
              </button>
            </div>
          )}

          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7 space-y-4 sm:space-y-5">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                {deputy && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-semibold text-slate-200">
                    <DeputyIcon iconKey={deputy.iconKey} className="h-3.5 w-3.5" />
                    <span>{deputy.shortName}</span>
                  </span>
                )}
                {course.isFlagship && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34D399]/40 bg-[#236535]/35 px-3 py-1 font-bold text-[#6EE7B7]">
                    <Sparkles className="h-3 w-3" />
                    <span>دوره شاخص</span>
                  </span>
                )}
                <span
                  className={`rounded-full border px-3 py-1 font-bold ${
                    isOpen
                      ? 'border-[#34D399]/35 bg-[#34D399]/10 text-[#34D399]'
                      : course.status === 'تکمیل ظرفیت'
                        ? 'border-[#F87171]/35 bg-[#F87171]/10 text-[#F87171]'
                        : 'border-[#7C82F8]/35 bg-[#7C82F8]/10 text-[#7C82F8]'
                  }`}
                >
                  {isOpen ? 'در حال ثبت‌نام' : course.status}
                </span>
              </div>

              <h1 className="text-2xl font-black leading-[1.35] text-white sm:text-3xl lg:text-[2.6rem]">
                {course.title}
              </h1>

              <p className="max-w-2xl text-sm leading-[1.9] text-slate-300 sm:text-[15.5px]">
                {course.subtitle ?? course.summary}
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 border-y border-white/10 py-4 text-xs text-slate-300 sm:text-[13px]">
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#57D9E4]" />
                  <span>{course.campus}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#D5BC91]" />
                  <span>{course.dateLabel} · {course.sessions}</span>
                </span>
                {course.instructor && (
                  <span className="inline-flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-[#34D399]" />
                    <span>{course.instructor}</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {isOpen && course.linkedFormId ? (
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'forms', formId: course.linkedFormId })}
                    className="kinetic-sheen-btn group inline-flex h-11 items-center gap-2 rounded-xl bg-[linear-gradient(135deg,#3B3B85_0%,#236535_100%)] px-6 text-xs font-bold text-white shadow-[0_14px_34px_-14px_rgba(35,101,53,0.65)] transition-transform hover:-translate-y-0.5 sm:text-sm"
                  >
                    <span>ثبت‌نام در این دوره</span>
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex h-11 items-center rounded-xl border border-white/12 bg-white/[0.04] px-6 text-xs font-semibold text-slate-400 cursor-not-allowed sm:text-sm"
                  >
                    {course.status === 'تکمیل ظرفیت' ? 'ظرفیت تکمیل شده' : 'زمان ثبت‌نام اعلام می‌شود'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setTab('announcements')}
                  className="liquid-glass-card inline-flex h-11 items-center gap-2 rounded-xl px-5 text-xs font-semibold text-slate-200 transition-colors hover:border-white/30 hover:text-white sm:text-sm"
                >
                  <Bell className="h-4 w-4 text-[#D5BC91]" />
                  <span>مشاهده اطلاعیه‌ها</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="liquid-glass-card overflow-hidden rounded-3xl p-3 sm:p-4">
                <ArchMediaFrame
                  label={galleryTags[0]}
                  caption={course.isFlagship ? 'تصویر شاخص دوره آرما' : 'قالب تصویر اختصاصی دوره'}
                  accent={accent}
                  secondary={secondary}
                  className="h-[200px] w-full sm:h-[260px]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Animated layoutId Tab Bar */}
      <div className="liquid-glass-nav sticky top-[58px] z-20 sm:top-[64px]">
        <div className="mx-auto flex max-w-[1380px] items-center gap-1 overflow-x-auto no-scrollbar px-4 sm:gap-2 sm:px-6 lg:px-8 xl:pl-24">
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
                {typeof t.count === 'number' && (
                  <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                    ({toPersianDigits(t.count)})
                  </span>
                )}
                {active && (
                  <motion.span
                    layoutId="courseDetailTabUnderline"
                    className="absolute right-0 bottom-0 left-0 h-[2.5px] rounded-full bg-[linear-gradient(270deg,#7C82F8,#34D399)]"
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
          {tab === 'about' && (
            <motion.div
              key="about"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid gap-8 lg:grid-cols-12 lg:gap-10"
            >
              <div className="space-y-6 lg:col-span-7">
                <div className="liquid-glass-card rounded-2xl p-5 sm:p-7">
                  <h2 className="text-lg font-extrabold text-white sm:text-xl">درباره دوره و چشم‌انداز</h2>
                  <p className="mt-3 text-sm leading-[1.95] text-slate-300 sm:text-[15px]">
                    {course.description ?? course.summary}
                  </p>
                </div>

                <div className="liquid-glass-card rounded-2xl p-5 sm:p-7">
                  <h2 className="text-lg font-extrabold text-white sm:text-xl">اهداف و دستاوردها</h2>
                  <ul className="mt-4 space-y-3">
                    {objectives.map((obj, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm leading-[1.85] text-slate-200">
                        <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#34D399]" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-4 lg:col-span-5">
                <h2 className="text-lg font-extrabold text-white sm:text-xl">سرفصل‌ها و کارگاه‌ها</h2>
                <div className="space-y-3">
                  {syllabus.map((mod, i) => (
                    <div
                      key={i}
                      className="liquid-glass-card rounded-2xl p-4 transition-colors hover:border-white/25 sm:p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11.5px] font-bold text-[#7C82F8] tabular-nums">
                          ماژول {toPersianDigits(`0${i + 1}`)}
                        </span>
                        <span className="text-[11px] text-[#D5BC91]">{mod.duration}</span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold text-white sm:text-[15px]">
                        {mod.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-[1.8] text-slate-300 sm:text-[13px]">
                        {mod.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {tab === 'announcements' && (
            <motion.div
              key="announcements"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              {announcements.map((item) => (
                <article
                  key={item.id}
                  onClick={() => setActiveNotice(item)}
                  className="liquid-glass-card cursor-pointer rounded-2xl p-5 transition-all hover:border-white/28 hover:bg-white/[0.07] sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      {item.important && (
                        <span className="inline-flex items-center gap-1 font-bold text-[#F87171]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#F87171]" />
                          مهم
                        </span>
                      )}
                      <span className="text-slate-400 tabular-nums">
                        {formatJalaliDate(item.dateISO)}
                      </span>
                    </div>
                    <span className="font-semibold text-[#7C82F8]">مطالعه اطلاعیه ←</span>
                  </div>
                  <h3 className="mt-2.5 text-base font-extrabold text-white sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-[1.85] text-slate-300 sm:text-sm">
                    {item.body}
                  </p>
                </article>
              ))}
            </motion.div>
          )}

          {tab === 'stories' && (
            <motion.div
              key="stories"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
            >
              {stories.map((story) => (
                <article
                  key={story.id}
                  onClick={() => setActiveStory(story)}
                  className="liquid-glass-card border-beam-card flex cursor-pointer flex-col rounded-2xl p-5 transition-all hover:-translate-y-1 hover:border-white/28 sm:p-6"
                >
                  <span className="text-[11.5px] font-bold text-[#57D9E4]">{story.tag}</span>
                  <h3 className="mt-2.5 text-base font-extrabold leading-[1.55] text-white">
                    {story.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-[1.85] text-slate-300 sm:text-[13.5px]">
                    {story.excerpt}
                  </p>
                  <div className="mt-auto border-t border-white/10 pt-4 text-xs">
                    <div className="font-bold text-white">{story.author}</div>
                    <div className="mt-0.5 text-[11px] text-slate-400">{story.role}</div>
                  </div>
                </article>
              ))}
            </motion.div>
          )}

          {tab === 'gallery' && (
            <motion.div
              key="gallery"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid gap-5 sm:grid-cols-2"
            >
              {galleryTags.map((tag, i) => (
                <div key={i} className="liquid-glass-card overflow-hidden rounded-2xl p-3 sm:p-4">
                  <ArchMediaFrame
                    label={tag}
                    caption="آماده جایگزینی با تصویر مستند دوره"
                    accent={accent}
                    secondary={secondary}
                    className="h-[190px] w-full sm:h-[240px]"
                  />
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Announcement Reader Modal */}
      <AnimatePresence>
        {activeNotice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveNotice(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060C]/78 px-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-3xl border border-white/15 bg-[#0B0E18]/96 p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold text-[#D5BC91] tabular-nums">
                    {formatJalaliShort(activeNotice.dateISO)}
                  </span>
                  <h3 className="mt-1.5 text-lg font-black text-white sm:text-xl">
                    {activeNotice.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNotice(null)}
                  aria-label="بستن"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-5 text-sm leading-[2] text-slate-200 sm:text-[15px]">
                {activeNotice.body}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Story Reader Modal */}
      <AnimatePresence>
        {activeStory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveStory(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060C]/78 px-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0B0E18]/96 p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <span className="text-xs font-bold text-[#57D9E4]">{activeStory.tag}</span>
                  <h3 className="mt-1.5 text-lg font-black text-white sm:text-xl">
                    {activeStory.title}
                  </h3>
                  <div className="mt-1.5 text-xs text-slate-400">
                    {activeStory.author} · {activeStory.role}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveStory(null)}
                  aria-label="بستن"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-5 space-y-4 text-sm leading-[2] text-slate-200 sm:text-[15px]">
                {activeStory.body.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
