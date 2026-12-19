import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { LivingLogoCanvas } from './components/effects/LivingLogoCanvas';
import { PenCursor } from './components/effects/PenCursor';
import { Footer } from './components/layout/Footer';
import { HorizontalNavbar } from './components/layout/HorizontalNavbar';
import { QuickSearchModal } from './components/layout/QuickSearchModal';
import { type QuickNavTarget, VerticalQuickRail } from './components/layout/VerticalQuickRail';
import {
  INITIAL_COURSES,
  INITIAL_DEPUTIES,
  INITIAL_FORMS,
  INITIAL_MARTYRS,
  INITIAL_MEMORIALS,
  INITIAL_NEWS,
  INITIAL_SUBMISSIONS,
} from './data/mockData';
import type {
  CongressMemorial,
  CourseItem,
  DynamicForm,
  MartyrProfile,
  NewsItem,
  SubmissionRecord,
  ViewRoute,
} from './types/app';
import { computePortalFormStatus } from './utils/persian';
import { ArticleReaderModal } from './views/ArticleReaderModal';
import { HomeView } from './views/HomeView';

// Route-level code splitting for snappy initial load and smaller main JS chunk
const NewsArchiveView = lazy(() =>
  import('./views/NewsArchiveView').then((m) => ({ default: m.NewsArchiveView })),
);
const DeputyDetailView = lazy(() =>
  import('./views/DeputyDetailView').then((m) => ({ default: m.DeputyDetailView })),
);
const CourseDetailView = lazy(() =>
  import('./views/CourseDetailView').then((m) => ({ default: m.CourseDetailView })),
);
const MartyrsCongressView = lazy(() =>
  import('./views/MartyrsCongressView').then((m) => ({ default: m.MartyrsCongressView })),
);
const FadaeiView = lazy(() =>
  import('./views/FadaeiView').then((m) => ({ default: m.FadaeiView })),
);
const FormsPortalView = lazy(() =>
  import('./views/FormsPortalView').then((m) => ({ default: m.FormsPortalView })),
);
const AdminDashboardView = lazy(() =>
  import('./views/AdminDashboardView').then((m) => ({ default: m.AdminDashboardView })),
);

function RouteFallback() {
  return (
    <div
      aria-busy="true"
      className="flex min-h-[70vh] w-full items-center justify-center bg-[#070911]"
    >
      <div className="h-8 w-8 animate-pulse rounded-full border border-white/20 bg-white/[0.08]" />
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState<ViewRoute>({ name: 'home' });
  const [isOpeningVisible, setIsOpeningVisible] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeArticle, setActiveArticle] = useState<NewsItem | null>(null);

  // Live in-session demo state (shared between public portal & admin panel)
  const [news, setNews] = useState<NewsItem[]>(INITIAL_NEWS);
  const [deputies] = useState(INITIAL_DEPUTIES);
  const [courses, setCourses] = useState<CourseItem[]>(INITIAL_COURSES);
  const [martyrs, setMartyrs] = useState<MartyrProfile[]>(INITIAL_MARTYRS);
  const [memorials, setMemorials] = useState<CongressMemorial[]>(INITIAL_MEMORIALS);
  const [forms, setForms] = useState<DynamicForm[]>(INITIAL_FORMS);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>(INITIAL_SUBMISSIONS);

  const openFormsCount = useMemo(
    () => forms.filter((f) => computePortalFormStatus(f) === 'باز').length,
    [forms],
  );

  // Keyboard Ctrl+K / Cmd+K quick search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const getHomeHeroScrollY = useCallback(() => {
    const stage = document.getElementById('home-intro-stage');
    if (stage) {
      return Math.max(0, stage.offsetTop + stage.offsetHeight - window.innerHeight);
    }
    return Math.round(window.innerHeight * 0.85);
  }, []);

  const navigate = useCallback(
    (next: ViewRoute) => {
      setRoute(next);
      if (next.name === 'home') {
        setIsOpeningVisible(false);
        window.requestAnimationFrame(() => {
          window.setTimeout(() => {
            window.scrollTo({ top: getHomeHeroScrollY(), behavior: 'smooth' });
          }, 40);
        });
      } else {
        setIsOpeningVisible(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [getHomeHeroScrollY],
  );

  const handleReplayOpening = useCallback(() => {
    if (route.name !== 'home') {
      setRoute({ name: 'home' });
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 40);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [route.name]);

  const scrollToDeputies = useCallback(() => {
    const el = document.getElementById('deputies-showcase');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleQuickNavigate = useCallback(
    (target: QuickNavTarget) => {
      switch (target) {
        case 'home':
          if (route.name === 'home') {
            window.scrollTo({ top: getHomeHeroScrollY(), behavior: 'smooth' });
          } else {
            setIsOpeningVisible(false);
            setRoute({ name: 'home' });
            window.requestAnimationFrame(() => {
              window.setTimeout(() => {
                window.scrollTo({ top: getHomeHeroScrollY(), behavior: 'smooth' });
              }, 80);
            });
          }
          break;
        case 'news':
          setIsOpeningVisible(false);
          setRoute({ name: 'news' });
          window.scrollTo({ top: 0, behavior: 'smooth' });
          break;
        case 'deputies':
          if (route.name === 'home') {
            scrollToDeputies();
          } else {
            setIsOpeningVisible(false);
            setRoute({ name: 'home' });
            window.requestAnimationFrame(() => {
              window.setTimeout(scrollToDeputies, 140);
            });
          }
          break;
        case 'forms':
          setIsOpeningVisible(false);
          setRoute({ name: 'forms' });
          window.scrollTo({ top: 0, behavior: 'smooth' });
          break;
        case 'search':
          setSearchOpen(true);
          break;
        case 'admin':
          setIsOpeningVisible(false);
          setRoute({ name: 'admin' });
          window.scrollTo({ top: 0, behavior: 'smooth' });
          break;
      }
    },
    [route.name, getHomeHeroScrollY, scrollToDeputies],
  );

  const handleSubmitForm = useCallback(
    (payload: {
      formId: string;
      trackingCode: string;
      respondentLabel: string;
      campus: string;
      answers: Record<string, string | string[] | number>;
    }) => {
      const record: SubmissionRecord = {
        id: `s-${Date.now()}`,
        trackingCode: payload.trackingCode,
        formId: payload.formId,
        submittedAtISO: new Date().toISOString(),
        status: 'در انتظار بررسی',
        respondentLabel: payload.respondentLabel,
        campus: payload.campus,
        answers: payload.answers,
      };
      setSubmissions((prev) => [record, ...prev]);
      setForms((prev) =>
        prev.map((f) =>
          f.id === payload.formId ? { ...f, registeredCount: f.registeredCount + 1 } : f,
        ),
      );
    },
    [],
  );

  const handlePublishForm = useCallback((newForm: DynamicForm) => {
    setForms((prev) => [newForm, ...prev]);
  }, []);

  const handleToggleFormStatus = useCallback((formId: string) => {
    setForms((prev) =>
      prev.map((f) => {
        if (f.id !== formId) return f;
        const current = computePortalFormStatus(f);
        return {
          ...f,
          statusOverride: current === 'باز' ? 'ended' : 'active',
        };
      }),
    );
  }, []);

  const handleUpdateSubmissionStatus = useCallback(
    (id: string, status: 'تایید شده' | 'در انتظار بررسی') => {
      setSubmissions((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    },
    [],
  );

  const activeDeputy =
    route.name === 'deputy'
      ? deputies.find((d) => d.slug === route.slug) ?? deputies[0]
      : null;

  const activeCourse =
    route.name === 'course'
      ? courses.find((c) => c.id === route.courseId) ?? courses[0]
      : null;

  const isAdminWorld = route.name === 'admin';
  const hideChromeDuringOpening = route.name === 'home' && isOpeningVisible;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#070911] text-[#F8FAFC]" dir="rtl">
        {/* ONE persistent root-level Dark Obsidian ambient canvas */}
        <LivingLogoCanvas />

        {/* Desktop-only ultra-clean pen nib cursor + single hollow trailing ring */}
        <PenCursor />

        {/* Desktop: minimal floating glass scroll-to-top arrow | Mobile/Tablet: persistent frosted-glass bottom dock */}
        <VerticalQuickRail
          route={route}
          openFormsCount={openFormsCount}
          searchOpen={searchOpen}
          onQuickNavigate={handleQuickNavigate}
          hidden={hideChromeDuringOpening}
        />

        {!isAdminWorld && (
          <HorizontalNavbar
            route={route}
            deputies={deputies}
            openFormsCount={openFormsCount}
            onNavigate={navigate}
            onOpenSearch={() => setSearchOpen(true)}
            onReplayCurtain={handleReplayOpening}
            hidden={hideChromeDuringOpening}
          />
        )}

        <main
          className={`relative z-10 ${!isAdminWorld ? 'pb-24 lg:pb-0' : ''} ${
            !isAdminWorld && route.name !== 'home' ? 'pt-14 lg:pt-[70px]' : ''
          }`}
        >
          <Suspense fallback={<RouteFallback />}>
            <AnimatePresence mode="wait">
              {route.name === 'home' && (
                <motion.div
                  key="view-home"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <HomeView
                    news={news}
                    deputies={deputies}
                    forms={forms}
                    onNavigate={navigate}
                    onSelectArticle={setActiveArticle}
                    onOpeningStateChange={setIsOpeningVisible}
                  />
                </motion.div>
              )}

              {route.name === 'news' && (
                <motion.div
                  key={`view-news-${route.category ?? 'all'}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <NewsArchiveView
                    news={news}
                    deputies={deputies}
                    initialCategory={route.category ?? 'همه'}
                    onSelectArticle={setActiveArticle}
                  />
                </motion.div>
              )}

              {route.name === 'deputy' && activeDeputy && (
                <motion.div
                  key={`view-deputy-${activeDeputy.slug}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <DeputyDetailView
                    deputy={activeDeputy}
                    allDeputies={deputies}
                    courses={courses}
                    news={news}
                    onNavigate={navigate}
                    onSelectArticle={setActiveArticle}
                  />
                </motion.div>
              )}

              {route.name === 'course' && activeCourse && (
                <motion.div
                  key={`view-course-${activeCourse.id}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <CourseDetailView
                    course={activeCourse}
                    deputy={deputies.find((d) => d.slug === activeCourse.deputySlug)}
                    onNavigate={navigate}
                  />
                </motion.div>
              )}

              {route.name === 'congress' && (
                <motion.div
                  key={`view-congress-${route.tab ?? 'martyrs'}-${route.martyrId ?? 'list'}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <MartyrsCongressView
                    martyrs={martyrs}
                    memorials={memorials}
                    initialTab={route.tab}
                    initialMartyrId={route.martyrId}
                    onNavigate={navigate}
                  />
                </motion.div>
              )}

              {route.name === 'fadaei' && (
                <motion.div
                  key="view-fadaei"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <FadaeiView onNavigate={navigate} />
                </motion.div>
              )}

              {route.name === 'forms' && (
                <motion.div
                  key="view-forms"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <FormsPortalView
                    forms={forms}
                    deputies={deputies}
                    initialFormId={route.formId}
                    initialFilter={route.filter}
                    onNavigate={navigate}
                    onSubmitForm={handleSubmitForm}
                  />
                </motion.div>
              )}

              {route.name === 'admin' && (
                <motion.div
                  key="view-admin"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <AdminDashboardView
                    initialTab={route.tab}
                    news={news}
                    deputies={deputies}
                    courses={courses}
                    martyrs={martyrs}
                    memorials={memorials}
                    forms={forms}
                    submissions={submissions}
                    onUpdateNews={setNews}
                    onUpdateCourses={setCourses}
                    onUpdateMartyrs={setMartyrs}
                    onUpdateMemorials={setMemorials}
                    onPublishForm={handlePublishForm}
                    onToggleFormStatus={handleToggleFormStatus}
                    onUpdateSubmissionStatus={handleUpdateSubmissionStatus}
                    onNavigate={navigate}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </Suspense>
        </main>

        {!isAdminWorld && <Footer deputies={deputies} onNavigate={navigate} />}

        <QuickSearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          news={news}
          deputies={deputies}
          forms={forms}
          onNavigate={navigate}
          onSelectArticle={setActiveArticle}
        />

        <ArticleReaderModal
          article={activeArticle}
          deputy={deputies.find((d) => d.slug === activeArticle?.deputySlug)}
          onClose={() => setActiveArticle(null)}
          onNavigate={navigate}
        />
      </div>
    </MotionConfig>
  );
}
