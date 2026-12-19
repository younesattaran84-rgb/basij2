import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ClipboardCheck, Layers, Newspaper, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Deputy, DynamicForm, NewsItem, ViewRoute } from '../../types/app';
import { formatJalaliShort, normalizePersian } from '../../utils/persian';

interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
  news: NewsItem[];
  deputies: Deputy[];
  forms: DynamicForm[];
  onNavigate: (next: ViewRoute) => void;
  onSelectArticle: (item: NewsItem) => void;
}

export function QuickSearchModal({
  open,
  onClose,
  news,
  deputies,
  forms,
  onNavigate,
  onSelectArticle,
}: QuickSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = normalizePersian(query);
    const matchedNews = q
      ? news.filter((n) => normalizePersian(`${n.title} ${n.excerpt} ${n.category}`).includes(q))
      : news.slice(0, 3);
    const matchedDeputies = q
      ? deputies.filter((d) => normalizePersian(`${d.name} ${d.mission}`).includes(q))
      : deputies.slice(0, 3);
    const matchedForms = q
      ? forms.filter((f) => normalizePersian(`${f.title} ${f.subtitle}`).includes(q))
      : forms.slice(0, 2);

    return { news: matchedNews.slice(0, 5), deputies: matchedDeputies.slice(0, 4), forms: matchedForms.slice(0, 4) };
  }, [query, news, deputies, forms]);

  const hasResults =
    results.news.length > 0 || results.deputies.length > 0 || results.forms.length > 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="جستجوی سریع"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#04060C]/72 px-4 pt-16 sm:pt-24 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-white/15 bg-[#0B0E18]/92 shadow-[0_32px_90px_-24px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 border-b border-white/12 px-5 py-4">
              <Search className="h-5 w-5 shrink-0 text-[#7C82F8]" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجو در اخبار، بیانیه‌ها، معاونت‌ها و ثبت‌نام‌ها..."
                className="w-full bg-transparent text-[15px] text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="بستن جستجو"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Featured Shortcuts */}
            <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-5 py-3 text-[11.5px]">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ name: 'congress', tab: 'martyrs' });
                }}
                className="rounded-full border border-[#E1211C]/35 bg-[#E1211C]/12 px-3 py-1 font-bold text-[#FCA5A5] hover:bg-[#E1211C]/25"
              >
                کنگره شهدا
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ name: 'fadaei' });
                }}
                className="rounded-full border border-[#D5BC91]/35 bg-[#D5BC91]/10 px-3 py-1 font-bold text-[#FDE68A] hover:bg-[#D5BC91]/20"
              >
                یادمان شهید محمدمهدی فدایی
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ name: 'course', courseId: 'c-arma' });
                }}
                className="rounded-full border border-[#34D399]/35 bg-[#236535]/25 px-3 py-1 font-bold text-[#6EE7B7] hover:bg-[#236535]/45"
              >
                دوره آرما
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[60vh] overflow-y-auto p-4 space-y-5">
              {!hasResults ? (
                <div className="py-10 text-center text-sm text-slate-400">
                  نتیجه‌ای برای «{query}» یافت نشد. عبارت دیگری را امتحان کنید.
                </div>
              ) : (
                <>
                  {results.forms.length > 0 && (
                    <div>
                      <div className="mb-2 flex items-center gap-1.5 px-2 text-[11px] font-bold text-[#34D399]">
                        <ClipboardCheck className="h-3.5 w-3.5" />
                        <span>ثبت‌نام‌ها و پرسشنامه‌ها</span>
                      </div>
                      <div className="space-y-1">
                        {results.forms.map((form) => (
                          <button
                            key={form.id}
                            type="button"
                            onClick={() => {
                              onClose();
                              onNavigate({ name: 'forms', formId: form.id });
                            }}
                            className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-right transition-colors hover:bg-white/[0.07]"
                          >
                            <span className="text-[13.5px] font-semibold text-white">{form.title}</span>
                            <ArrowLeft className="h-4 w-4 shrink-0 text-slate-400" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {results.deputies.length > 0 && (
                    <div>
                      <div className="mb-2 flex items-center gap-1.5 px-2 text-[11px] font-bold text-[#7C82F8]">
                        <Layers className="h-3.5 w-3.5" />
                        <span>معاونت‌ها</span>
                      </div>
                      <div className="grid gap-1 sm:grid-cols-2">
                        {results.deputies.map((dep) => (
                          <button
                            key={dep.id}
                            type="button"
                            onClick={() => {
                              onClose();
                              onNavigate({ name: 'deputy', slug: dep.slug });
                            }}
                            className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-right transition-colors hover:bg-white/[0.07]"
                          >
                            <span className="text-[13px] font-semibold text-white">{dep.shortName}</span>
                            <span className="text-[11px] text-[#D5BC91] tabular-nums">{dep.index}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {results.news.length > 0 && (
                    <div>
                      <div className="mb-2 flex items-center gap-1.5 px-2 text-[11px] font-bold text-[#F87171]">
                        <Newspaper className="h-3.5 w-3.5" />
                        <span>اخبار، بیانیه‌ها و اطلاعیه‌ها</span>
                      </div>
                      <div className="space-y-1">
                        {results.news.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectArticle(item);
                            }}
                            className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-right transition-colors hover:bg-white/[0.07]"
                          >
                            <span className="truncate text-[13.5px] font-medium text-white">{item.title}</span>
                            <span className="shrink-0 text-[11px] text-slate-400 tabular-nums">
                              {formatJalaliShort(item.dateISO)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
