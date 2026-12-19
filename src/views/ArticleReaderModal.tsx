import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, Clock, Link2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ArchMediaFrame } from '../components/effects/ArchMediaFrame';
import type { Deputy, NewsItem, ViewRoute } from '../types/app';
import { formatJalaliDate, toPersianDigits } from '../utils/persian';

interface ArticleReaderModalProps {
  article: NewsItem | null;
  deputy?: Deputy;
  onClose: () => void;
  onNavigate: (next: ViewRoute) => void;
}

export function ArticleReaderModal({
  article,
  deputy,
  onClose,
  onNavigate,
}: ArticleReaderModalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [readProgress, setReadProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setReadProgress(0);
    setCopied(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [article]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && article) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [article, onClose]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setReadProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 1);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/#news-${article?.id}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <AnimatePresence>
      {article && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-reader-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060C]/78 p-3 sm:p-6 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0B0E18]/94 shadow-[0_40px_100px_-24px_rgba(0,0,0,0.88)] backdrop-blur-2xl"
          >
            {/* Top sticky bar + reading progress bar */}
            <div className="relative flex items-center justify-between border-b border-white/12 bg-white/[0.03] px-5 py-3.5 backdrop-blur-xl">
              <div
                aria-hidden="true"
                className="absolute right-0 bottom-0 h-[2px] w-full bg-[linear-gradient(270deg,#7C82F8,#34D399,#F87171)] transition-transform duration-150"
                style={{
                  transform: `scaleX(${readProgress})`,
                  transformOrigin: 'right center',
                }}
              />
              <div className="flex items-center gap-2 text-[12px] text-slate-400">
                <span className="font-semibold text-[#D5BC91]">
                  {article.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{deputy?.shortName}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 text-[12px] font-medium text-slate-200 transition-colors hover:border-white/35 hover:text-white"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-[#34D399]" /> : <Link2 className="h-3.5 w-3.5" />}
                  <span>{copied ? 'کپی شد' : 'کپی پیوند'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="بستن پنجره مطلب"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Article Content */}
            <div ref={scrollRef} onScroll={handleScroll} className="overflow-y-auto px-5 py-7 sm:px-9 sm:py-9">
              <div className="flex flex-wrap items-center gap-3 text-[12.5px] text-slate-400">
                <span className="tabular-nums">{formatJalaliDate(article.dateISO)}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  زمان مطالعه: {toPersianDigits(article.readMinutes)} دقیقه
                </span>
              </div>

              <h1
                id="article-reader-title"
                className="mt-3 text-[1.55rem] font-black leading-[1.45] text-white sm:text-[1.95rem]"
              >
                {article.title}
              </h1>

              <p className="mt-4 border-b border-white/10 pb-6 text-[15.5px] font-medium leading-[1.9] text-slate-300">
                {article.excerpt}
              </p>

              <div className="my-7">
                <ArchMediaFrame
                  label={article.aspectTag}
                  caption="فضای اختصاصی تصویر گزارش یا بیانیه"
                  accent={deputy?.accentColor}
                  secondary={deputy?.secondaryColor}
                  className="h-[230px] w-full sm:h-[260px]"
                />
              </div>

              <div className="mx-auto max-w-[66ch] space-y-5 text-[15.5px] leading-[2] text-slate-200">
                {article.body.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              {/* Linked Registration CTA */}
              {article.linkedFormId && (
                <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-[#34D399]/30 bg-[#236535]/20 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-[12px] font-bold text-[#34D399]">فراخوان ثبت‌نام مرتبط</div>
                    <div className="mt-1 text-[14.5px] font-bold text-white">
                      ثبت‌نام مستقیم این برنامه در سامانه فرم‌ها فعال است.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate({ name: 'forms', formId: article.linkedFormId });
                    }}
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#236535] px-5 text-[13px] font-bold text-white transition-colors hover:bg-[#2d8244] whitespace-nowrap"
                  >
                    <span>ورود به فرم ثبت‌نام</span>
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
