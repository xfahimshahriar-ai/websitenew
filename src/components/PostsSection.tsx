import { useMemo, useState } from 'react';
import { Bookmark, Heart, Share2 } from 'lucide-react';
import type { Language, PostCategoryKey, PostItem } from '../types/portfolio';
import {
  filterByCategoryAndQuery,
  pickLocalized,
} from '../utils/portfolioLogic';
import { CATEGORY_LABELS, getUiCopy } from '../i18n/copy';
import { SafeImage } from './SafeImage';

interface PostsSectionProps {
  posts: PostItem[];
  lang: Language;
  likedPostIds: string[];
  bookmarkedPostIds: string[];
  onToggleLike: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onShare: (title: string) => void;
}

const POST_CATEGORIES: PostCategoryKey[] = ['all', 'dental', 'tech', 'personal'];

export function PostsSection({
  posts,
  lang,
  likedPostIds,
  bookmarkedPostIds,
  onToggleLike,
  onToggleBookmark,
  onShare,
}: PostsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<PostCategoryKey>('all');
  const copy = getUiCopy(lang).posts;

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

  return (
    <section
      id="posts"
      className="border-b border-slate-200 bg-slate-50 py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0A0D12]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
              {copy.title}
            </h2>
            <p className="max-w-xl text-sm text-slate-600 sm:text-base dark:text-slate-400">
              {copy.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={lang === 'en' ? 'Post category filter' : 'পোস্ট ক্যাটাগরি ফিল্টার'}
            className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#11161F]"
          >
            {POST_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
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
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {filteredPosts.map((post) => {
              const isLiked = likedPostIds.includes(post.id);
              const isBookmarked = bookmarkedPostIds.includes(post.id);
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

                  <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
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

                      <h3 className="text-xl font-semibold leading-snug text-slate-900 dark:text-slate-100">
                        {title}
                      </h3>

                      <p className="text-sm leading-[1.75] text-slate-600 dark:text-slate-300">
                        {content}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800/80">
                      <button
                        type="button"
                        onClick={() => onToggleLike(post.id)}
                        aria-pressed={isLiked}
                        aria-label={`${isLiked ? 'Unlike' : 'Like'} ${title}`}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          isLiked
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} aria-hidden="true" />
                        <span>{isLiked ? copy.liked : copy.like}</span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(post.id)}
                          aria-pressed={isBookmarked}
                          aria-label={`${isBookmarked ? copy.saved : copy.save} ${title}`}
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                            isBookmarked
                              ? 'text-blue-600 dark:text-blue-400'
                              : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                          }`}
                        >
                          <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onShare(title)}
                          aria-label={`Share ${title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                        >
                          <Share2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
