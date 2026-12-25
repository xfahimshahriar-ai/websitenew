import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { Heart, Share2, X } from 'lucide-react';
import type { GalleryItem, Language } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import {
  buildShareUrl,
  formatNumberForLang,
  pickLocalized,
  shareOrCopyUrl,
} from '../utils/portfolioLogic';
import {
  getAllCategoryLabel,
  getSectionCategoryOptions,
  resolveItemCategoryId,
} from '../utils/customCategories';
import { getUiCopy } from '../i18n/copy';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { SafeImage } from './SafeImage';
import { SectionHeading } from './SectionHeading';
import { TagFilterBar } from './TagFilterBar';
import { LoveButton } from './LoveButton';
import type { ItemLikesApi } from '../hooks/useItemLikes';

interface GallerySectionProps {
  items: GalleryItem[];
  lang: Language;
  siteTexts?: SiteTextsDoc;
  focusedId?: string | null;
  onClearFocus?: () => void;
  onToast?: (message: string) => void;
  likes: ItemLikesApi;
}

const SWIPE_DISTANCE_RATIO = 0.14;
const SWIPE_MIN_DISTANCE = 44;
const SWIPE_VELOCITY_THRESHOLD = 0.36; // px per ms
const SLIDE_DURATION_MS = 320;

export function GallerySection({
  items,
  lang,
  siteTexts,
  focusedId,
  onClearFocus,
  onToast,
  likes,
}: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [displayIndex, setDisplayIndex] = useState<number | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [stageWidth, setStageWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  const lightboxRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStartXRef = useRef<number | null>(null);
  const dragStartTimeRef = useRef<number>(0);
  const isDraggingRef = useRef(false);
  const isAnimatingRef = useRef(false);
  const animTimerRef = useRef<number | null>(null);
  const lastClosedAtRef = useRef<number>(0);
  const ui = getUiCopy(lang, siteTexts);
  const copy = ui.gallery;
  useBodyScrollLock(selectedIndex !== null);

  const handleSharePhoto = useCallback(
    async (item: GalleryItem) => {
      const url = buildShareUrl('gallery', item.id);
      const title = pickLocalized(item.titleBn, item.titleEn, lang);
      const outcome = await shareOrCopyUrl(title, url);
      if (outcome === 'copied') {
        onToast?.(ui.toasts.copied);
      }
    },
    [lang, onToast, ui.toasts.copied]
  );

  const categoryOptions = useMemo(
    () => getSectionCategoryOptions('gallery', siteTexts, lang),
    [siteTexts, lang]
  );
  const allTabLabel = useMemo(
    () => getAllCategoryLabel('gallery', siteTexts, lang),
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

  const filteredItems = useMemo(
    () =>
      activeCategory === 'all'
        ? items
        : items.filter(
            (item) =>
              resolveItemCategoryId('gallery', item.id, item.category, siteTexts) ===
              activeCategory
          ),
    [items, activeCategory, siteTexts]
  );

  const total = filteredItems.length;

  const measureStage = useCallback(() => {
    const nextWidth = stageRef.current?.clientWidth || window.innerWidth || 1024;
    setStageWidth(Math.max(320, nextWidth));
    return Math.max(320, nextWidth);
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;
    measureStage();
    const onResize = () => measureStage();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [selectedIndex, measureStage]);

  useEffect(() => {
    return () => {
      if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!focusedId) return;
    setActiveCategory('all');
    const idx = items.findIndex((i) => i.id === focusedId);
    if (idx !== -1) {
      setSelectedIndex(idx);
      setDisplayIndex(idx);
    }
    onClearFocus?.();
  }, [focusedId, items, onClearFocus]);

  const activeItem =
    selectedIndex !== null ? filteredItems[selectedIndex] ?? null : null;

  const prevIndex =
    selectedIndex !== null && total > 1 ? (selectedIndex - 1 + total) % total : null;
  const nextIndex =
    selectedIndex !== null && total > 1 ? (selectedIndex + 1) % total : null;

  const closeLightbox = useCallback(() => {
    if (animTimerRef.current) {
      window.clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
    isDraggingRef.current = false;
    isAnimatingRef.current = false;
    dragStartXRef.current = null;
    lastClosedAtRef.current = performance.now();
    setDragOffsetX(0);
    setIsAnimating(false);
    setSelectedIndex(null);
    setDisplayIndex(null);
  }, []);

  const openLightboxAt = useCallback((idx: number) => {
    // Prevent mobile tap-through immediately after closing the lightbox
    if (performance.now() - lastClosedAtRef.current < 300) return;
    setStageWidth(Math.max(320, window.innerWidth));
    setSelectedIndex(idx);
    setDisplayIndex(idx);
  }, []);

  const commitSlide = useCallback(
    (direction: -1 | 1) => {
      if (selectedIndex === null || total <= 1 || isAnimatingRef.current) return;
      if (animTimerRef.current) window.clearTimeout(animTimerRef.current);

      const width = measureStage();
      const targetIndex =
        direction === 1
          ? (selectedIndex + 1) % total
          : (selectedIndex - 1 + total) % total;

      isDraggingRef.current = false;
      isAnimatingRef.current = true;
      setIsAnimating(true);
      setDisplayIndex(targetIndex);
      // direction = 1 means moving to next (slide left -> negative offset)
      // direction = -1 means moving to previous (slide right -> positive offset)
      setDragOffsetX(direction === 1 ? -width : width);

      animTimerRef.current = window.setTimeout(() => {
        isAnimatingRef.current = false;
        setIsAnimating(false);
        setSelectedIndex(targetIndex);
        setDragOffsetX(0);
      }, SLIDE_DURATION_MS);
    },
    [selectedIndex, total, measureStage]
  );

  const snapBack = useCallback(() => {
    if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
    isDraggingRef.current = false;
    isAnimatingRef.current = true;
    setIsAnimating(true);
    setDisplayIndex(selectedIndex);
    setDragOffsetX(0);
    animTimerRef.current = window.setTimeout(() => {
      isAnimatingRef.current = false;
      setIsAnimating(false);
    }, SLIDE_DURATION_MS);
  }, [selectedIndex]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowRight' && total > 1) {
        commitSlide(1);
      } else if (event.key === 'ArrowLeft' && total > 1) {
        commitSlide(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedIndex, total, commitSlide, closeLightbox]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (total <= 1 || isAnimatingRef.current) return;
    measureStage();
    dragStartXRef.current = e.clientX;
    dragStartTimeRef.current = performance.now();
    isDraggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic events without pointer capture support
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null || !isDraggingRef.current) return;
    const delta = e.clientX - dragStartXRef.current;
    setDragOffsetX(delta);
  };

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore if capture was already released
    }
    if (dragStartXRef.current === null) return;
    const delta = e.clientX - dragStartXRef.current;
    const elapsed = Math.max(1, performance.now() - dragStartTimeRef.current);
    const velocity = Math.abs(delta) / elapsed;
    dragStartXRef.current = null;
    isDraggingRef.current = false;

    const width = Math.max(320, stageRef.current?.clientWidth || stageWidth);
    const threshold = Math.max(SWIPE_MIN_DISTANCE, width * SWIPE_DISTANCE_RATIO);
    const shouldAdvance =
      total > 1 &&
      (Math.abs(delta) >= threshold ||
        (velocity >= SWIPE_VELOCITY_THRESHOLD && Math.abs(delta) > 20));

    if (shouldAdvance) {
      // Dragged left (delta < 0) -> slide left to next image (+1)
      // Dragged right (delta > 0) -> slide right to previous image (-1)
      commitSlide(delta < 0 ? 1 : -1);
    } else {
      snapBack();
    }
  };

  const handleLostPointerCapture = () => {
    if (dragStartXRef.current === null && !isDraggingRef.current) return;
    dragStartXRef.current = null;
    isDraggingRef.current = false;
    if (!isAnimatingRef.current) {
      snapBack();
    }
  };

  const width = Math.max(320, stageWidth);
  const progress = Math.min(1, Math.abs(dragOffsetX) / width);
  const activeScale = 1 - progress * 0.04;
  const activeOpacity = 1 - progress * 0.22;
  const sideScale = 0.96 + progress * 0.04;
  const sideOpacity = 0.78 + progress * 0.22;

  const trackTranslatePx = total > 1 ? -width + dragOffsetX : 0;
  const counterIndex = (displayIndex ?? selectedIndex ?? 0) + 1;
  const counterText = `${formatNumberForLang(counterIndex, lang)} / ${formatNumberForLang(total, lang)}`;

  const slideTransition = isAnimating
    ? `transform ${SLIDE_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${SLIDE_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
    : 'none';

  const renderSlide = (item: GalleryItem, scale: number, opacity: number) => {
    const title = pickLocalized(item.titleBn, item.titleEn, lang);
    return (
      <div
        style={{ width: `${width}px` }}
        className="flex h-full shrink-0 items-center justify-center p-0 sm:p-4"
      >
        <div
          style={{
            transform: `scale(${scale})`,
            opacity,
            transition: slideTransition,
          }}
          className="flex h-full w-full items-center justify-center will-change-transform"
        >
          <SafeImage
            src={item.imageUrl}
            alt={title}
            fallbackTitle={title}
            fallbackVariant={item.artworkVariant ?? 'monolith'}
            loading="eager"
            className="pointer-events-none max-h-[100dvh] max-w-[100vw] select-none object-contain"
          />
        </div>
      </div>
    );
  };

  return (
    <section
      id="gallery"
      className="glass-section py-10 sm:py-12"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <SectionHeading title={copy.title} />

          <TagFilterBar
            items={[{ id: 'all', label: allTabLabel }, ...categoryOptions]}
            activeId={activeCategory}
            onSelect={(id) => {
              setActiveCategory(id);
              closeLightbox();
            }}
            ariaLabel={lang === 'en' ? 'Gallery category filter' : 'গ্যালারি ক্যাটাগরি ফিল্টার'}
            lang={lang}
            variant="glass"
          />
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3 lg:gap-3.5">
          {filteredItems.map((item, idx) => {
            const title = pickLocalized(item.titleBn, item.titleEn, lang);
            const loveCount = likes.getCount('gallery', item.id);
            const isItemLoved = likes.isLoved('gallery', item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openLightboxAt(idx)}
                aria-label={title}
                className="glass-card group relative aspect-square w-full overflow-hidden rounded-xl p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 dark:focus-visible:ring-slate-200 dark:focus-visible:ring-offset-[#0D1117]"
              >
                <SafeImage
                  src={item.imageUrl}
                  alt={title}
                  fallbackTitle={title}
                  fallbackVariant={item.artworkVariant ?? 'monolith'}
                  className="h-full w-full object-cover md:transition-transform md:duration-300 md:group-hover:scale-[1.03]"
                />
                {loveCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white/95 tabular-nums md:backdrop-blur-sm"
                  >
                    <Heart
                      className={`h-3 w-3 ${isItemLoved ? 'fill-rose-400 text-rose-400' : ''}`}
                    />
                    {formatNumberForLang(loveCount, lang)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {activeItem &&
        selectedIndex !== null &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={lightboxRef}
            role="dialog"
            aria-modal="true"
            aria-label={pickLocalized(activeItem.titleBn, activeItem.titleEn, lang)}
            className="fixed inset-0 z-[100] flex h-[100dvh] w-screen items-center justify-center overflow-hidden bg-black select-none"
            onClick={closeLightbox}
          >
            <div
              ref={stageRef}
              onClick={(e) => e.stopPropagation()}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onLostPointerCapture={handleLostPointerCapture}
              onContextMenu={(e) => e.preventDefault()}
              className="relative z-10 flex h-full w-full cursor-grab items-center overflow-hidden touch-none active:cursor-grabbing"
            >
              <div
                style={{
                  width: `${total > 1 ? width * 3 : width}px`,
                  transform: `translate3d(${trackTranslatePx}px, 0, 0)`,
                  transition: isAnimating
                    ? `transform ${SLIDE_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
                    : 'none',
                }}
                className="flex h-full shrink-0 items-center will-change-transform"
              >
                {total > 1 &&
                  prevIndex !== null &&
                  renderSlide(
                    filteredItems[prevIndex],
                    dragOffsetX > 0 ? sideScale : 0.96,
                    dragOffsetX > 0 ? sideOpacity : 0.78
                  )}
                {renderSlide(activeItem, activeScale, activeOpacity)}
                {total > 1 &&
                  nextIndex !== null &&
                  renderSlide(
                    filteredItems[nextIndex],
                    dragOffsetX < 0 ? sideScale : 0.96,
                    dragOffsetX < 0 ? sideOpacity : 0.78
                  )}
              </div>
            </div>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
              }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                closeLightbox();
              }}
              style={{ transform: 'translateZ(0)' }}
              aria-label={copy.close}
              className="fixed right-[max(1rem,env(safe-area-inset-right))] top-[max(1rem,env(safe-area-inset-top))] z-[120] flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/70 text-white shadow-lg transition-colors hover:bg-white/25 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-6 sm:top-6 md:backdrop-blur-md"
            >
              <X className="h-6 w-6 pointer-events-none" aria-hidden="true" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              style={{ transform: 'translate(-50%, 0) translateZ(0)' }}
              className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-[120] flex items-center gap-2.5"
            >
              <span
                aria-live="polite"
                className="pointer-events-none rounded-full border border-white/15 bg-black/60 px-4 py-1.5 text-sm font-medium tracking-wider text-white/95 tabular-nums md:backdrop-blur-md"
              >
                {counterText}
              </span>
              <LoveButton
                loved={likes.isLoved('gallery', activeItem.id)}
                count={likes.getCount('gallery', activeItem.id)}
                lang={lang}
                variant="overlay"
                compact
                className="rounded-full px-3.5 py-1.5 text-sm"
                onToggle={() => void likes.toggleLike('gallery', activeItem.id)}
              />
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  void handleSharePhoto(activeItem);
                }}
                aria-label={lang === 'en' ? 'Share photo' : 'ছবি শেয়ার করুন'}
                title={lang === 'en' ? 'Share photo' : 'ছবি শেয়ার করুন'}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/60 text-white/95 shadow-lg transition-colors hover:bg-white/20 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:backdrop-blur-md"
              >
                <Share2 className="h-4 w-4 pointer-events-none" aria-hidden="true" />
              </button>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
