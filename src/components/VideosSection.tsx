import { useEffect, useMemo, useState } from 'react';
import { Play, X } from 'lucide-react';
import type { Language, VideoItem } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import {
  extractYouTubeId,
  pickLocalized,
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

interface VideosSectionProps {
  videos: VideoItem[];
  lang: Language;
  siteTexts?: SiteTextsDoc;
  focusedId?: string | null;
  onClearFocus?: () => void;
}

export function VideosSection({
  videos,
  lang,
  siteTexts,
  focusedId,
  onClearFocus,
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
      className="border-b border-[#E2DDD2] bg-[#EFECE3] py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0A0D12]"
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

          <div
            role="tablist"
            aria-label={lang === 'en' ? 'Video category filter' : 'ভিডিও ক্যাটাগরি ফিল্টার'}
            className="glass-tablist flex flex-wrap items-center justify-center gap-1 rounded-xl p-1"
          >
            {[{ id: 'all', label: allTabLabel }, ...categoryOptions].map((category) => {
              const isActive = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category.id)}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium ${
                    isActive ? 'btn-glass-tab-active' : 'btn-glass-tab'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredVideos.map((video) => {
            const title = pickLocalized(video.titleBn, video.titleEn, lang);
            const description = pickLocalized(video.descriptionBn, video.descriptionEn, lang);
            const dateLabel = pickLocalized(video.dateLabelBn, video.dateLabelEn, lang);
            const ytThumb =
              !video.thumbnailUrl && video.youtubeUrl && extractYouTubeId(video.youtubeUrl)
                ? `https://img.youtube.com/vi/${extractYouTubeId(video.youtubeUrl)}/hqdefault.jpg`
                : video.thumbnailUrl;

            return (
              <button
                key={video.id}
                type="button"
                onClick={() => setActiveVideo(video)}
                aria-label={title}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#E2DDD2] bg-[#FAF8F3] text-left transition-colors hover:border-[#CFC8BA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-800 dark:bg-[#11161F] dark:hover:border-slate-700"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                  <SafeImage
                    src={ytThumb}
                    alt={title}
                    fallbackTitle={title}
                    fallbackVariant={video.artworkVariant ?? 'studio'}
                    className="h-full w-full object-cover md:transition-transform md:duration-300 md:group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-white/90 text-slate-900 shadow-lg md:bg-white/85 md:backdrop-blur-md md:transition-transform md:duration-200 md:group-hover:scale-110">
                      <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                    </span>
                  </div>
                  <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/75 px-2 py-0.5 font-mono text-xs text-white md:backdrop-blur-sm tabular-nums">
                    {video.duration}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-2.5 p-5">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-blue-600 dark:text-blue-400">
                      {resolveItemCategoryLabel('video', video.id, video.category, siteTexts, lang)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{dateLabel}</span>
                  </div>

                  <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-slate-900 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                    {title}
                  </h3>

                  <p className="line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {description}
                  </p>
                </div>
              </button>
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
            className="animate-modal-in flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-[#0F141C] text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-4">
              <div>
                <p className="text-xs text-blue-400">
                  {resolveItemCategoryLabel('video', activeVideo.id, activeVideo.category, siteTexts, lang)} ·{' '}
                  {pickLocalized(activeVideo.dateLabelBn, activeVideo.dateLabelEn, lang)} ·{' '}
                  {activeVideo.duration}
                </p>
                <h3 className="mt-1 text-lg font-semibold text-white">
                  {pickLocalized(activeVideo.titleBn, activeVideo.titleEn, lang)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label={copy.close}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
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
              {(() => {
                const desc = pickLocalized(activeVideo.descriptionBn, activeVideo.descriptionEn, lang);
                const isLong = desc.length > 220;
                return (
                  <>
                    <p
                      className={`text-sm leading-[1.75] text-slate-300 ${
                        isLong && !descExpanded ? 'line-clamp-3' : ''
                      }`}
                    >
                      <RichText text={desc} preserveNewlines />
                    </p>
                    {isLong && (
                      <button
                        type="button"
                        onClick={() => setDescExpanded((prev) => !prev)}
                        className="mt-1 inline-flex min-h-[32px] items-center rounded-lg border border-white/15 bg-white/[0.08] px-3 text-xs font-medium text-blue-300 transition-colors hover:bg-white/[0.14] md:backdrop-blur-md"
                      >
                        {descExpanded ? ui.showLess : ui.showMore}
                      </button>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
