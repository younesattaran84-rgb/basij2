import { motion } from 'framer-motion';
import { ArrowLeft, Clock, LayoutGrid, List, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ArchMediaFrame } from '../components/effects/ArchMediaFrame';
import { ScrollReveal } from '../components/effects/ScrollReveal';
import type { Deputy, NewsCategory, NewsItem } from '../types/app';
import { filterNewsItems } from '../utils/filters';
import { formatJalaliDate, formatJalaliShort, toPersianDigits } from '../utils/persian';

interface NewsArchiveViewProps {
  news: NewsItem[];
  deputies: Deputy[];
  initialCategory?: NewsCategory | 'همه';
  onSelectArticle: (item: NewsItem) => void;
}

const CATEGORIES: Array<NewsCategory | 'همه'> = [
  'همه',
  'اخبار تشکیلاتی',
  'اطلاعیه‌ها',
  'بیانیه‌ها',
  'گزارش رویدادها',
];

const PAGE_SIZE = 6;

export function NewsArchiveView({
  news,
  deputies,
  initialCategory = 'همه',
  onSelectArticle,
}: NewsArchiveViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<NewsCategory | 'همه'>(initialCategory);
  const [deputySlug, setDeputySlug] = useState<string>('all');
  const [sort, setSort] = useState<'newest' | 'important'>('newest');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () => filterNewsItems(news, { query, category, deputySlug, sort }),
    [news, query, category, deputySlug, sort],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const updateFilter = (fn: () => void) => {
    fn();
    setPage(1);
  };

  return (
    <div className="min-h-[75vh] py-12 lg:py-16">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 xl:pl-24">
        <ScrollReveal>
          <div className="border-b border-white/10 pb-8">
            <span className="text-[12px] font-bold text-[#57D9E4]">مرجع رسمی اخبار</span>
            <h1 className="mt-1.5 text-[2rem] font-black text-white sm:text-[2.5rem]">
              آرشیو جامع اخبار، بیانیه‌ها و اطلاعیه‌ها
            </h1>
            <p className="mt-2 max-w-2xl text-[14.5px] leading-[1.85] text-slate-300">
              جستجوی لحظه‌ای فارسی (پشتیبانی از یکسان‌سازی ی/ي و ک/ك)، فیلتر بر اساس نوع محتوا و معاونت، و تغییر نمای شبکه‌ای یا فهرستی.
            </p>
          </div>
        </ScrollReveal>

        {/* Multi-filter Dark Obsidian Glass Controls */}
        <div className="liquid-glass-card mt-8 space-y-4 rounded-2xl p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search input */}
            <div className="relative flex-1 lg:max-w-md">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => updateFilter(() => setQuery(e.target.value))}
                placeholder="جستجو در عنوان یا متن کوتاه..."
                aria-label="جستجو در آرشیو اخبار"
                className="obsidian-input h-11 w-full rounded-xl pr-10 pl-4 text-[13.5px]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Deputy filter */}
              <select
                value={deputySlug}
                onChange={(e) => updateFilter(() => setDeputySlug(e.target.value))}
                aria-label="فیلتر بر اساس معاونت"
                className="obsidian-input h-11 rounded-xl px-3.5 text-[13px] font-medium"
              >
                <option value="all">همه معاونت‌ها</option>
                {deputies.map((d) => (
                  <option key={d.id} value={d.slug}>
                    {d.shortName}
                  </option>
                ))}
              </select>

              {/* Sort */}
              <select
                value={sort}
                onChange={(e) => updateFilter(() => setSort(e.target.value as 'newest' | 'important'))}
                aria-label="مرتب‌سازی"
                className="obsidian-input h-11 rounded-xl px-3.5 text-[13px] font-medium"
              >
                <option value="newest">جدیدترین</option>
                <option value="important">مهم‌ترین</option>
              </select>

              {/* Grid/List switcher */}
              <div className="flex items-center gap-1 rounded-xl border border-white/12 bg-white/[0.04] p-1">
                <button
                  type="button"
                  onClick={() => setLayout('grid')}
                  aria-label="نمای شبکه‌ای"
                  aria-pressed={layout === 'grid'}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                    layout === 'grid' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLayout('list')}
                  aria-label="نمای فهرستی"
                  aria-pressed={layout === 'list'}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                    layout === 'list' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Type tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="نوع مطلب">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => updateFilter(() => setCategory(cat))}
                    className={`relative rounded-lg px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                      active ? 'text-white' : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="archiveCategoryTab"
                        className="absolute inset-0 rounded-lg border border-white/20 bg-[linear-gradient(135deg,rgba(59,59,133,0.85),rgba(35,101,53,0.7))]"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>

            <span className="text-[12px] text-slate-400 tabular-nums">
              {toPersianDigits(filtered.length)} نتیجه
            </span>
          </div>
        </div>

        {/* Results */}
        {pageItems.length === 0 ? (
          <div className="liquid-glass-card mt-10 rounded-2xl py-20 text-center">
            <p className="text-[15px] font-semibold text-white">هیچ مطلبی با این فیلترها یافت نشد.</p>
            <button
              type="button"
              onClick={() =>
                updateFilter(() => {
                  setQuery('');
                  setCategory('همه');
                  setDeputySlug('all');
                })
              }
              className="mt-4 rounded-xl border border-white/20 bg-white/[0.10] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-white hover:text-[#070911] transition-colors"
            >
              پاک کردن فیلترها
            </button>
          </div>
        ) : layout === 'grid' ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((item) => {
              const dep = deputies.find((d) => d.slug === item.deputySlug);
              return (
                <article
                  key={item.id}
                  className="liquid-glass-card border-beam-card group flex h-full flex-col overflow-hidden rounded-2xl transition-all duration-200 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.07]"
                >
                  <div className="p-4 pb-0">
                    <ArchMediaFrame
                      label={item.aspectTag}
                      accent={dep?.accentColor}
                      secondary={dep?.secondaryColor}
                      className="h-[168px] w-full"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-[11.5px] text-slate-400">
                      <span className="font-semibold text-[#D5BC91]">
                        {item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatJalaliShort(item.dateISO)}</span>
                    </div>
                    <h2 className="mt-2.5 line-clamp-2 text-[16.5px] font-bold leading-[1.5] text-white">
                      {item.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-[13px] leading-[1.8] text-slate-300">
                      {item.excerpt}
                    </p>
                    <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-3.5 mt-4">
                      <button
                        type="button"
                        onClick={() => onSelectArticle(item)}
                        className="inline-flex items-center gap-1.5 text-[13px] font-bold text-white hover:text-[#57D9E4] transition-colors"
                      >
                        <span>مطالعه کامل</span>
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <span className="text-[11px] text-slate-400">{dep?.shortName}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="liquid-glass-card mt-8 divide-y divide-white/10 overflow-hidden rounded-2xl">
            {pageItems.map((item) => {
              const dep = deputies.find((d) => d.slug === item.deputySlug);
              return (
                <article
                  key={item.id}
                  className="flex flex-col gap-3 p-5 transition-colors hover:bg-white/[0.04] sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-slate-400">
                      <span className="font-semibold text-[#D5BC91]">
                        {item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{dep?.shortName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatJalaliDate(item.dateISO)}</span>
                    </div>
                    <h2 className="text-[16.5px] font-bold text-white">{item.title}</h2>
                    <p className="line-clamp-1 text-[13px] text-slate-300">{item.excerpt}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <span className="inline-flex items-center gap-1 text-[11.5px] text-slate-400 tabular-nums">
                      <Clock className="h-3.5 w-3.5" />
                      {toPersianDigits(item.readMinutes)} دقیقه
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectArticle(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/[0.10] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-white hover:text-[#070911] transition-colors whitespace-nowrap"
                    >
                      <span>مطالعه</span>
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`flex h-10 min-w-10 items-center justify-center rounded-xl border px-3 text-[13px] font-bold tabular-nums transition-colors ${
                  p === safePage
                    ? 'border-white/30 bg-[linear-gradient(135deg,#3B3B85,#236535)] text-white'
                    : 'border-white/12 bg-white/[0.05] text-slate-300 hover:border-white/30 hover:text-white'
                }`}
              >
                {toPersianDigits(p)}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
