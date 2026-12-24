import { useMemo, useState } from 'react';
import { Share2 } from 'lucide-react';
import type { Language, PostCategoryKey, PostItem } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import {
  buildShareUrl,
  filterByCategoryAndQuery,
  pickLocalized,
} from '../utils/portfolioLogic';
import { CATEGORY_LABELS, getUiCopy } from '../i18n/copy';
import { SafeImage } from './SafeImage';

interface PostsSectionProps {
  posts: PostItem[];
  lang: Language;
  siteTexts?: SiteTextsDoc;
  onToast?: (message: string) => void;
}

const POST_CATEGORIES: PostCategoryKey[] = ['all', 'dental', 'tech', 'personal'];
const MAX_VISIBLE_POSTS = 5;

export function PostsSection({
  posts,
  lang,
  siteTexts,
  onToast,
}: PostsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<PostCategoryKey>('all');
  const [expanded, setExpanded] = useState(false);
  const ui = getUiCopy(lang, siteTexts);
  const copy = ui.posts;

  const handleSharePost = async (post: PostItem) => {
    const url = buildShareUrl('post', post.id);
    if (!url) return;
    const title = pickLocalized(post.titleBn, post.titleEn, lang);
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
        // ignore cancel
      }
    }
  };

  const filteredPosts = useMemo(
    () =>
      filterByCategoryAndQuery(
        posts,
        activeCategory,
        '',
        (post) => `${post.titleBn} ${post.titleEn} ${post.contentBn} ${post.contentEn}`
      ),
    [posts, activeCategory]
  );

  const visiblePosts = expanded ? filteredPosts : filteredPosts.slice(0, MAX_VISIBLE_POSTS);
  const hasMore = filteredPosts.length > MAX_VISIBLE_POSTS;

  return (
    <section
      id="posts"
      className="border-b border-slate-200 bg-slate-50 py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0A0D12]"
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

          <div
            role="tablist"
            aria-label={lang === 'en' ? 'Post category filter' : 'পোস্ট ক্যাটাগরি ফিল্টার'}
            className="flex flex-wrap items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#11161F]"
          >
            {POST_CATEGORIES.map((category) => {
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
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-blue-500 dark:text-slate-950'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {CATEGORY_LABELS.post[category][lang]}
                </button>
              );
            })}
          </div>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-[#11161F]">
            <p className="text-sm text-slate-600 dark:text-slate-400">{copy.empty}</p>
          </div>
        ) : (
          <>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {visiblePosts.map((post) => {
                const title = pickLocalized(post.titleBn, post.titleEn, lang);
                const content = pickLocalized(post.contentBn, post.contentEn, lang);
                const dateLabel = pickLocalized(post.dateLabelBn, post.dateLabelEn, lang);

                return (
                  <article
                    key={post.id}
                    id={`item-post-${post.id}`}
                    className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#11161F] dark:hover:border-slate-700"
                  >
                    {post.imageUrl && (
                      <div className="aspect-[16/9] w-full overflow-hidden border-b border-slate-200 dark:border-slate-800">
                        <SafeImage
                          src={post.imageUrl}
                          alt={title}
                          fallbackTitle={title}
                          fallbackVariant="grid"
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                        />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col gap-3 p-6">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-blue-600 dark:text-blue-400">
                            {CATEGORY_LABELS.post[post.category][lang]}
                          </span>
                          {dateLabel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{dateLabel}</span>
                            </>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleSharePost(post)}
                          aria-label={ui.articles.copyLink}
                          title={ui.articles.copyLink}
                          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        >
                          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <h3 className="text-xl font-semibold leading-snug text-slate-900 dark:text-slate-100">
                        {title}
                      </h3>

                      <p className="text-[15px] leading-[1.82] text-slate-600 dark:text-slate-200/95">
                        {content}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>

            {hasMore && (
              <div className="mt-8 flex justify-center">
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
      </div>
    </section>
  );
}
