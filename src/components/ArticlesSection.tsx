import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Search, Share2, X } from 'lucide-react';
import type { ArticleCategoryKey, ArticleItem, Language } from '../types/portfolio';
import {
  filterByCategoryAndQuery,
  formatNumberForLang,
  pickLocalized,
  splitParagraphs,
} from '../utils/portfolioLogic';
import { CATEGORY_LABELS, getUiCopy } from '../i18n/copy';
import { SafeImage } from './SafeImage';

interface ArticlesSectionProps {
  articles: ArticleItem[];
  lang: Language;
  bookmarkedArticleIds: string[];
  onToggleBookmark: (id: string) => void;
  onShare: (title: string) => void;
  focusedId?: string | null;
  onClearFocus?: () => void;
}

const ARTICLE_CATEGORIES: ArticleCategoryKey[] = ['all', 'dentistry', 'health', 'thoughts'];

export function ArticlesSection({
  articles,
  lang,
  bookmarkedArticleIds,
  onToggleBookmark,
  onShare,
  focusedId,
  onClearFocus,
}: ArticlesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ArticleCategoryKey>('all');
  const [query, setQuery] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<ArticleItem | null>(null);
  const copy = getUiCopy(lang).articles;
  const postsCopy = getUiCopy(lang).posts;

  const filteredArticles = useMemo(
    () =>
      filterByCategoryAndQuery(
        articles,
        activeCategory,
        query,
        (a) => `${a.titleBn} ${a.titleEn} ${a.subtitleBn} ${a.subtitleEn} ${a.bodyBn} ${a.bodyEn}`
      ),
    [articles, activeCategory, query]
  );

  useEffect(() => {
    if (!focusedId) return;
    const match = articles.find((a) => a.id === focusedId);
    if (match) setSelectedArticle(match);
    onClearFocus?.();
  }, [focusedId, articles, onClearFocus]);

  useEffect(() => {
    if (!selectedArticle) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedArticle(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedArticle]);

  return (
    <section
      id="articles"
      className="border-b border-slate-200 bg-white py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0D1117]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
              {copy.title}
            </h2>
            <p className="max-w-xl text-sm text-slate-600 sm:text-base dark:text-slate-400">
              {copy.subtitle}
            </p>
          </div>

          <div className="relative sm:w-64">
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
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-800 dark:bg-[#11161F] dark:text-slate-100 dark:focus:border-blue-500"
            />
          </div>
        </div>

        <div
          role="tablist"
          aria-label={lang === 'en' ? 'Article category filter' : 'আর্টিকেল ক্যাটাগরি ফিল্টার'}
          className="mt-6 flex flex-wrap items-center gap-1 border-b border-slate-200 pb-3 dark:border-slate-800"
        >
          {ARTICLE_CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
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
        </div>

        {filteredArticles.length === 0 ? (
          <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center dark:border-slate-700 dark:bg-[#11161F]">
            <p className="text-sm text-slate-600 dark:text-slate-400">{copy.empty}</p>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {filteredArticles.map((article) => {
              const isBookmarked = bookmarkedArticleIds.includes(article.id);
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

                    <div className="mt-2 flex flex-wrap items-center gap-4">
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
                        onClick={() => onToggleBookmark(article.id)}
                        aria-pressed={isBookmarked}
                        className={`inline-flex min-h-[36px] items-center gap-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          isBookmarked
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                        }`}
                      >
                        <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} aria-hidden="true" />
                        {isBookmarked ? postsCopy.saved : postsCopy.save}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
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
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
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

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleBookmark(selectedArticle.id)}
                  aria-label="Bookmark article"
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 ${
                    bookmarkedArticleIds.includes(selectedArticle.id)
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Bookmark
                    className={`h-4 w-4 ${
                      bookmarkedArticleIds.includes(selectedArticle.id) ? 'fill-current' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onShare(pickLocalized(selectedArticle.titleBn, selectedArticle.titleEn, lang))
                  }
                  aria-label="Share article"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  aria-label="Close article"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto px-6 py-8 sm:px-10">
              <div className="mx-auto max-w-[65ch] space-y-6">
                <h2 className="text-2xl font-bold leading-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                  {pickLocalized(selectedArticle.titleBn, selectedArticle.titleEn, lang)}
                </h2>
                <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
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

                <div className="space-y-4 text-base leading-[1.85] text-slate-700 dark:text-slate-300">
                  {splitParagraphs(
                    pickLocalized(selectedArticle.bodyBn, selectedArticle.bodyEn, lang)
                  ).map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>

                {splitParagraphs(
                  pickLocalized(selectedArticle.takeawaysBn, selectedArticle.takeawaysEn, lang)
                ).length > 0 && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-[#0D1117]">
                    <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {copy.takeaways}
                    </h3>
                    <ul className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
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
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
