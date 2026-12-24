import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Info, Search, Share2, X } from 'lucide-react';
import type { ArticleItem, Language } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import {
  buildShareUrl,
  formatNumberForLang,
  parseRichBlocks,
  pickLocalized,
  safeLoadJson,
  safeSaveJson,
  splitParagraphs,
  toggleIdInList,
} from '../utils/portfolioLogic';
import {
  getAllCategoryLabel,
  getSectionCategoryOptions,
  resolveItemCategoryId,
  resolveItemCategoryLabel,
} from '../utils/customCategories';
import { getUiCopy } from '../i18n/copy';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { SafeImage } from './SafeImage';
import { RichText } from './RichText';

interface ArticlesSectionProps {
  articles: ArticleItem[];
  lang: Language;
  siteTexts?: SiteTextsDoc;
  focusedId?: string | null;
  onClearFocus?: () => void;
  onToast?: (message: string) => void;
}

type ArticleFilterKey = string;

const BOOKMARKS_KEY = 'fs_portfolio_bookmarks';
const MAX_VISIBLE_ARTICLES = 5;

function renderInlineRich(text: string) {
  return <RichText text={text} />;
}

export function ArticlesSection({
  articles,
  lang,
  siteTexts,
  focusedId,
  onClearFocus,
  onToast,
}: ArticlesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ArticleFilterKey>('all');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<ArticleItem | null>(null);
  const [readProgress, setReadProgress] = useState(0);
  const [bookmarks, setBookmarks] = useState<string[]>(() =>
    typeof window === 'undefined'
      ? []
      : safeLoadJson<string[]>(window.localStorage, BOOKMARKS_KEY, [])
  );
  const readerScrollRef = useRef<HTMLDivElement | null>(null);
  const ui = getUiCopy(lang, siteTexts);
  const copy = ui.articles;

  const categoryOptions = useMemo(
    () => getSectionCategoryOptions('article', siteTexts, lang),
    [siteTexts, lang]
  );
  const allTabLabel = useMemo(
    () => getAllCategoryLabel('article', siteTexts, lang),
    [siteTexts, lang]
  );

  useEffect(() => {
    if (
      activeCategory !== 'all' &&
      activeCategory !== 'saved' &&
      !categoryOptions.some((opt) => opt.id === activeCategory)
    ) {
      setActiveCategory('all');
    }
  }, [activeCategory, categoryOptions]);

  useBodyScrollLock(Boolean(selectedArticle));

  const handleToggleBookmark = (id: string) => {
    setBookmarks((prev) => {
      const next = toggleIdInList(prev, id);
      if (typeof window !== 'undefined') {
        safeSaveJson(window.localStorage, BOOKMARKS_KEY, next);
      }
      return next;
    });
  };

  const handleShareArticle = async (article: ArticleItem) => {
    const url = buildShareUrl('article', article.id);
    if (!url) return;
    const title = pickLocalized(article.titleBn, article.titleEn, lang);
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        onToast?.(ui.toasts.copied);
      }
    } catch {
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          await navigator.clipboard.writeText(url);
          onToast?.(ui.toasts.copied);
        }
      } catch {
        // user cancelled share dialog or clipboard blocked
      }
    }
  };

  const filteredArticles = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const base =
      activeCategory === 'saved'
        ? articles.filter((a) => bookmarks.includes(a.id))
        : activeCategory === 'all'
          ? articles
          : articles.filter(
              (a) =>
                resolveItemCategoryId('article', a.id, a.category, siteTexts) ===
                activeCategory
            );
    if (!normalizedQuery) return base;
    return base.filter((a) =>
      `${a.titleBn} ${a.titleEn} ${a.subtitleBn} ${a.subtitleEn} ${a.bodyBn} ${a.bodyEn}`
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [articles, activeCategory, query, bookmarks, siteTexts]);

  const visibleArticles =
    expanded || query.trim()
      ? filteredArticles
      : filteredArticles.slice(0, MAX_VISIBLE_ARTICLES);
  const hasMore = !query.trim() && filteredArticles.length > MAX_VISIBLE_ARTICLES;

  const selectedIndex = useMemo(() => {
    if (!selectedArticle) return -1;
    return articles.findIndex((a) => a.id === selectedArticle.id);
  }, [articles, selectedArticle]);

  const prevArticle =
    selectedIndex !== -1 && articles.length > 1
      ? articles[(selectedIndex - 1 + articles.length) % articles.length]
      : null;

  const nextArticle =
    selectedIndex !== -1 && articles.length > 1
      ? articles[(selectedIndex + 1) % articles.length]
      : null;

  useEffect(() => {
    if (!focusedId) return;
    const match = articles.find((a) => a.id === focusedId);
    if (match) setSelectedArticle(match);
    onClearFocus?.();
  }, [focusedId, articles, onClearFocus]);

  useEffect(() => {
    if (!selectedArticle) return;
    setReadProgress(0);
    if (readerScrollRef.current) {
      readerScrollRef.current.scrollTop = 0;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedArticle(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedArticle]);

  const handleReaderScroll = () => {
    const el = readerScrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setReadProgress(1);
      return;
    }
    setReadProgress(Math.min(1, Math.max(0, el.scrollTop / maxScroll)));
  };

  return (
    <section
      id="articles"
      className="border-b border-[#E2DDD2] bg-[#F5F2EB] py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0D1117]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="mx-auto max-w-2xl space-y-2">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
              {copy.title}
            </h2>
            <p className="text-sm text-slate-600 sm:text-base dark:text-slate-400">
              {copy.subtitle}
            </p>
          </div>

          <div className="relative w-full max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="article-search" className="sr-only">
              {copy.searchPlaceholder}
            </label>
            <input
              id="article-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="h-10 w-full rounded-xl border border-[#DDD7CB] bg-[#FAF8F3] pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-[#FAF8F3] focus:outline-none focus:ring-2 focus:ring-blue-600/20 md:bg-[#FAF8F3]/80 md:backdrop-blur-sm dark:border-slate-800 dark:bg-[#11161F] dark:text-slate-100 dark:focus:border-blue-500 [&::-webkit-search-cancel-button]:hidden"
            />
          </div>
        </div>

        <div
          role="tablist"
          aria-label={lang === 'en' ? 'Article category filter' : 'আর্টিকেল ক্যাটাগরি ফিল্টার'}
          className="mt-6 flex flex-wrap items-center justify-center gap-1.5 border-b border-[#E2DDD2] pb-3.5 dark:border-slate-800"
        >
          {[{ id: 'all', label: allTabLabel }, ...categoryOptions].map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveCategory(category.id);
                  setExpanded(false);
                }}
                className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium ${
                  isActive ? 'btn-glass-tab-active' : 'btn-glass-tab'
                }`}
              >
                {category.label}
              </button>
            );
          })}
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'saved'}
            onClick={() => {
              setActiveCategory('saved');
              setExpanded(false);
            }}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium ${
              activeCategory === 'saved' ? 'btn-glass-tab-active' : 'btn-glass-tab'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.savedFilter}</span>
            {bookmarks.length > 0 && (
              <span className="tabular-nums opacity-75">
                ({formatNumberForLang(bookmarks.length, lang)})
              </span>
            )}
          </button>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="mt-10 rounded-xl border border-dashed border-[#D2CBBF] bg-[#FAF8F3] p-12 text-center dark:border-slate-700 dark:bg-[#11161F]">
            <p className="text-sm text-slate-600 dark:text-slate-400">{copy.empty}</p>
          </div>
        ) : (
          <>
            <div className="mt-4 divide-y divide-[#E2DDD2] dark:divide-slate-800">
              {visibleArticles.map((article) => {
                const title = pickLocalized(article.titleBn, article.titleEn, lang);
                const subtitle = pickLocalized(article.subtitleBn, article.subtitleEn, lang);
                const dateLabel = pickLocalized(article.dateLabelBn, article.dateLabelEn, lang);

                return (
                  <article
                    key={article.id}
                    className="grid gap-6 py-8 md:grid-cols-12 md:items-center"
                  >
                    <div className="overflow-hidden rounded-xl border border-[#DDD7CB] bg-[#EAE5DA] md:col-span-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="aspect-[4/3] w-full">
                        <SafeImage
                          src={article.coverUrl}
                          alt={title}
                          fallbackTitle={title}
                          fallbackVariant={article.artworkVariant ?? 'editorial'}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 md:col-span-8">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-blue-600 dark:text-blue-400">
                          {resolveItemCategoryLabel('article', article.id, article.category, siteTexts, lang)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{dateLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatNumberForLang(article.readMinutes, lang)} {copy.minRead}
                        </span>
                      </div>

                      <h3 className="text-2xl font-semibold leading-snug text-slate-900 dark:text-slate-100">
                        <button
                          type="button"
                          onClick={() => setSelectedArticle(article)}
                          className="line-clamp-2 text-left transition-colors hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:hover:text-blue-400"
                        >
                          {title}
                        </button>
                      </h3>

                      <p className="line-clamp-3 max-w-2xl text-sm leading-[1.78] text-slate-600 sm:text-base dark:text-slate-300">
                        <RichText text={subtitle} />
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedArticle(article)}
                          className="btn-glass-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-medium sm:text-sm"
                        >
                          {copy.readMore}
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleBookmark(article.id)}
                          aria-pressed={bookmarks.includes(article.id)}
                          className={`btn-glass inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium ${
                            bookmarks.includes(article.id)
                              ? 'border-blue-400/60 text-blue-700 dark:border-blue-400/50 dark:text-blue-300'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <Bookmark
                            className={`h-3.5 w-3.5 ${bookmarks.includes(article.id) ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                          <span>
                            {bookmarks.includes(article.id) ? copy.savedBookmark : copy.saveBookmark}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleShareArticle(article)}
                          className="btn-glass inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{copy.share}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {hasMore && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="btn-glass inline-flex min-h-[42px] items-center justify-center rounded-xl px-6 py-2 text-sm font-medium hover:text-blue-600 dark:hover:text-blue-400"
                >
                  {expanded ? ui.showLess : ui.showMore}
                </button>
              </div>
            )}
          </>
        )}

        <p className="mt-8 flex items-start gap-2.5 border-t border-[#E2DDD2] pt-5 text-xs leading-[1.75] text-slate-500 sm:text-[13px] dark:border-slate-800 dark:text-slate-400">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
          <span>{ui.medicalDisclaimer}</span>
        </p>
      </div>

      {selectedArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={pickLocalized(selectedArticle.titleBn, selectedArticle.titleEn, lang)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-3 sm:p-6 md:bg-black/70 md:backdrop-blur-sm"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="animate-modal-in flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#DDD7CB] bg-[#FAF8F3] text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-[#11161F] dark:text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative flex items-center justify-between border-b border-[#E2DDD2] px-5 py-3.5 sm:px-6 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {pickLocalized(selectedArticle.dateLabelBn, selectedArticle.dateLabelEn, lang)}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleBookmark(selectedArticle.id)}
                  aria-pressed={bookmarks.includes(selectedArticle.id)}
                  aria-label={bookmarks.includes(selectedArticle.id) ? copy.savedBookmark : copy.saveBookmark}
                  title={bookmarks.includes(selectedArticle.id) ? copy.savedBookmark : copy.saveBookmark}
                  className={`btn-glass flex h-9 w-9 items-center justify-center rounded-xl ${
                    bookmarks.includes(selectedArticle.id)
                      ? 'border-blue-400/60 text-blue-600 dark:border-blue-400/50 dark:text-blue-400'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Bookmark
                    className={`h-4 w-4 ${bookmarks.includes(selectedArticle.id) ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => void handleShareArticle(selectedArticle)}
                  aria-label={copy.share}
                  title={copy.share}
                  className="btn-glass flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 dark:text-slate-300"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  aria-label={copy.close}
                  title={copy.close}
                  className="btn-glass flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 dark:text-slate-300"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-transparent"
              >
                <div
                  className="h-full w-full origin-left bg-blue-600 transition-transform duration-75 ease-out dark:bg-blue-400"
                  style={{ transform: `scaleX(${readProgress})` }}
                />
              </div>
            </div>

            <div
              ref={readerScrollRef}
              onScroll={handleReaderScroll}
              className="overflow-y-auto px-6 py-8 sm:px-10"
            >
              <div className="mx-auto max-w-[65ch] space-y-6">
                <h2 className="text-2xl font-semibold leading-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                  {pickLocalized(selectedArticle.titleBn, selectedArticle.titleEn, lang)}
                </h2>
                <p className="text-base leading-[1.8] text-slate-600 sm:text-[17px] dark:text-slate-300">
                  <RichText text={pickLocalized(selectedArticle.subtitleBn, selectedArticle.subtitleEn, lang)} preserveNewlines />
                </p>

                {selectedArticle.coverUrl && (
                  <div className="overflow-hidden rounded-xl border border-[#E2DDD2] dark:border-slate-800">
                    <SafeImage
                      src={selectedArticle.coverUrl}
                      alt={pickLocalized(selectedArticle.titleBn, selectedArticle.titleEn, lang)}
                      fallbackVariant="editorial"
                      className="aspect-[16/9] w-full object-cover"
                    />
                  </div>
                )}

                <div className="space-y-4 text-base leading-[1.9] text-slate-700 sm:text-[17px] dark:text-slate-200/95">
                  {parseRichBlocks(
                    pickLocalized(selectedArticle.bodyBn, selectedArticle.bodyEn, lang)
                  ).map((block, index) => {
                    if (block.type === 'heading') {
                      return (
                        <h4
                          key={index}
                          className="pt-3 text-lg font-semibold leading-snug text-slate-900 sm:text-xl dark:text-slate-100"
                        >
                          {renderInlineRich(block.text)}
                        </h4>
                      );
                    }
                    if (block.type === 'list') {
                      return (
                        <ul key={index} className="space-y-2 pl-1">
                          {block.items.map((item, itemIdx) => (
                            <li key={itemIdx} className="flex gap-2.5">
                              <span
                                aria-hidden="true"
                                className="text-blue-600 dark:text-blue-400"
                              >
                                •
                              </span>
                              <span>{renderInlineRich(item)}</span>
                            </li>
                          ))}
                        </ul>
                      );
                    }
                    return <p key={index}>{renderInlineRich(block.text)}</p>;
                  })}
                </div>

                {splitParagraphs(
                  pickLocalized(selectedArticle.takeawaysBn, selectedArticle.takeawaysEn, lang)
                ).length > 0 && (
                  <div className="rounded-xl border border-[#E2DDD2] bg-[#EFECE3] p-5 dark:border-slate-800 dark:bg-[#0D1117]">
                    <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {copy.takeaways}
                    </h3>
                    <ul className="space-y-2.5 text-sm leading-[1.8] text-slate-700 sm:text-[15px] dark:text-slate-300">
                      {splitParagraphs(
                        pickLocalized(selectedArticle.takeawaysBn, selectedArticle.takeawaysEn, lang)
                      ).map((point, index) => (
                        <li key={index} className="flex gap-2.5">
                          <span aria-hidden="true" className="text-blue-600 dark:text-blue-400">
                            —
                          </span>
                          <span>{renderInlineRich(point)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {(prevArticle || nextArticle) && (
                  <div className="grid gap-3 border-t border-[#E2DDD2] pt-6 sm:grid-cols-2 dark:border-slate-800">
                    {prevArticle && (
                      <button
                        type="button"
                        onClick={() => setSelectedArticle(prevArticle)}
                        className="btn-glass group flex flex-col items-start gap-1 rounded-xl p-4 text-left"
                      >
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 group-hover:text-blue-600 dark:text-slate-400 dark:group-hover:text-blue-400">
                          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          {copy.prevArticle}
                        </span>
                        <span className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
                          {pickLocalized(prevArticle.titleBn, prevArticle.titleEn, lang)}
                        </span>
                      </button>
                    )}

                    {nextArticle && (
                      <button
                        type="button"
                        onClick={() => setSelectedArticle(nextArticle)}
                        className="btn-glass group flex flex-col items-end gap-1 rounded-xl p-4 text-right sm:col-start-2"
                      >
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 group-hover:text-blue-600 dark:text-slate-400 dark:group-hover:text-blue-400">
                          {copy.nextArticle}
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
                          {pickLocalized(nextArticle.titleBn, nextArticle.titleEn, lang)}
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
