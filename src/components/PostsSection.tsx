import { useEffect, useMemo, useState } from 'react';
import { Share2 } from 'lucide-react';
import type { Language, PostItem } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import {
  buildShareUrl,
  pickLocalized,
} from '../utils/portfolioLogic';
import {
  getAllCategoryLabel,
  getSectionCategoryOptions,
  resolveItemCategoryId,
  resolveItemCategoryLabel,
} from '../utils/customCategories';
import { getUiCopy } from '../i18n/copy';
import { SafeImage } from './SafeImage';
import { RichText } from './RichText';
import { SectionHeading } from './SectionHeading';
import { TagFilterBar } from './TagFilterBar';
import { LoveButton } from './LoveButton';
import type { ItemLikesApi } from '../hooks/useItemLikes';

interface PostsSectionProps {
  posts: PostItem[];
  lang: Language;
  siteTexts?: SiteTextsDoc;
  focusedId?: string | null;
  onClearFocus?: () => void;
  onToast?: (message: string) => void;
  likes: ItemLikesApi;
}

const MAX_VISIBLE_POSTS = 5;

export function PostsSection({
  posts,
  lang,
  siteTexts,
  focusedId,
  onClearFocus,
  onToast,
  likes,
}: PostsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [expanded, setExpanded] = useState(false);
  const [expandedPostIds, setExpandedPostIds] = useState<Record<string, boolean>>({});
  const ui = getUiCopy(lang, siteTexts);
  const copy = ui.posts;

  const categoryOptions = useMemo(
    () => getSectionCategoryOptions('post', siteTexts, lang),
    [siteTexts, lang]
  );
  const allTabLabel = useMemo(
    () => getAllCategoryLabel('post', siteTexts, lang),
    [siteTexts, lang]
  );

  useEffect(() => {
    if (
      activeCategory !== 'all' &&
      !categoryOptions.some((opt) => opt.id === activeCategory)
    ) {
      setActiveCategory('all');
    }
  }, [activeCategory, categoryOptions]);

  useEffect(() => {
    if (!focusedId) return;
    if (!posts.some((p) => p.id === focusedId)) {
      onClearFocus?.();
      return;
    }
    setActiveCategory('all');
    setExpanded(true);
    setExpandedPostIds((prev) => ({ ...prev, [focusedId]: true }));
    const timer = window.setTimeout(() => {
      document
        .getElementById(`item-post-${focusedId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      onClearFocus?.();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [focusedId, posts, onClearFocus]);

  const togglePostExpand = (id: string) => {
    setExpandedPostIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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
      activeCategory === 'all'
        ? posts
        : posts.filter(
            (post) =>
              resolveItemCategoryId('post', post.id, post.category, siteTexts) ===
              activeCategory
          ),
    [posts, activeCategory, siteTexts]
  );

  const visiblePosts = expanded ? filteredPosts : filteredPosts.slice(0, MAX_VISIBLE_POSTS);
  const hasMore = filteredPosts.length > MAX_VISIBLE_POSTS;

  return (
    <section
      id="posts"
      className="border-b border-[#E2DDD2] bg-[#EFECE3] py-10 sm:py-12 dark:border-slate-800/80 dark:bg-[#0A0D12]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <SectionHeading title={copy.title} />

          <TagFilterBar
            items={[{ id: 'all', label: allTabLabel }, ...categoryOptions]}
            activeId={activeCategory}
            onSelect={(id) => {
              setActiveCategory(id);
              setExpanded(false);
            }}
            ariaLabel={lang === 'en' ? 'Post category filter' : 'পোস্ট ক্যাটাগরি ফিল্টার'}
            lang={lang}
            variant="glass"
          />
        </div>

        {filteredPosts.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-[#D2CBBF] bg-[#FAF8F3] p-8 text-center dark:border-slate-700 dark:bg-[#11161F]">
            <p className="text-sm text-slate-600 dark:text-slate-400">{copy.empty}</p>
          </div>
        ) : (
          <>
            <div className="mt-6 grid gap-4 sm:gap-5 md:grid-cols-2">
              {visiblePosts.map((post) => {
                const title = pickLocalized(post.titleBn, post.titleEn, lang);
                const content = pickLocalized(post.contentBn, post.contentEn, lang);
                const dateLabel = pickLocalized(post.dateLabelBn, post.dateLabelEn, lang);
                const isLong = content.length > 170 || content.includes('\n');
                const isPostExpanded = Boolean(expandedPostIds[post.id]);

                return (
                  <article
                    key={post.id}
                    id={`item-post-${post.id}`}
                    className="flex flex-col overflow-hidden rounded-xl border border-[#E2DDD2] bg-[#FAF8F3] transition-colors hover:border-[#CFC8BA] dark:border-slate-800 dark:bg-[#11161F] dark:hover:border-slate-700"
                  >
                    {post.imageUrl && (
                      <div className="aspect-[16/9] w-full overflow-hidden border-b border-[#E2DDD2] dark:border-slate-800">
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
                            {resolveItemCategoryLabel('post', post.id, post.category, siteTexts, lang)}
                          </span>
                          {dateLabel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{dateLabel}</span>
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <LoveButton
                            loved={likes.isLoved('post', post.id)}
                            count={likes.getCount('post', post.id, post.likes)}
                            lang={lang}
                            compact
                            onToggle={() => void likes.toggleLike('post', post.id, post.likes)}
                          />
                          <button
                            type="button"
                            onClick={() => void handleSharePost(post)}
                            aria-label={ui.articles.copyLink}
                            title={ui.articles.copyLink}
                            className="btn-glass flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
                          >
                            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <h3 className="line-clamp-2 text-xl font-semibold leading-snug text-slate-900 dark:text-slate-100">
                        {title}
                      </h3>

                      <p
                        className={`text-[15px] leading-[1.82] text-slate-700 dark:text-slate-200/95 ${
                          isLong && !isPostExpanded ? 'line-clamp-3' : ''
                        }`}
                      >
                        <RichText text={content} preserveNewlines />
                      </p>

                      {isLong && (
                        <div className="mt-auto pt-1">
                          <button
                            type="button"
                            onClick={() => togglePostExpand(post.id)}
                            className="btn-glass inline-flex min-h-[34px] items-center rounded-lg px-3.5 py-1 text-xs font-medium text-blue-700 dark:text-blue-300"
                          >
                            {isPostExpanded ? ui.showLess : ui.showMore}
                          </button>
                        </div>
                      )}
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
                  className="btn-glass inline-flex min-h-[42px] items-center justify-center rounded-xl px-6 py-2 text-sm font-medium hover:text-blue-600 dark:hover:text-blue-400"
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
