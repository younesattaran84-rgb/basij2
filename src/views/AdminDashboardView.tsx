import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BarChart3,
  ClipboardList,
  Download,
  Edit3,
  Eye,
  Inbox,
  Layers,
  LayoutDashboard,
  Menu,
  Newspaper,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { type ComponentType, useMemo, useState } from 'react';
import { AnimatedCounter } from '../components/effects/ScrollReveal';
import { BrandLogo } from '../components/layout/SocialIcons';
import { TulipEmblem } from '../components/ornaments/DeputyEmblems';
import { CAMPUS_OPTIONS, WEEKLY_ACTIVITY_DATA } from '../data/mockData';
import type {
  AdminTab,
  CongressMemorial,
  CourseItem,
  Deputy,
  DeputySlug,
  DynamicForm,
  FieldType,
  FormField,
  FormKind,
  MartyrProfile,
  NewsCategory,
  NewsItem,
  SubmissionRecord,
  ViewRoute,
} from '../types/app';
import {
  buildCsvDocument,
  computePortalFormStatus,
  formatJalaliShort,
  relativeIsoDays,
  toPersianDigits,
} from '../utils/persian';

interface AdminDashboardViewProps {
  initialTab?: AdminTab;
  news: NewsItem[];
  deputies: Deputy[];
  courses: CourseItem[];
  martyrs: MartyrProfile[];
  memorials: CongressMemorial[];
  forms: DynamicForm[];
  submissions: SubmissionRecord[];
  onUpdateNews: (items: NewsItem[]) => void;
  onUpdateCourses: (items: CourseItem[]) => void;
  onUpdateMartyrs: (items: MartyrProfile[]) => void;
  onUpdateMemorials: (items: CongressMemorial[]) => void;
  onPublishForm: (form: DynamicForm) => void;
  onToggleFormStatus: (formId: string) => void;
  onUpdateSubmissionStatus: (id: string, status: 'تایید شده' | 'در انتظار بررسی') => void;
  onNavigate: (next: ViewRoute) => void;
}

const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  text: 'متن کوتاه',
  textarea: 'تشریحی',
  single: 'تک‌انتخابی',
  multi: 'چندانتخابی',
  rating: 'امتیازدهی (۱ تا ۵)',
  file: 'آپلود فایل',
};

/**
 * 100% Unified Dark Obsidian Glass Admin Workspace.
 * Every tab, table, chart, input, modal, and drawer matches the dark Login & public portal theme.
 */
export function AdminDashboardView({
  initialTab = 'dashboard',
  news,
  deputies,
  courses,
  martyrs,
  memorials,
  forms,
  submissions,
  onUpdateNews,
  onUpdateCourses,
  onUpdateMartyrs,
  onUpdateMemorials,
  onPublishForm,
  onToggleFormStatus,
  onUpdateSubmissionStatus,
  onNavigate,
}: AdminDashboardViewProps) {
  const [entered, setEntered] = useState(false);
  const [tab, setTab] = useState<AdminTab>(initialTab);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // News Modal state
  const [newsModalOpen, setNewsModalOpen] = useState(false);
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [newsTitle, setNewsTitle] = useState('');
  const [newsExcerpt, setNewsExcerpt] = useState('');
  const [newsCategory, setNewsCategory] = useState<NewsCategory>('اخبار تشکیلاتی');
  const [newsDeputy, setNewsDeputy] = useState<DeputySlug>('media');
  const [newsUrgent, setNewsUrgent] = useState(false);
  const [newsFilter, setNewsFilter] = useState<string>('all');

  // Course add state
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDeputy, setCourseDeputy] = useState<DeputySlug>('media');
  const [courseCampus, setCourseCampus] = useState(CAMPUS_OPTIONS[0]);
  const [courseMode, setCourseMode] = useState<CourseItem['mode']>('حضوری');

  // Congress & Martyrs management state
  const [martyrName, setMartyrName] = useState('');
  const [martyrCampus, setMartyrCampus] = useState(CAMPUS_OPTIONS[0]);
  const [martyrCity, setMartyrCity] = useState('اصفهان');
  const [martyrDate, setMartyrDate] = useState('');
  const [martyrShortBio, setMartyrShortBio] = useState('');
  const [memorialTitle, setMemorialTitle] = useState('');
  const [memorialDate, setMemorialDate] = useState('');
  const [memorialLocation, setMemorialLocation] = useState('تالار شهید باهنر اصفهان');
  const [memorialStatus, setMemorialStatus] = useState<CongressMemorial['status']>('پیش‌رو');
  const [memorialSummary, setMemorialSummary] = useState('');

  // Dynamic Form Builder state
  const [builderTitle, setBuilderTitle] = useState('');
  const [builderSubtitle, setBuilderSubtitle] = useState('');
  const [builderKind, setBuilderKind] = useState<FormKind>('registration');
  const [builderDeputy, setBuilderDeputy] = useState<DeputySlug>('media');
  const [builderDeadlineDays, setBuilderDeadlineDays] = useState(14);
  const [builderActive, setBuilderActive] = useState(true);
  const [builderFields, setBuilderFields] = useState<FormField[]>([
    { id: 'fullName', label: 'نام و نام خانوادگی', type: 'text', required: true, placeholder: 'نام کامل', step: 1 },
    { id: 'campus', label: 'پردیس یا مرکز', type: 'single', required: true, options: CAMPUS_OPTIONS.slice(0, 4), step: 1 },
  ]);
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<FieldType>('text');
  const [newFieldOptions, setNewFieldOptions] = useState('');
  const [newFieldRequired, setNewFieldRequired] = useState(true);

  // Responses state
  const [selectedFormFilter, setSelectedFormFilter] = useState<string>('all');
  const [drawerSubmission, setDrawerSubmission] = useState<SubmissionRecord | null>(null);
  const [hoveredChartIdx, setHoveredChartIdx] = useState<number | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const openFormsCount = useMemo(
    () => forms.filter((f) => computePortalFormStatus(f) === 'باز').length,
    [forms],
  );

  const filteredAdminNews = useMemo(() => {
    if (newsFilter === 'all') return news;
    return news.filter((n) => n.category === newsFilter);
  }, [news, newsFilter]);

  const filteredSubmissions = useMemo(() => {
    if (selectedFormFilter === 'all') return submissions;
    return submissions.filter((s) => s.formId === selectedFormFilter);
  }, [submissions, selectedFormFilter]);

  /* ---------------- Dark Obsidian Demo Login ---------------- */
  if (!entered) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12 pb-24 text-white lg:pb-12 lg:pl-20">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="liquid-glass-dark relative z-10 w-full max-w-md rounded-3xl p-8 shadow-[0_34px_90px_-30px_rgba(0,0,0,0.85)] sm:p-10"
        >
          <div
            aria-hidden="true"
            className="mx-auto mb-6 h-[2px] w-20 bg-[linear-gradient(270deg,#7C82F8,#34D399,#F87171)]"
          />

          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.94] p-2.5">
              <BrandLogo
                alt="لوگوی بسیج دانشجویی دانشگاه فرهنگیان استان اصفهان"
                className="h-full w-auto object-contain"
              />
            </div>
            <h1 className="mt-5 text-[1.45rem] font-black text-white">قالب پنل مدیریت</h1>
            <p className="mt-1.5 text-[13px] leading-[1.8] text-slate-300">
              بسیج دانشجویی دانشگاه فرهنگیان استان اصفهان — این بخش برای بررسی رابط مدیریت و فرم‌ساز پویا طراحی شده و نیازی به وارد کردن رمز عبور ندارد.
            </p>
          </div>

          <div className="mt-7 space-y-3">
            <div className="rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-[12.5px] text-slate-400">
              شناسه مدیر: <span className="text-slate-100">demo-admin (حالت نمایشی)</span>
            </div>
            <div className="rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-[12.5px] text-slate-400">
              دسترسی: <span className="text-slate-100">بدون نیاز به احراز هویت واقعی</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEntered(true)}
            className="kinetic-sheen-btn mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#3B3B85_0%,#236535_100%)] text-[14px] font-bold text-white shadow-[0_16px_36px_-14px_rgba(35,101,53,0.65)] transition-transform hover:-translate-y-0.5"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>ورود آزمایشی به پنل مدیریت</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ name: 'home' })}
            className="mt-3 inline-flex h-10 w-full items-center justify-center gap-1.5 text-[12.5px] font-medium text-slate-400 transition-colors hover:text-white"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>بازگشت به نمای عمومی سایت</span>
          </button>
        </motion.div>
      </div>
    );
  }

  /* ---------------- News CRUD Handlers ---------------- */
  const openCreateNews = () => {
    setEditingNewsId(null);
    setNewsTitle('');
    setNewsExcerpt('');
    setNewsCategory('اخبار تشکیلاتی');
    setNewsDeputy('media');
    setNewsUrgent(false);
    setNewsModalOpen(true);
  };

  const openEditNews = (item: NewsItem) => {
    setEditingNewsId(item.id);
    setNewsTitle(item.title);
    setNewsExcerpt(item.excerpt);
    setNewsCategory(item.category);
    setNewsDeputy(item.deputySlug);
    setNewsUrgent(Boolean(item.urgent));
    setNewsModalOpen(true);
  };

  const saveNewsItem = () => {
    if (!newsTitle.trim()) return;
    if (editingNewsId) {
      onUpdateNews(
        news.map((n) =>
          n.id === editingNewsId
            ? { ...n, title: newsTitle.trim(), excerpt: newsExcerpt.trim() || n.excerpt, category: newsCategory, deputySlug: newsDeputy, urgent: newsUrgent }
            : n,
        ),
      );
      notify('مطلب با موفقیت ویرایش شد.');
    } else {
      const created: NewsItem = {
        id: `n-${Date.now()}`,
        title: newsTitle.trim(),
        excerpt: newsExcerpt.trim() || 'خلاصه خبر ثبت‌شده از طریق پنل مدیریت نمایشی.',
        body: [newsExcerpt.trim() || 'متن کامل این مطلب پس از اتصال به بک‌اند در دسترس خواهد بود.'],
        category: newsCategory,
        deputySlug: newsDeputy,
        dateISO: new Date().toISOString(),
        readMinutes: 3,
        urgent: newsUrgent,
        aspectTag: 'محل تصویر گزارش / ۱۶:۹',
        importance: newsUrgent ? 95 : 75,
      };
      onUpdateNews([created, ...news]);
      notify('خبر جدید در همین نشست منتشر شد.');
    }
    setNewsModalOpen(false);
  };

  /* ---------------- Course Handler ---------------- */
  const addCourse = () => {
    if (!courseTitle.trim()) return;
    const item: CourseItem = {
      id: `c-${Date.now()}`,
      title: courseTitle.trim(),
      deputySlug: courseDeputy,
      campus: courseCampus,
      mode: courseMode,
      dateLabel: 'به‌زودی',
      sessions: '۴ جلسه کارگاهی',
      status: 'باز',
      summary: 'دوره افزوده‌شده از پنل مدیریت نمایشی.',
    };
    onUpdateCourses([item, ...courses]);
    setCourseTitle('');
    notify('دوره جدید به معاونت مربوطه افزوده شد.');
  };

  /* ---------------- Congress & Martyrs Handlers ---------------- */
  const addMartyr = () => {
    if (!martyrName.trim()) return;
    const item: MartyrProfile = {
      id: `m-${Date.now()}`,
      fullName: martyrName.trim(),
      title: 'شهید دانشجومعلم',
      campus: martyrCampus,
      city: martyrCity.trim() || 'اصفهان',
      birthYear: 'نامشخص',
      martyrdomDate: martyrDate.trim() || 'در حال تکمیل',
      martyrdomLocation: martyrCity.trim() || 'اصفهان',
      shortBio: martyrShortBio.trim() || 'اطلاعات زندگینامه این شهید والامقام از پنل دبیرخانه ویژه ثبت شده و در حال تکمیل است.',
      biography: [
        martyrShortBio.trim() || 'اطلاعات تفصیلی زندگینامه این شهید دانشجومعلم به‌زودی توسط دبیرخانه ویژه کنگره شهدا تکمیل خواهد شد.',
      ],
      quotes: [],
      memories: [],
      galleryTags: ['تصویر یادمان شهید'],
    };
    onUpdateMartyrs([item, ...martyrs]);
    setMartyrName('');
    setMartyrDate('');
    setMartyrShortBio('');
    notify('نام شهید جدید در گالری کنگره شهدا ثبت شد.');
  };

  const deleteMartyr = (id: string) => {
    onUpdateMartyrs(martyrs.filter((m) => m.id !== id));
    notify('پرونده از فهرست نمایشی حذف شد.');
  };

  const addMemorial = () => {
    if (!memorialTitle.trim()) return;
    const item: CongressMemorial = {
      id: `mem-${Date.now()}`,
      title: memorialTitle.trim(),
      status: memorialStatus,
      dateLabel: memorialDate.trim() || 'به‌زودی',
      location: memorialLocation.trim() || 'پردیس مرکزی اصفهان',
      summary: memorialSummary.trim() || 'جزئیات کامل برنامه از طریق دبیرخانه ویژه کنگره شهدا اطلاع‌رسانی می‌شود.',
      highlights: ['ثبت‌شده از پنل مدیریت'],
      aspectTag: 'یادواره کنگره شهدا',
    };
    onUpdateMemorials([item, ...memorials]);
    setMemorialTitle('');
    setMemorialDate('');
    setMemorialSummary('');
    notify('یادواره یا اجلاسیه جدید به کنگره شهدا افزوده شد.');
  };

  const toggleMemorialStatus = (id: string) => {
    onUpdateMemorials(
      memorials.map((m) =>
        m.id === id ? { ...m, status: m.status === 'پیش‌رو' ? 'برگزار شده' : 'پیش‌رو' } : m,
      ),
    );
    notify('وضعیت یادواره به‌روزرسانی شد.');
  };

  const deleteMemorial = (id: string) => {
    onUpdateMemorials(memorials.filter((m) => m.id !== id));
    notify('یادواره از فهرست نمایشی حذف شد.');
  };

  /* ---------------- Dynamic Form Builder Handlers ---------------- */
  const addBuilderField = () => {
    if (!newFieldLabel.trim()) return;
    const id = `q_${Date.now()}`;
    const opts =
      newFieldType === 'single' || newFieldType === 'multi'
        ? newFieldOptions
            .split('،')
            .flatMap((s) => s.split(','))
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined;

    setBuilderFields((prev) => [
      ...prev,
      {
        id,
        label: newFieldLabel.trim(),
        type: newFieldType,
        required: newFieldRequired,
        options: opts && opts.length > 0 ? opts : newFieldType === 'single' || newFieldType === 'multi' ? ['گزینه اول', 'گزینه دوم'] : undefined,
        step: Math.max(1, Math.ceil((prev.length + 1) / 2)),
      },
    ]);
    setNewFieldLabel('');
    setNewFieldOptions('');
  };

  const moveField = (idx: number, delta: number) => {
    setBuilderFields((prev) => {
      const target = idx + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy.map((f, i) => ({ ...f, step: Math.max(1, Math.ceil((i + 1) / 2)) }));
    });
  };

  const publishBuiltForm = () => {
    if (!builderTitle.trim()) {
      notify('لطفاً عنوان فرم را وارد کنید.');
      return;
    }
    if (builderFields.length === 0) {
      notify('حداقل یک سوال به فرم اضافه کنید.');
      return;
    }
    const created: DynamicForm = {
      id: `f-custom-${Date.now()}`,
      title: builderTitle.trim(),
      subtitle: builderSubtitle.trim() || 'فرم ساخته‌شده از طریق فرم‌ساز پویا پنل مدیریت',
      kind: builderKind,
      deputySlug: builderDeputy,
      deadlineISO: relativeIsoDays(Math.max(1, builderDeadlineDays)),
      statusOverride: builderActive ? 'active' : 'ended',
      registeredCount: 0,
      estimatedMinutes: Math.max(1, Math.ceil(builderFields.length / 2)),
      anonymous: builderKind === 'survey',
      fields: builderFields.map((f, i) => ({ ...f, step: Math.max(1, Math.ceil((i + 1) / 2)) })),
    };
    onPublishForm(created);
    setBuilderTitle('');
    setBuilderSubtitle('');
    notify('فرم جدید منتشر شد و اکنون در سامانه فرم‌های عمومی فعال است.');
  };

  /* ---------------- CSV Export ---------------- */
  const handleExportCsv = () => {
    const headers = ['کد رهگیری', 'فرم', 'نام / برچسب', 'پردیس', 'وضعیت', 'تاریخ ثبت'];
    const rows = filteredSubmissions.map((s) => {
      const formTitle = forms.find((f) => f.id === s.formId)?.title ?? s.formId;
      return [s.trackingCode, formTitle, s.respondentLabel, s.campus, s.status, formatJalaliShort(s.submittedAtISO)];
    });
    const csv = buildCsvDocument(headers, rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'basij-isfahan-submissions-demo.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify('فایل خروجی اکسل (CSV) آماده دانلود شد.');
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: ComponentType<{ className?: string }> }> = [
    { id: 'dashboard', label: 'پیشخوان مدیریت', icon: LayoutDashboard },
    { id: 'news', label: 'مدیریت اخبار و اطلاعیه‌ها', icon: Newspaper },
    { id: 'deputies', label: 'معاونت‌ها و دوره‌ها', icon: Layers },
    { id: 'congress', label: 'مدیریت کنگره شهدا و شهدا', icon: TulipEmblem },
    { id: 'forms', label: 'فرم‌ساز پویا', icon: ClipboardList },
    { id: 'responses', label: 'پاسخ‌ها و ثبت‌نامی‌ها', icon: Inbox },
  ];

  const activeNavLabel = navItems.find((n) => n.id === tab)?.label ?? 'پیشخوان';

  /* SVG Chart Computations */
  const maxWeekly = Math.max(...WEEKLY_ACTIVITY_DATA.map((d) => d.count));
  const chartPoints = WEEKLY_ACTIVITY_DATA.map((d, i) => {
    const x = 40 + i * (520 / (WEEKLY_ACTIVITY_DATA.length - 1));
    const y = 170 - (d.count / maxWeekly) * 130;
    return { x, y, ...d };
  });
  const linePath = chartPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${chartPoints[chartPoints.length - 1].x} 190 L ${chartPoints[0].x} 190 Z`;

  return (
    <div className="relative flex min-h-screen bg-transparent text-[#F8FAFC]">
      {/* Right Dark Frosted Glass Sidebar (Desktop) */}
      <aside className="relative z-20 hidden w-[272px] shrink-0 flex-col border-l border-white/12 bg-[#0B0E18]/65 text-white backdrop-blur-2xl lg:flex">
        <div className="flex items-center gap-3 border-b border-white/10 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.94] p-1.5">
            <BrandLogo alt="لوگو" className="h-full w-auto object-contain" />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[13.5px] font-extrabold text-white">پنل مدیریت دمو</div>
            <div className="truncate text-[11px] text-slate-400">بسیج دانشجویی اصفهان</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-[13.5px] font-medium transition-all ${
                  active
                    ? 'border-white/20 bg-[linear-gradient(135deg,rgba(59,59,133,0.85),rgba(35,101,53,0.72))] text-white font-bold shadow-sm'
                    : 'border-transparent text-slate-300 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-2">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'forms' })}
            className="flex w-full items-center justify-between rounded-xl border border-white/12 bg-white/[0.05] px-3.5 py-2.5 text-[12.5px] font-medium text-slate-200 hover:bg-white/[0.10] hover:text-white"
          >
            <span>مشاهده سامانه فرم‌ها</span>
            <Eye className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'home' })}
            className="flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-[12.5px] text-slate-400 hover:text-white"
          >
            <span>بازگشت به سایت</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden"
          >
            <motion.aside
              initial={{ x: 280 }}
              animate={{ x: 0 }}
              exit={{ x: 280 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="mr-0 flex h-full w-[268px] flex-col border-l border-white/12 bg-[#0B0E18]/96 p-4 text-white backdrop-blur-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="text-sm font-bold">منوی مدیریت</span>
                <button type="button" onClick={() => setSidebarOpen(false)} aria-label="بستن منو" className="text-slate-300 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-4 flex-1 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setTab(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] ${
                        tab === item.id ? 'bg-[linear-gradient(135deg,#3B3B85,#236535)] font-bold text-white' : 'text-slate-300 hover:bg-white/[0.06]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area (lg:pl-20 clears left floating frosted-glass rail) */}
      <div className="relative z-10 flex flex-1 flex-col min-w-0 lg:pl-20">
        {/* Slim Dark Frosted Glass Top Bar */}
        <header className="liquid-glass-nav sticky top-0 z-20 flex items-center justify-between gap-4 px-4 py-3.5 sm:px-7">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="باز کردن منوی مدیریت"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-white lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="truncate text-[13.5px] text-slate-400">
              <span>مدیریت</span>
              <span className="mx-2">/</span>
              <span className="font-bold text-white">{activeNavLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ name: 'home' })}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 text-[12.5px] font-semibold text-white hover:bg-white hover:text-[#070911] transition-colors whitespace-nowrap"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>بازگشت به نمای عمومی سایت</span>
          </button>
        </header>

        {/* Body (pb-24 clears bottom floating frosted-glass dock on mobile/tablet) */}
        <main className="flex-1 p-4 pb-24 sm:p-7 sm:pb-24 lg:pb-7 space-y-6">
          {/* Toast */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="fixed top-20 left-6 z-50 rounded-xl border border-white/20 bg-[#0B0E18]/92 px-4 py-3 text-[13px] font-semibold text-white shadow-2xl backdrop-blur-2xl"
              >
                {toast}
              </motion.div>
            )}
          </AnimatePresence>

          {/* 1. DASHBOARD */}
          {tab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: 'ثبت‌نام‌ها و پاسخ‌ها',
                    value: submissions.length,
                    gradient: 'linear-gradient(90deg, #3B3B85, #7C82F8)',
                    accent: '#7C82F8',
                  },
                  {
                    label: 'فرم‌های فعال عمومی',
                    value: openFormsCount,
                    gradient: 'linear-gradient(90deg, #236535, #34D399)',
                    accent: '#34D399',
                  },
                  {
                    label: 'اخبار و بیانیه‌ها',
                    value: news.length,
                    gradient: 'linear-gradient(90deg, #E1211C, #F87171)',
                    accent: '#F87171',
                  },
                  {
                    label: 'دوره‌های آموزشی',
                    value: courses.length,
                    gradient: 'linear-gradient(90deg, #7C82F8, #34D399, #F87171)',
                    accent: '#57D9E4',
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="liquid-glass-card overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:border-white/25"
                  >
                    <div
                      className="h-[3px] w-full"
                      style={{ background: stat.gradient }}
                    />
                    <div className="p-5">
                      <div className="text-[12.5px] font-medium text-slate-400">{stat.label}</div>
                      <div
                        className="mt-2 text-[2.1rem] font-black"
                        style={{ color: stat.accent }}
                      >
                        <AnimatedCounter value={stat.value} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 xl:grid-cols-12">
                {/* Dark Obsidian Weekly Activity Chart */}
                <div className="liquid-glass-card xl:col-span-7 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-[15.5px] font-extrabold text-white">روند هفتگی ثبت‌نام‌ها</h2>
                      <p className="text-[12px] text-slate-400">داده‌های نمایشی هفته جاری (برای جزئیات روی نقاط بروید)</p>
                    </div>
                    <BarChart3 className="h-5 w-5 text-[#7C82F8]" />
                  </div>

                  <div className="relative">
                    <svg
                      viewBox="0 0 600 220"
                      className="w-full h-[225px] overflow-visible"
                      role="img"
                      aria-label="نمودار هفتگی فعالیت"
                      onMouseLeave={() => setHoveredChartIdx(null)}
                    >
                      <defs>
                        <linearGradient id="adminAreaGrad" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#7C82F8" stopOpacity="0.32" />
                          <stop offset="50%" stopColor="#34D399" stopOpacity="0.18" />
                          <stop offset="100%" stopColor="#F87171" stopOpacity="0.04" />
                        </linearGradient>
                        <linearGradient id="adminLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#7C82F8" />
                          <stop offset="52%" stopColor="#34D399" />
                          <stop offset="100%" stopColor="#F87171" />
                        </linearGradient>
                      </defs>

                      {[50, 100, 150, 190].map((y) => (
                        <line key={y} x1="30" y1={y} x2="570" y2={y} stroke="rgba(255,255,255,0.09)" strokeDasharray="4 4" />
                      ))}

                      <motion.path
                        d={areaPath}
                        fill="url(#adminAreaGrad)"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.7 }}
                      />

                      <motion.path
                        d={linePath}
                        fill="none"
                        stroke="url(#adminLineGrad)"
                        strokeOpacity="0.28"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.95, ease: 'easeOut' }}
                      />

                      <motion.path
                        d={linePath}
                        fill="none"
                        stroke="url(#adminLineGrad)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.95, ease: 'easeOut' }}
                      />

                      {chartPoints.map((p, idx) => {
                        const isHovered = hoveredChartIdx === idx;
                        return (
                          <g
                            key={p.day}
                            onMouseEnter={() => setHoveredChartIdx(idx)}
                            className="cursor-pointer"
                          >
                            {isHovered && (
                              <line
                                x1={p.x}
                                y1={32}
                                x2={p.x}
                                y2={190}
                                stroke="rgba(255,255,255,0.28)"
                                strokeDasharray="3 3"
                              />
                            )}
                            <circle cx={p.x} cy={p.y} r="18" fill="transparent" />
                            <circle
                              cx={p.x}
                              cy={p.y}
                              r={isHovered ? 8 : 5}
                              fill={isHovered ? '#F87171' : '#34D399'}
                              stroke="#0B0E18"
                              strokeWidth="2.5"
                              style={{ transition: 'all 180ms ease' }}
                            />
                            <text
                              x={p.x}
                              y="212"
                              textAnchor="middle"
                              fontSize="11.5"
                              fontWeight={isHovered ? 700 : 500}
                              fill={isHovered ? '#FFFFFF' : '#94A3B8'}
                            >
                              {p.day}
                            </text>
                          </g>
                        );
                      })}

                      {hoveredChartIdx !== null && chartPoints[hoveredChartIdx] && (() => {
                        const hp = chartPoints[hoveredChartIdx];
                        const boxW = 96;
                        const boxX = Math.max(20, Math.min(580 - boxW, hp.x - boxW / 2));
                        const boxY = Math.max(6, hp.y - 46);
                        return (
                          <g pointerEvents="none">
                            <rect
                              x={boxX}
                              y={boxY}
                              width={boxW}
                              height="36"
                              rx="10"
                              fill="#0B0E18"
                              stroke="rgba(255,255,255,0.2)"
                              strokeWidth="1"
                            />
                            <text
                              x={boxX + boxW / 2}
                              y={boxY + 15}
                              textAnchor="middle"
                              fontSize="10"
                              fill="#D5BC91"
                            >
                              {hp.day}
                            </text>
                            <text
                              x={boxX + boxW / 2}
                              y={boxY + 29}
                              textAnchor="middle"
                              fontSize="12"
                              fontWeight="700"
                              fill="#FFFFFF"
                            >
                              {toPersianDigits(hp.count)} ثبت‌نام
                            </text>
                          </g>
                        );
                      })()}
                    </svg>
                  </div>
                </div>

                {/* Recent Submissions Feed */}
                <div className="liquid-glass-card xl:col-span-5 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-[15.5px] font-extrabold text-white">آخرین ثبت‌نامی‌ها</h2>
                    <button
                      type="button"
                      onClick={() => setTab('responses')}
                      className="text-[12px] font-semibold text-[#7C82F8] hover:text-white"
                    >
                      مشاهده همه
                    </button>
                  </div>
                  <div className="divide-y divide-white/10">
                    {submissions.slice(0, 5).map((sub) => (
                      <div key={sub.id} className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <div className="truncate text-[13px] font-bold text-white">
                            {sub.respondentLabel}
                          </div>
                          <div className="truncate text-[11.5px] text-slate-400">{sub.campus}</div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                            sub.status === 'تایید شده'
                              ? 'border-[#34D399]/30 bg-[#236535]/25 text-[#34D399]'
                              : 'border-[#F87171]/30 bg-[#E1211C]/20 text-[#F87171]'
                          }`}
                        >
                          {sub.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. NEWS MANAGEMENT */}
          {tab === 'news' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <select
                  value={newsFilter}
                  onChange={(e) => setNewsFilter(e.target.value)}
                  aria-label="فیلتر نوع مطلب"
                  className="obsidian-input h-10 rounded-xl px-3 text-[13px]"
                >
                  <option value="all">همه دسته‌ها</option>
                  <option value="اخبار تشکیلاتی">اخبار تشکیلاتی</option>
                  <option value="اطلاعیه‌ها">اطلاعیه‌ها</option>
                  <option value="بیانیه‌ها">بیانیه‌ها</option>
                  <option value="گزارش رویدادها">گزارش رویدادها</option>
                </select>

                <button
                  type="button"
                  onClick={openCreateNews}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-[linear-gradient(135deg,#3B3B85,#236535)] px-4 text-[13px] font-bold text-white hover:brightness-110"
                >
                  <Plus className="h-4 w-4" />
                  <span>انتشار خبر جدید</span>
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl liquid-glass-card">
                <table className="w-full min-w-[680px] text-right text-[13px]">
                  <thead className="border-b border-white/10 bg-white/[0.04] text-[12px] text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-semibold">عنوان</th>
                      <th className="px-4 py-3 font-semibold">معاونت</th>
                      <th className="px-4 py-3 font-semibold">دسته‌بندی</th>
                      <th className="px-4 py-3 font-semibold">تاریخ</th>
                      <th className="px-4 py-3 font-semibold">وضعیت</th>
                      <th className="px-4 py-3 font-semibold">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredAdminNews.map((item) => (
                      <tr key={item.id} className="hover:bg-white/[0.04] transition-colors">
                        <td className="px-4 py-3.5 font-semibold text-white">{item.title}</td>
                        <td className="px-4 py-3.5 text-slate-300">
                          {deputies.find((d) => d.slug === item.deputySlug)?.shortName}
                        </td>
                        <td className="px-4 py-3.5 text-slate-300">{item.category}</td>
                        <td className="px-4 py-3.5 text-slate-400 tabular-nums">{formatJalaliShort(item.dateISO)}</td>
                        <td className="px-4 py-3.5 font-bold text-[#34D399]">
                          {item.urgent ? 'فوری و منتشرشده' : 'منتشرشده'}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditNews(item)}
                              aria-label={`ویرایش ${item.title}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-[#7C82F8] hover:bg-[#3B3B85] hover:text-white transition-colors"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateNews(news.filter((n) => n.id !== item.id));
                                notify('مطلب حذف شد.');
                              }}
                              aria-label={`حذف ${item.title}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F87171]/30 bg-white/[0.05] text-[#F87171] hover:bg-[#E1211C] hover:text-white transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. DEPUTIES & COURSES */}
          {tab === 'deputies' && (
            <div className="grid gap-6 xl:grid-cols-12">
              <div className="xl:col-span-5 space-y-4">
                <h2 className="text-[16px] font-extrabold text-white">افزودن دوره جدید</h2>
                <div className="space-y-3 rounded-2xl liquid-glass-card p-5">
                  <input
                    type="text"
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    placeholder="عنوان دوره یا کارگاه"
                    className="obsidian-input h-11 w-full rounded-xl px-3.5 text-[13.5px]"
                  />
                  <select
                    value={courseDeputy}
                    onChange={(e) => setCourseDeputy(e.target.value as DeputySlug)}
                    aria-label="معاونت مجری"
                    className="obsidian-input h-11 w-full rounded-xl px-3.5 text-[13px]"
                  >
                    {deputies.map((d) => (
                      <option key={d.id} value={d.slug}>{d.name}</option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={courseCampus}
                      onChange={(e) => setCourseCampus(e.target.value)}
                      aria-label="پردیس"
                      className="obsidian-input h-11 rounded-xl px-3 text-[12.5px]"
                    >
                      {CAMPUS_OPTIONS.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <select
                      value={courseMode}
                      onChange={(e) => setCourseMode(e.target.value as CourseItem['mode'])}
                      aria-label="نحوه برگزاری"
                      className="obsidian-input h-11 rounded-xl px-3 text-[12.5px]"
                    >
                      <option value="حضوری">حضوری</option>
                      <option value="مجازی">مجازی</option>
                      <option value="ترکیبی">ترکیبی</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={addCourse}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#236535] text-[13.5px] font-bold text-white hover:bg-[#2d8244]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>ثبت دوره در معاونت</span>
                  </button>
                </div>
              </div>

              <div className="xl:col-span-7 space-y-4">
                <h2 className="text-[16px] font-extrabold text-white">دوره‌های ثبت‌شده ({toPersianDigits(courses.length)})</h2>
                <div className="divide-y divide-white/10 rounded-2xl liquid-glass-card">
                  {courses.map((c) => (
                    <div key={c.id} className="flex items-center justify-between gap-4 p-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[14px] font-bold text-white">{c.title}</span>
                          {c.isFlagship && (
                            <span className="rounded-md border border-[#E1211C]/35 bg-[#E1211C]/15 px-2 py-0.5 text-[10.5px] font-bold text-[#FCA5A5]">
                              شاخص
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-[12px] text-slate-400">
                          {deputies.find((d) => d.slug === c.deputySlug)?.shortName} · {c.campus} · {c.mode}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onNavigate({ name: 'course', courseId: c.id })}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11.5px] font-semibold text-slate-200 hover:border-white/35 hover:text-white"
                        >
                          <Eye className="h-3 w-3" />
                          <span>صفحه دوره</span>
                        </button>
                        <span className="text-[12px] font-bold text-[#34D399]">{c.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[12px] leading-6 text-slate-400">
                  ساختار اطلاعیه‌ها، سرفصل‌ها، داستان‌ها و گزارش تصویری هر دوره (از جمله «دوره آرما») در داده دوره‌ها پشتیبانی می‌شود و آماده اتصال به پایگاه‌داده است.
                </div>
              </div>
            </div>
          )}

          {/* 3.5. MARTYRS CONGRESS & MARTYRS MANAGEMENT */}
          {tab === 'congress' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E1211C]/25 bg-[linear-gradient(125deg,rgba(225,33,28,0.10),rgba(11,14,24,0.85))] p-5">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E1211C]/35 bg-[#E1211C]/12 text-[#FCA5A5]">
                    <TulipEmblem className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-[16px] font-extrabold text-white">مدیریت کنگره شهدا و شهدا</h2>
                      <span className="rounded-md border border-[#E1211C]/35 bg-[#E1211C]/15 px-2 py-0.5 text-[10.5px] font-bold text-[#FCA5A5]">
                        دبیرخانه ویژه
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-slate-400">
                      افزودن و مدیریت پروفایل شهدای دانشجومعلم، یادواره‌ها و اجلاسیه‌های دبیرخانه ویژه کنگره شهدا.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'congress', tab: 'martyrs' })}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 text-[12.5px] font-bold text-white hover:border-white/35"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>مشاهده صفحه کنگره شهدا</span>
                </button>
              </div>

              <div className="grid gap-6 xl:grid-cols-12">
                {/* Martyrs column */}
                <div className="xl:col-span-6 space-y-4">
                  <h3 className="text-[15px] font-extrabold text-white">
                    شهدای دانشجومعلم ({toPersianDigits(martyrs.length)})
                  </h3>
                  <div className="space-y-3 rounded-2xl liquid-glass-card p-5">
                    <input
                      type="text"
                      value={martyrName}
                      onChange={(e) => setMartyrName(e.target.value)}
                      placeholder="نام و نام خانوادگی شهید (مثلاً شهید محمدمهدی فدایی)"
                      className="obsidian-input h-11 w-full rounded-xl px-3.5 text-[13px]"
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <select
                        value={martyrCampus}
                        onChange={(e) => setMartyrCampus(e.target.value)}
                        aria-label="پردیس شهید"
                        className="obsidian-input h-11 rounded-xl px-3 text-[12.5px]"
                      >
                        {CAMPUS_OPTIONS.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={martyrCity}
                        onChange={(e) => setMartyrCity(e.target.value)}
                        placeholder="شهرستان"
                        className="obsidian-input h-11 rounded-xl px-3.5 text-[13px]"
                      />
                    </div>
                    <input
                      type="text"
                      value={martyrDate}
                      onChange={(e) => setMartyrDate(e.target.value)}
                      placeholder="تاریخ شهادت (مثلاً ۲۸ بهمن ۱۴۰۲)"
                      className="obsidian-input h-11 w-full rounded-xl px-3.5 text-[13px]"
                    />
                    <textarea
                      value={martyrShortBio}
                      onChange={(e) => setMartyrShortBio(e.target.value)}
                      rows={2}
                      placeholder="معرفی کوتاه برای کارت گالری..."
                      className="obsidian-input w-full rounded-xl p-3 text-[13px]"
                    />
                    <button
                      type="button"
                      onClick={addMartyr}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#B91C1C] text-[13px] font-bold text-white hover:bg-[#DC2626]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>افزودن شهید به گالری</span>
                    </button>
                  </div>

                  <div className="divide-y divide-white/10 rounded-2xl liquid-glass-card">
                    {martyrs.map((m) => (
                      <div key={m.id} className="flex items-center justify-between gap-3 p-4">
                        <div className="min-w-0">
                          <div className="truncate text-[13.5px] font-bold text-white">{m.fullName}</div>
                          <div className="mt-0.5 text-[11.5px] text-slate-400">
                            {m.campus} · {m.city} · {m.martyrdomDate}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onNavigate({ name: 'congress', tab: 'martyrs', martyrId: m.id })}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-[11.5px] text-slate-200 hover:border-white/30"
                          >
                            <Eye className="h-3 w-3" />
                            <span>پروفایل</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteMartyr(m.id)}
                            aria-label={`حذف ${m.fullName}`}
                            className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:border-[#E1211C]/40 hover:text-[#FCA5A5]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Memorials column */}
                <div className="xl:col-span-6 space-y-4">
                  <h3 className="text-[15px] font-extrabold text-white">
                    یادواره‌ها و اجلاسیه‌ها ({toPersianDigits(memorials.length)})
                  </h3>
                  <div className="space-y-3 rounded-2xl liquid-glass-card p-5">
                    <input
                      type="text"
                      value={memorialTitle}
                      onChange={(e) => setMemorialTitle(e.target.value)}
                      placeholder="عنوان یادواره یا اجلاسیه"
                      className="obsidian-input h-11 w-full rounded-xl px-3.5 text-[13px]"
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={memorialDate}
                        onChange={(e) => setMemorialDate(e.target.value)}
                        placeholder="تاریخ برگزاری"
                        className="obsidian-input h-11 rounded-xl px-3.5 text-[13px]"
                      />
                      <select
                        value={memorialStatus}
                        onChange={(e) => setMemorialStatus(e.target.value as CongressMemorial['status'])}
                        aria-label="وضعیت یادواره"
                        className="obsidian-input h-11 rounded-xl px-3 text-[12.5px]"
                      >
                        <option value="پیش‌رو">پیش‌رو</option>
                        <option value="برگزار شده">برگزار شده</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      value={memorialLocation}
                      onChange={(e) => setMemorialLocation(e.target.value)}
                      placeholder="مکان برگزاری"
                      className="obsidian-input h-11 w-full rounded-xl px-3.5 text-[13px]"
                    />
                    <textarea
                      value={memorialSummary}
                      onChange={(e) => setMemorialSummary(e.target.value)}
                      rows={2}
                      placeholder="خلاصه برنامه و محورها..."
                      className="obsidian-input w-full rounded-xl p-3 text-[13px]"
                    />
                    <button
                      type="button"
                      onClick={addMemorial}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#3B3B85] text-[13px] font-bold text-white hover:bg-[#4f4fa3]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>ثبت یادواره یا اجلاسیه</span>
                    </button>
                  </div>

                  <div className="divide-y divide-white/10 rounded-2xl liquid-glass-card">
                    {memorials.map((mem) => (
                      <div key={mem.id} className="flex items-start justify-between gap-3 p-4">
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-bold text-white">{mem.title}</div>
                          <div className="mt-0.5 text-[11.5px] text-slate-400">
                            {mem.dateLabel} · {mem.location}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleMemorialStatus(mem.id)}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                              mem.status === 'پیش‌رو'
                                ? 'border-[#34D399]/35 bg-[#236535]/20 text-[#6EE7B7]'
                                : 'border-white/15 bg-white/[0.05] text-slate-300'
                            }`}
                          >
                            {mem.status}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteMemorial(mem.id)}
                            aria-label={`حذف ${mem.title}`}
                            className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:border-[#E1211C]/40 hover:text-[#FCA5A5]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. DYNAMIC FORM BUILDER */}
          {tab === 'forms' && (
            <div className="grid gap-6 xl:grid-cols-12">
              <div className="xl:col-span-7 space-y-5 rounded-2xl liquid-glass-card p-6">
                <div>
                  <h2 className="text-[17px] font-black text-white">ساخت و انتشار فرم یا پرسشنامه پویا</h2>
                  <p className="mt-1 text-[12.5px] text-slate-400">
                    فرمی که اینجا منتشر می‌کنید فوراً در سامانه عمومی فرم‌ها نمایش داده می‌شود و قابل تکمیل است.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-[12.5px] font-bold text-slate-200">عنوان فرم</label>
                    <input
                      type="text"
                      value={builderTitle}
                      onChange={(e) => setBuilderTitle(e.target.value)}
                      placeholder="مثلاً: ثبت‌نام نشست تخصصی رسانه دانشجویی"
                      className="obsidian-input h-11 w-full rounded-xl px-4 text-[13.5px]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-[12.5px] font-bold text-slate-200">توضیح کوتاه</label>
                    <input
                      type="text"
                      value={builderSubtitle}
                      onChange={(e) => setBuilderSubtitle(e.target.value)}
                      placeholder="هدف یا مخاطبان این فرم..."
                      className="obsidian-input h-11 w-full rounded-xl px-4 text-[13.5px]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-bold text-slate-200">نوع فرم</label>
                    <select
                      value={builderKind}
                      onChange={(e) => setBuilderKind(e.target.value as FormKind)}
                      className="obsidian-input h-11 w-full rounded-xl pl-8 pr-3 text-[13px]"
                    >
                      <option value="registration">ثبت‌نام دوره / اردو</option>
                      <option value="survey">پرسشنامه / نظرسنجی (بی‌نام)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-bold text-slate-200">معاونت مرتبط</label>
                    <select
                      value={builderDeputy}
                      onChange={(e) => setBuilderDeputy(e.target.value as DeputySlug)}
                      className="obsidian-input h-11 w-full rounded-xl pl-8 pr-3 text-[13px]"
                    >
                      {deputies.map((d) => (
                        <option key={d.id} value={d.slug}>{d.shortName}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-bold text-slate-200">مهلت (تعداد روز از امروز)</label>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={builderDeadlineDays}
                      onChange={(e) => setBuilderDeadlineDays(Number(e.target.value))}
                      className="obsidian-input h-11 w-full rounded-xl px-4 text-[13.5px] tabular-nums"
                    />
                  </div>
                  <label className="flex items-center gap-2.5 self-end pb-2.5 text-[13px] font-semibold text-slate-200">
                    <input
                      type="checkbox"
                      checked={builderActive}
                      onChange={(e) => setBuilderActive(e.target.checked)}
                      className="h-4 w-4 accent-[#34D399]"
                    />
                    <span>انتشار به‌صورت فعال</span>
                  </label>
                </div>

                {/* Add Question */}
                <div className="space-y-3 rounded-2xl border border-white/12 bg-white/[0.04] p-4">
                  <div className="text-[13px] font-bold text-white">افزودن سوال جدید</div>
                  <div className="grid gap-3 sm:grid-cols-12">
                    <input
                      type="text"
                      value={newFieldLabel}
                      onChange={(e) => setNewFieldLabel(e.target.value)}
                      placeholder="متن سوال..."
                      className="obsidian-input sm:col-span-6 h-10 rounded-lg px-3 text-[13px]"
                    />
                    <select
                      value={newFieldType}
                      onChange={(e) => setNewFieldType(e.target.value as FieldType)}
                      aria-label="نوع سوال"
                      className="obsidian-input sm:col-span-4 h-10 rounded-lg px-2.5 text-[12.5px]"
                    >
                      {Object.entries(FIELD_TYPE_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={addBuilderField}
                      className="sm:col-span-2 inline-flex h-10 items-center justify-center rounded-lg bg-[#3B3B85] text-[12.5px] font-bold text-white hover:bg-[#4c4cab]"
                    >
                      افزودن
                    </button>
                  </div>

                  {(newFieldType === 'single' || newFieldType === 'multi') && (
                    <input
                      type="text"
                      value={newFieldOptions}
                      onChange={(e) => setNewFieldOptions(e.target.value)}
                      placeholder="گزینه‌ها را با ویرگول جدا کنید (مثلاً: گزینه اول، گزینه دوم)"
                      className="obsidian-input h-10 w-full rounded-lg px-3 text-[12.5px]"
                    />
                  )}

                  <label className="flex items-center gap-2 text-[12px] text-slate-300">
                    <input
                      type="checkbox"
                      checked={newFieldRequired}
                      onChange={(e) => setNewFieldRequired(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#7C82F8]"
                    />
                    <span>پاسخ‌گویی اجباری</span>
                  </label>
                </div>

                {/* Fields list with reorder */}
                <div className="space-y-2">
                  {builderFields.map((field, idx) => (
                    <div
                      key={field.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-bold text-white">
                          {toPersianDigits(idx + 1)}. {field.label}
                          {field.required && <span className="mr-1 text-[#F87171]">*</span>}
                        </div>
                        <div className="text-[11.5px] text-slate-400">
                          {FIELD_TYPE_LABELS[field.type]}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveField(idx, -1)}
                          aria-label="انتقال به بالا"
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 text-slate-300 hover:bg-white/10 hover:text-white"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveField(idx, 1)}
                          aria-label="انتقال به پایین"
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 text-slate-300 hover:bg-white/10 hover:text-white"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setBuilderFields((prev) => prev.filter((f) => f.id !== field.id))}
                          aria-label={`حذف سوال ${field.label}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-[#F87171] hover:bg-[#E1211C]/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={publishBuiltForm}
                  className="kinetic-sheen-btn inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#3B3B85_0%,#236535_100%)] text-[14px] font-bold text-white shadow-md hover:-translate-y-0.5 transition-transform"
                >
                  <Plus className="h-4 w-4" />
                  <span>انتشار فرم در سامانه عمومی</span>
                </button>
              </div>

              {/* Existing Forms List */}
              <div className="xl:col-span-5 space-y-4">
                <h2 className="text-[16px] font-extrabold text-white">فرم‌های موجود ({toPersianDigits(forms.length)})</h2>
                <div className="space-y-3">
                  {forms.map((f) => {
                    const status = computePortalFormStatus(f);
                    return (
                      <div key={f.id} className="rounded-2xl liquid-glass-card p-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-[13.5px] font-bold text-white">{f.title}</div>
                          <span
                            className={`shrink-0 text-[11.5px] font-bold ${
                              status === 'باز' ? 'text-[#34D399]' : 'text-slate-400'
                            }`}
                          >
                            {status}
                          </span>
                        </div>
                        <div className="text-[11.5px] text-slate-400 tabular-nums">
                          {f.kind === 'survey' ? 'پرسشنامه' : 'ثبت‌نام'} · {toPersianDigits(f.fields.length)} سوال · {toPersianDigits(f.registeredCount)} ثبت
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onToggleFormStatus(f.id)}
                            className="rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[11.5px] font-semibold text-white hover:border-white/35"
                          >
                            {status === 'باز' ? 'تغییر به پایان‌یافته' : 'فعال‌سازی مجدد'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigate({ name: 'forms', formId: f.id })}
                            className="rounded-lg bg-white/[0.08] px-3 py-1.5 text-[11.5px] font-semibold text-[#7C82F8] hover:text-white"
                          >
                            مشاهده فرم
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 5. RESPONSES & SUBMISSIONS */}
          {tab === 'responses' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <select
                  value={selectedFormFilter}
                  onChange={(e) => setSelectedFormFilter(e.target.value)}
                  aria-label="انتخاب فرم"
                  className="obsidian-input h-10 rounded-xl px-3.5 text-[13px]"
                >
                  <option value="all">همه فرم‌ها ({toPersianDigits(submissions.length)})</option>
                  {forms.map((f) => (
                    <option key={f.id} value={f.id}>{f.title}</option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#236535] px-4 text-[13px] font-bold text-white hover:bg-[#2d8244]"
                >
                  <Download className="h-4 w-4" />
                  <span>خروجی اکسل (CSV)</span>
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl liquid-glass-card">
                <table className="w-full min-w-[680px] text-right text-[13px]">
                  <thead className="border-b border-white/10 bg-white/[0.04] text-[12px] text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-semibold">کد رهگیری</th>
                      <th className="px-4 py-3 font-semibold">ثبت‌کننده</th>
                      <th className="px-4 py-3 font-semibold">پردیس</th>
                      <th className="px-4 py-3 font-semibold">تاریخ</th>
                      <th className="px-4 py-3 font-semibold">وضعیت</th>
                      <th className="px-4 py-3 font-semibold">جزئیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredSubmissions.map((sub) => (
                      <tr key={sub.id} className="hover:bg-white/[0.04] transition-colors">
                        <td className="px-4 py-3.5 font-bold text-[#7C82F8] tabular-nums">{sub.trackingCode}</td>
                        <td className="px-4 py-3.5 font-semibold text-white">{sub.respondentLabel}</td>
                        <td className="px-4 py-3.5 text-slate-300">{sub.campus}</td>
                        <td className="px-4 py-3.5 text-slate-400 tabular-nums">{formatJalaliShort(sub.submittedAtISO)}</td>
                        <td className="px-4 py-3.5">
                          <span className={`font-bold ${sub.status === 'تایید شده' ? 'text-[#34D399]' : 'text-[#D5BC91]'}`}>
                            {sub.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => setDrawerSubmission(sub)}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[12px] font-semibold text-white hover:border-white/35"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>مشاهده</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* News Create/Edit Dark Obsidian Modal */}
      <AnimatePresence>
        {newsModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setNewsModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060C]/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg space-y-4 rounded-3xl border border-white/15 bg-[#0B0E18]/94 p-6 shadow-2xl backdrop-blur-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-[16px] font-extrabold text-white">
                  {editingNewsId ? 'ویرایش مطلب' : 'انتشار خبر یا اطلاعیه جدید'}
                </h3>
                <button type="button" onClick={() => setNewsModalOpen(false)} aria-label="بستن" className="text-slate-400 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={newsTitle}
                onChange={(e) => setNewsTitle(e.target.value)}
                placeholder="عنوان خبر یا بیانیه..."
                className="obsidian-input h-11 w-full rounded-xl px-3.5 text-[13.5px]"
              />
              <textarea
                rows={3}
                value={newsExcerpt}
                onChange={(e) => setNewsExcerpt(e.target.value)}
                placeholder="خلاصه یا لید کوتاه..."
                className="obsidian-input w-full rounded-xl p-3.5 text-[13.5px]"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newsCategory}
                  onChange={(e) => setNewsCategory(e.target.value as NewsCategory)}
                  className="obsidian-input h-10 rounded-xl px-3 text-[12.5px]"
                >
                  <option value="اخبار تشکیلاتی">اخبار تشکیلاتی</option>
                  <option value="اطلاعیه‌ها">اطلاعیه‌ها</option>
                  <option value="بیانیه‌ها">بیانیه‌ها</option>
                  <option value="گزارش رویدادها">گزارش رویدادها</option>
                </select>
                <select
                  value={newsDeputy}
                  onChange={(e) => setNewsDeputy(e.target.value as DeputySlug)}
                  className="obsidian-input h-10 rounded-xl px-3 text-[12.5px]"
                >
                  {deputies.map((d) => (
                    <option key={d.id} value={d.slug}>{d.shortName}</option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 text-[13px] font-semibold text-slate-200">
                <input
                  type="checkbox"
                  checked={newsUrgent}
                  onChange={(e) => setNewsUrgent(e.target.checked)}
                  className="h-4 w-4 accent-[#F87171]"
                />
                <span>نمایش در نوار اطلاعیه‌های فوری صفحه اصلی</span>
              </label>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewsModalOpen(false)}
                  className="h-10 rounded-xl border border-white/15 bg-white/[0.05] px-4 text-[13px] font-semibold text-slate-200 hover:text-white"
                >
                  انصراف
                </button>
                <button
                  type="button"
                  onClick={saveNewsItem}
                  className="h-10 rounded-xl bg-[linear-gradient(135deg,#3B3B85,#236535)] px-5 text-[13px] font-bold text-white hover:brightness-110"
                >
                  ذخیره و انتشار
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Submission Detail Slide-Over Dark Obsidian Drawer */}
      <AnimatePresence>
        {drawerSubmission && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerSubmission(null)}
            className="fixed inset-0 z-50 flex justify-start bg-[#04060C]/72 backdrop-blur-md"
          >
            <motion.div
              initial={{ x: -380 }}
              animate={{ x: 0 }}
              exit={{ x: -380 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-md flex-col border-r border-white/15 bg-[#0B0E18]/96 p-6 shadow-2xl backdrop-blur-2xl overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <div className="text-[11.5px] font-bold text-[#7C82F8] tabular-nums">
                    {drawerSubmission.trackingCode}
                  </div>
                  <h3 className="text-[16px] font-extrabold text-white">
                    {drawerSubmission.respondentLabel}
                  </h3>
                </div>
                <button type="button" onClick={() => setDrawerSubmission(null)} aria-label="بستن جزئیات" className="text-slate-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 space-y-3 flex-1">
                {Object.entries(drawerSubmission.answers).map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-white/12 bg-white/[0.04] p-3.5">
                    <div className="text-[11px] font-medium text-slate-400">{k}</div>
                    <div className="mt-1 text-[13.5px] font-semibold text-white">
                      {Array.isArray(v) ? v.join('، ') : String(v)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    const nextStatus =
                      drawerSubmission.status === 'تایید شده' ? 'در انتظار بررسی' : 'تایید شده';
                    onUpdateSubmissionStatus(drawerSubmission.id, nextStatus);
                    setDrawerSubmission({ ...drawerSubmission, status: nextStatus });
                    notify(`وضعیت به «${nextStatus}» تغییر یافت.`);
                  }}
                  className="h-11 flex-1 rounded-xl bg-[#236535] text-[13px] font-bold text-white hover:bg-[#2d8244]"
                >
                  تغییر وضعیت به {drawerSubmission.status === 'تایید شده' ? 'در انتظار بررسی' : 'تایید شده'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
