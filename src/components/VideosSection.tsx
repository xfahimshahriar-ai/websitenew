import { useEffect, useMemo, useState } from 'react';
import { Play, Share2, X } from 'lucide-react';
import type { Language, VideoItem } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import {
  buildShareUrl,
  extractYouTubeId,
  pickLocalized,
  shareOrCopyUrl,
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
import { ExpandableText } from './ExpandableText';
import { SectionHeading } from './SectionHeading';
import { TagFilterBar } from './TagFilterBar';
import { LoveButton } from './LoveButton';
import type { ItemLikesApi } from '../hooks/useItemLikes';

interface VideosSectionProps {
  videos: VideoItem[];
  lang: Language;
  siteTexts?: SiteTextsDoc;
  focusedId?: string | null;
  onClearFocus?: () => void;
  onToast?: (message: string) => void;
  likes: ItemLikesApi;
}

export function VideosSection({
  videos,
  lang,
  siteTexts,
  focusedId,
  onClearFocus,
  onToast,
  likes,
}: VideosSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [descExpanded, setDescExpanded] = useState(false);
  const ui = getUiCopy(lang, siteTexts);
  const copy = ui.videos;
  useBodyScrollLock(Boolean(activeVideo));

  const categoryOptions = useMemo(
    () => getSectionCategoryOptions('video', siteTexts, lang),
    [siteTexts, lang]
  );
  const allTabLabel = useMemo(
    () => getAllCategoryLabel('video', siteTexts, lang),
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

  const filteredVideos = useMemo(
    () =>
      activeCategory === 'all'
        ? videos
        : videos.filter(
            (video) =>
              resolveItemCategoryId('video', video.id, video.category, siteTexts) ===
              activeCategory
          ),
    [videos, activeCategory, siteTexts]
  );

  useEffect(() => {
    if (!focusedId) return;
    const match = videos.find((v) => v.id === focusedId);
    if (match) setActiveVideo(match);
    onClearFocus?.();
  }, [focusedId, videos, onClearFocus]);

  useEffect(() => {
    if (!activeVideo) return;
    setDescExpanded(false);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveVideo(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeVideo]);

  const youtubeId = activeVideo?.youtubeUrl
    ? extractYouTubeId(activeVideo.youtubeUrl)
    : null;

  return (
    <section
      id="videos"
      className="glass-section-alt py-10 sm:py-12"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <SectionHeading title={copy.title} />

          <TagFilterBar
            items={[{ id: 'all', label: allTabLabel }, ...categoryOptions]}
            activeId={activeCategory}
            onSelect={setActiveCategory}
            ariaLabel={lang === 'en' ? 'Video category filter' : 'ভিডিও ক্যাটাগরি ফিল্টার'}
            lang={lang}
            variant="glass"
          />
        </div>

        <div className="mt-6 grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredVideos.map((video) => {
            const title = pickLocalized(video.titleBn, video.titleEn, lang);
            const description = pickLocalized(video.descriptionBn, video.descriptionEn, lang);
            const dateLabel = pickLocalized(video.dateLabelBn, video.dateLabelEn, lang);
            const ytThumb =
              !video.thumbnailUrl && video.youtubeUrl && extractYouTubeId(video.youtubeUrl)
                ? `https://img.youtube.com/vi/${extractYouTubeId(video.youtubeUrl)}/hqdefault.jpg`
                : video.thumbnailUrl;

            return (
              <article
                key={video.id}
                className="glass-card group flex flex-col overflow-hidden rounded-2xl text-left"
              >
                <button
                  type="button"
                  onClick={() => setActiveVideo(video)}
                  aria-label={title}
                  className="relative aspect-video w-full overflow-hidden bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200"
                >
                  <SafeImage
                    src={ytThumb}
                    alt={title}
                    fallbackTitle={title}
                    fallbackVariant={video.artworkVariant ?? 'studio'}
                    className="h-full w-full object-cover md:transition-transform md:duration-300 md:group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/75 bg-white/80 text-slate-950 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.95),0_10px_24px_-6px_rgba(0,0,0,0.4)] md:bg-white/72 md:backdrop-blur-md md:transition-transform md:duration-200 md:group-hover:scale-110">
                      <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                    </span>
                  </div>
                  <span className="absolute bottom-2.5 right-2.5 rounded-md border border-white/20 bg-black/62 px-2 py-0.5 font-mono text-xs text-white md:bg-black/55 md:backdrop-blur-md tabular-nums">
                    {video.duration}
                  </span>
                </button>

                <div className="flex flex-1 flex-col gap-2.5 p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                        {resolveItemCategoryLabel('video', video.id, video.category, siteTexts, lang)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{dateLabel}</span>
                    </div>
                    <LoveButton
                      loved={likes.isLoved('video', video.id)}
                      count={likes.getCount('video', video.id)}
                      lang={lang}
                      compact
                      onToggle={() => void likes.toggleLike('video', video.id)}
                    />
                  </div>

                  <h3 className="w-full break-words text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100">
                    <button
                      type="button"
                      onClick={() => setActiveVideo(video)}
                      className="block w-full text-left transition-colors group-hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:group-hover:text-white dark:focus-visible:ring-slate-200"
                    >
                      {title}
                    </button>
                  </h3>

                  <p className="line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={pickLocalized(activeVideo.titleBn, activeVideo.titleEn, lang)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 sm:p-6 md:bg-black/85 md:backdrop-blur-sm"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="animate-modal-in flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/25 bg-[linear-gradient(155deg,rgba(20,24,31,0.92)_0%,rgba(11,14,19,0.96)_100%)] text-slate-100 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.22),inset_0_-1px_1px_rgba(255,255,255,0.06),0_28px_72px_-16px_rgba(0,0,0,0.72)] md:bg-[linear-gradient(155deg,rgba(20,24,31,0.78)_0%,rgba(11,14,19,0.88)_100%)] md:backdrop-blur-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/15 bg-white/[0.04] px-5 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-slate-300">
                  {resolveItemCategoryLabel('video', activeVideo.id, activeVideo.category, siteTexts, lang)} ·{' '}
                  {pickLocalized(activeVideo.dateLabelBn, activeVideo.dateLabelEn, lang)} ·{' '}
                  {activeVideo.duration}
                </p>
                <h3 className="mt-1 w-full break-words text-lg font-semibold text-white">
                  {pickLocalized(activeVideo.titleBn, activeVideo.titleEn, lang)}
                </h3>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <LoveButton
                  loved={likes.isLoved('video', activeVideo.id)}
                  count={likes.getCount('video', activeVideo.id)}
                  lang={lang}
                  variant="overlay"
                  onToggle={() => void likes.toggleLike('video', activeVideo.id)}
                />
                <button
                  type="button"
                  onClick={async () => {
                    const url = buildShareUrl('video', activeVideo.id);
                    const title = pickLocalized(activeVideo.titleBn, activeVideo.titleEn, lang);
                    const outcome = await shareOrCopyUrl(title, url);
                    if (outcome === 'copied') {
                      onToast?.(ui.toasts.copied);
                    }
                  }}
                  aria-label={lang === 'en' ? 'Share video' : 'ভিডিও শেয়ার করুন'}
                  title={lang === 'en' ? 'Share video' : 'ভিডিও শেয়ার করুন'}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/28 bg-[linear-gradient(155deg,rgba(255,255,255,0.18)_0%,rgba(255,255,255,0.06)_100%)] text-slate-100 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.3),inset_0_-1px_1px_rgba(0,0,0,0.22),0_6px_16px_-6px_rgba(0,0,0,0.45)] transition-[transform,background-color] duration-150 hover:-translate-y-px hover:bg-white/[0.2] hover:text-white active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-200"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  aria-label={copy.close}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/28 bg-[linear-gradient(155deg,rgba(255,255,255,0.18)_0%,rgba(255,255,255,0.06)_100%)] text-slate-100 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.3),inset_0_-1px_1px_rgba(0,0,0,0.22),0_6px_16px_-6px_rgba(0,0,0,0.45)] transition-[transform,background-color] duration-150 hover:-translate-y-px hover:bg-white/[0.2] hover:text-white active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-200"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="relative aspect-video w-full bg-black">
              {youtubeId ? (
                <iframe
                  src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
                  title={pickLocalized(activeVideo.titleBn, activeVideo.titleEn, lang)}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              ) : (
                <>
                  <SafeImage
                    src={activeVideo.thumbnailUrl}
                    alt={pickLocalized(activeVideo.titleBn, activeVideo.titleEn, lang)}
                    fallbackVariant="studio"
                    className="h-full w-full object-cover opacity-70"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 p-6 text-center">
                    <p className="max-w-md text-sm text-slate-200">{copy.previewNote}</p>
                  </div>
                </>
              )}
            </div>

            <div className="space-y-2 p-5 sm:p-6">
              <h4 className="text-sm font-semibold text-white">{copy.description}</h4>
              <ExpandableText
                text={pickLocalized(activeVideo.descriptionBn, activeVideo.descriptionEn, lang)}
                lang={lang}
                maxChars={220}
                maxLines={3}
                preserveNewlines
                expanded={descExpanded}
                onToggle={() => setDescExpanded((prev) => !prev)}
                className="w-full text-sm leading-[1.75] text-slate-300"
                inlineLinkClassName="text-white decoration-white/50 hover:text-white hover:decoration-white"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
