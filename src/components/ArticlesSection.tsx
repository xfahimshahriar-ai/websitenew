import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Info, Search, Share2, X } from 'lucide-react';
import type { ArticleCategoryKey, ArticleItem, Language } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import {
  buildShareUrl,
  filterByCategoryAndQuery,
  formatNumberForLang,
  parseInlineBold,
  parseRichBlocks,
  pickLocalized,
  safeLoadJson,
  safeSaveJson,
  splitParagraphs,
  toggleIdInList,
} from '../utils/portfolioLogic';
import { CATEGORY_LABELS, getUiCopy } from '../i18n/copy';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { SafeImage } from './SafeImage';

interface ArticlesSectionProps {
  articles: ArticleItem[];
  lang: Language;
  siteTexts?: SiteTextsDoc;
  focusedId?: string | null;
  onClearFocus?: () => void;
  onToast?: (message: string) => void;
}

type ArticleFilterKey = ArticleCategoryKey | 'saved';

const ARTICLE_CATEGORIES: ArticleCategoryKey[] = ['all', 'dentistry', 'health', 'thoughts'];
const BOOKMARKS_KEY = 'fs_portfolio_bookmarks';
const MAX_VISIBLE_ARTICLES = 5;

function renderInlineBold(text: string) {
  return parseInlineBold(text).map((part, idx) =>
    part.bold ? (
      <strong key={idx} className="font-semibold text-slate-900 dark:text-slate-100">
        {part.text}
      </strong>
    ) : (
      <span key={idx}>{part.text}</span>
    )
  );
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
    const base =
      activeCategory === 'saved'
        ? articles.filter((a) => bookmarks.includes(a.id))
        : articles;
    const catKey = activeCategory === 'saved' ? 'all' : activeCategory;
    return filterByCategoryAndQuery(
      base,
      catKey,
      query,
      (a) => `${a.titleBn} ${a.titleEn} ${a.subtitleBn} ${a.subtitleEn} ${a.bodyBn} ${a.bodyEn}`
    );
  }, [articles, activeCategory, query, bookmarks]);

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
      className="border-b border-slate-200 bg-white py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0D1117]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="mx-auto max-w-2xl space-y-2">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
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
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-800 dark:bg-[#11161F] dark:text-slate-100 dark:focus:border-blue-500 [&::-webkit-search-cancel-button]:hidden"
            />
          </div>
        </div>

        <div
          role="tablist"
          aria-label={lang === 'en' ? 'Article category filter' : 'আর্টিকেল ক্যাটাগরি ফিল্টার'}
          className="mt-6 flex flex-wrap items-center justify-center gap-1 border-b border-slate-200 pb-3 dark:border-slate-800"
        >
          {ARTICLE_CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveCategory(category);
                  setExpanded(false);
                }}
                className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-blue-500 dark:text-slate-950'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                {CATEGORY_LABELS.article[category][lang]}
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
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              activeCategory === 'saved'
                ? 'bg-slate-900 text-white dark:bg-blue-500 dark:text-slate-950'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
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
          <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center dark:border-slate-700 dark:bg-[#11161F]">
            <p className="text-sm text-slate-600 dark:text-slate-400">{copy.empty}</p>
          </div>
        ) : (
          <>
            <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {visibleArticles.map((article) => {
                const title = pickLocalized(article.titleBn, article.titleEn, lang);
                const subtitle = pickLocalized(article.subtitleBn, article.subtitleEn, lang);
                const dateLabel = pickLocalized(article.dateLabelBn, article.dateLabelEn, lang);

                return (
                  <article
                    key={article.id}
                    className="grid gap-6 py-8 md:grid-cols-12 md:items-center"
                  >
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 md:col-span-4 dark:border-slate-800 dark:bg-slate-900">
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
                          {CATEGORY_LABELS.article[article.category][lang]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{dateLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatNumberForLang(article.readMinutes, lang)} {copy.minRead}
                        </span>
                      </div>

                      <h3 className="text-2xl font-bold leading-snug text-slate-900 dark:text-slate-100">
                        <button
                          type="button"
                          onClick={() => setSelectedArticle(article)}
                          className="text-left transition-colors hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:hover:text-blue-400"
                        >
                          {title}
                        </button>
                      </h3>

                      <p className="max-w-2xl text-sm leading-[1.75] text-slate-600 sm:text-base dark:text-slate-300">
                        {subtitle}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedArticle(article)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                          {copy.readMore}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleBookmark(article.id)}
                          aria-pressed={bookmarks.includes(article.id)}
                          className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                            bookmarks.includes(article.id)
                              ? 'text-blue-700 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-300'
                              : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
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
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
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
                  className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-slate-300 bg-white px-6 py-2 text-sm font-medium text-slate-800 transition-colors hover:border-blue-500 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-[#11161F] dark:text-slate-200 dark:hover:border-blue-400 dark:hover:text-blue-400"
                >
                  {expanded ? ui.showLess : ui.showMore}
                </button>
              </div>
            )}
          </>
        )}

        <p className="mt-8 flex items-start gap-2.5 border-t border-slate-200 pt-5 text-xs leading-[1.75] text-slate-500 sm:text-[13px] dark:border-slate-800 dark:text-slate-400">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
          <span>{ui.medicalDisclaimer}</span>
        </p>
      </div>

      {selectedArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={pickLocalized(selectedArticle.titleBn, selectedArticle.titleEn, lang)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm sm:p-6"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="animate-modal-in flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-[#11161F] dark:text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-blue-600 dark:text-blue-400">
                  {CATEGORY_LABELS.article[selectedArticle.category][lang]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{pickLocalized(selectedArticle.dateLabelBn, selectedArticle.dateLabelEn, lang)}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {formatNumberForLang(selectedArticle.readMinutes, lang)} {copy.minRead}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleToggleBookmark(selectedArticle.id)}
                  aria-pressed={bookmarks.includes(selectedArticle.id)}
                  aria-label={bookmarks.includes(selectedArticle.id) ? copy.savedBookmark : copy.saveBookmark}
                  title={bookmarks.includes(selectedArticle.id) ? copy.savedBookmark : copy.saveBookmark}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    bookmarks.includes(selectedArticle.id)
                      ? 'border-blue-300 bg-blue-50 text-blue-600 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-400'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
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
                  title={copy.copyLink}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  aria-label={copy.close}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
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
                <h2 className="text-2xl font-bold leading-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                  {pickLocalized(selectedArticle.titleBn, selectedArticle.titleEn, lang)}
                </h2>
                <p className="text-base leading-[1.8] text-slate-600 sm:text-[17px] dark:text-slate-300">
                  {pickLocalized(selectedArticle.subtitleBn, selectedArticle.subtitleEn, lang)}
                </p>

                {selectedArticle.coverUrl && (
                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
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
                          className="pt-3 text-lg font-bold leading-snug text-slate-900 sm:text-xl dark:text-slate-100"
                        >
                          {renderInlineBold(block.text)}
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
                              <span>{renderInlineBold(item)}</span>
                            </li>
                          ))}
                        </ul>
                      );
                    }
                    return <p key={index}>{renderInlineBold(block.text)}</p>;
                  })}
                </div>

                {splitParagraphs(
                  pickLocalized(selectedArticle.takeawaysBn, selectedArticle.takeawaysEn, lang)
                ).length > 0 && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-[#0D1117]">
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
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {(prevArticle || nextArticle) && (
                  <div className="grid gap-3 border-t border-slate-200 pt-6 sm:grid-cols-2 dark:border-slate-800">
                    {prevArticle && (
                      <button
                        type="button"
                        onClick={() => setSelectedArticle(prevArticle)}
                        className="group flex flex-col items-start gap-1 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition-colors hover:border-blue-400 hover:bg-blue-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-800 dark:bg-[#0D1117] dark:hover:border-blue-500/60 dark:hover:bg-blue-950/20"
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
                        className="group flex flex-col items-end gap-1 rounded-xl border border-slate-200 bg-slate-50 p-4 text-right transition-colors hover:border-blue-400 hover:bg-blue-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:col-start-2 dark:border-slate-800 dark:bg-[#0D1117] dark:hover:border-blue-500/60 dark:hover:bg-blue-950/20"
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
