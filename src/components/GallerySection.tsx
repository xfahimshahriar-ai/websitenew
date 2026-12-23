import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, MapPin, X } from 'lucide-react';
import type { GalleryCategoryKey, GalleryItem, Language } from '../types/portfolio';
import { filterByCategoryAndQuery, pickLocalized } from '../utils/portfolioLogic';
import { CATEGORY_LABELS, getUiCopy } from '../i18n/copy';
import { SafeImage } from './SafeImage';

interface GallerySectionProps {
  items: GalleryItem[];
  lang: Language;
  focusedId?: string | null;
  onClearFocus?: () => void;
}

const GALLERY_CATEGORIES: GalleryCategoryKey[] = ['all', 'campus', 'clinical', 'city', 'design'];

export function GallerySection({
  items,
  lang,
  focusedId,
  onClearFocus,
}: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<GalleryCategoryKey>('all');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const copy = getUiCopy(lang).gallery;

  const filteredItems = useMemo(
    () =>
      filterByCategoryAndQuery(
        items,
        activeCategory,
        '',
        (item) => `${item.titleBn} ${item.titleEn} ${item.locationBn} ${item.locationEn}`
      ),
    [items, activeCategory]
  );

  useEffect(() => {
    if (!focusedId) return;
    setActiveCategory('all');
    const idx = items.findIndex((i) => i.id === focusedId);
    if (idx !== -1) {
      setSelectedIndex(idx);
    }
    onClearFocus?.();
  }, [focusedId, items, onClearFocus]);

  const activeItem =
    selectedIndex !== null ? filteredItems[selectedIndex] ?? null : null;

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedIndex(null);
      } else if (event.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      } else if (event.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, filteredItems.length]);

  return (
    <section
      id="gallery"
      className="border-b border-slate-200 bg-white py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0D1117]"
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
            aria-label={lang === 'en' ? 'Gallery category filter' : 'গ্যালারি ক্যাটাগরি ফিল্টার'}
            className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#11161F]"
          >
            {GALLERY_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveCategory(category);
                    setSelectedIndex(null);
                  }}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-blue-500 dark:text-slate-950'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {CATEGORY_LABELS.gallery[category][lang]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:auto-rows-[240px]">
          {filteredItems.map((item, idx) => {
            const isFeatured = activeCategory === 'all' && item.featured && idx === 0;
            const title = pickLocalized(item.titleBn, item.titleEn, lang);
            const dateLabel = pickLocalized(item.dateLabelBn, item.dateLabelEn, lang);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`${title}`}
                className={`group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:border-slate-800 dark:bg-slate-900 dark:focus-visible:ring-offset-[#0D1117] ${
                  isFeatured
                    ? 'aspect-[4/3] sm:col-span-2 lg:aspect-auto lg:row-span-2'
                    : 'aspect-[4/3] lg:aspect-auto'
                }`}
              >
                <SafeImage
                  src={item.imageUrl}
                  alt={title}
                  fallbackTitle={title}
                  fallbackVariant={item.artworkVariant ?? 'monolith'}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent opacity-90 transition-opacity group-hover:opacity-100" />
                <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-black/50 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                  <Expand className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <p className="text-xs text-slate-200/90">
                    {CATEGORY_LABELS.gallery[item.category][lang]} · {dateLabel}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-white sm:text-lg">
                    {title}
                  </h3>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {activeItem && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={pickLocalized(activeItem.titleBn, activeItem.titleEn, lang)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm sm:p-6"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="animate-modal-in relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-[#0F141C] text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
              <div className="min-w-0">
                <h3 className="truncate text-base font-semibold text-white sm:text-lg">
                  {pickLocalized(activeItem.titleBn, activeItem.titleEn, lang)}
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>{CATEGORY_LABELS.gallery[activeItem.category][lang]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    {pickLocalized(activeItem.locationBn, activeItem.locationEn, lang)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{pickLocalized(activeItem.dateLabelBn, activeItem.dateLabelEn, lang)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label={copy.close}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center bg-black/60">
              <SafeImage
                src={activeItem.imageUrl}
                alt={pickLocalized(activeItem.titleBn, activeItem.titleEn, lang)}
                fallbackTitle={pickLocalized(activeItem.titleBn, activeItem.titleEn, lang)}
                fallbackVariant={activeItem.artworkVariant ?? 'monolith'}
                className="max-h-[65vh] w-full object-contain"
              />

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex(
                        (selectedIndex - 1 + filteredItems.length) % filteredItems.length
                      )
                    }
                    aria-label={copy.prev}
                    className="absolute left-3 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((selectedIndex + 1) % filteredItems.length)
                    }
                    aria-label={copy.next}
                    className="absolute right-3 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-col gap-2 border-t border-slate-800 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-300">
                {pickLocalized(activeItem.captionBn, activeItem.captionEn, lang)}
              </p>
              <p className="shrink-0 font-mono text-xs text-slate-400 tabular-nums">
                {activeItem.exif}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
