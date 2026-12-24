import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import type { GalleryItem, Language } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import {
  formatNumberForLang,
  pickLocalized,
} from '../utils/portfolioLogic';
import {
  getAllCategoryLabel,
  getSectionCategoryOptions,
  resolveItemCategoryId,
} from '../utils/customCategories';
import { getUiCopy } from '../i18n/copy';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { SafeImage } from './SafeImage';

interface GallerySectionProps {
  items: GalleryItem[];
  lang: Language;
  siteTexts?: SiteTextsDoc;
  focusedId?: string | null;
  onClearFocus?: () => void;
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
}: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [displayIndex, setDisplayIndex] = useState<number | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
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
  const copy = getUiCopy(lang, siteTexts).gallery;
  useBodyScrollLock(selectedIndex !== null);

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

  const exitNativeFullscreen = useCallback(() => {
    try {
      if (typeof document !== 'undefined' && document.fullscreenElement) {
        const result = document.exitFullscreen?.();
        if (result && typeof result.catch === 'function') {
          result.catch(() => undefined);
        }
      }
    } catch {
      // ignore fullscreen exit errors
    }
  }, []);

  const enterNativeFullscreen = useCallback(() => {
    try {
      const target = document.documentElement as HTMLElement & {
        requestFullscreen?: () => Promise<void>;
      };
      if (target && typeof target.requestFullscreen === 'function' && !document.fullscreenElement) {
        const result = target.requestFullscreen();
        if (result && typeof result.catch === 'function') {
          result.catch(() => undefined);
        }
      }
    } catch {
      // ignore fullscreen API rejections (e.g. iframe or iOS Safari)
    }
  }, []);

  const closeLightbox = useCallback(() => {
    if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
    isDraggingRef.current = false;
    isAnimatingRef.current = false;
    dragStartXRef.current = null;
    setDragOffsetX(0);
    setIsDragging(false);
    setIsAnimating(false);
    setSelectedIndex(null);
    setDisplayIndex(null);
    exitNativeFullscreen();
  }, [exitNativeFullscreen]);

  const openLightboxAt = useCallback(
    (idx: number) => {
      setStageWidth(Math.max(320, window.innerWidth));
      setSelectedIndex(idx);
      setDisplayIndex(idx);
      enterNativeFullscreen();
    },
    [enterNativeFullscreen]
  );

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
      setIsDragging(false);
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
    setIsDragging(false);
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
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
        isDraggingRef.current = false;
        isAnimatingRef.current = false;
        dragStartXRef.current = null;
        setDragOffsetX(0);
        setIsDragging(false);
        setIsAnimating(false);
        setSelectedIndex(null);
        setDisplayIndex(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, [selectedIndex, total, commitSlide, closeLightbox]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (total <= 1 || isAnimatingRef.current) return;
    measureStage();
    dragStartXRef.current = e.clientX;
    dragStartTimeRef.current = performance.now();
    isDraggingRef.current = true;
    setIsDragging(true);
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

          <div
            role="tablist"
            aria-label={lang === 'en' ? 'Gallery category filter' : 'গ্যালারি ক্যাটাগরি ফিল্টার'}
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
                  onClick={() => {
                    setActiveCategory(category.id);
                    closeLightbox();
                  }}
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

        <div className="mt-10 grid grid-cols-3 gap-2 sm:gap-3.5 lg:gap-4">
          {filteredItems.map((item, idx) => {
            const title = pickLocalized(item.titleBn, item.titleEn, lang);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openLightboxAt(idx)}
                aria-label={title}
                className="group relative aspect-square w-full overflow-hidden rounded-xl border border-[#DDD7CB] bg-[#EAE5DA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:border-slate-800 dark:bg-slate-900 dark:focus-visible:ring-offset-[#0D1117]"
              >
                <SafeImage
                  src={item.imageUrl}
                  alt={title}
                  fallbackTitle={title}
                  fallbackVariant={item.artworkVariant ?? 'monolith'}
                  className="h-full w-full object-cover md:transition-transform md:duration-300 md:group-hover:scale-[1.03]"
                />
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
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                closeLightbox();
              }}
              aria-label={copy.close}
              className="fixed right-4 top-4 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white shadow-lg transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-6 sm:top-6 md:backdrop-blur-md"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </button>

            <div
              ref={stageRef}
              onClick={(e) => e.stopPropagation()}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onContextMenu={(e) => e.preventDefault()}
              className="flex h-full w-full cursor-grab items-center overflow-hidden touch-pan-y active:cursor-grabbing"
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

            <div
              aria-live="polite"
              className="pointer-events-none fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-full border border-white/15 bg-black/55 px-4 py-1.5 text-sm font-medium tracking-wider text-white/95 tabular-nums md:backdrop-blur-md"
            >
              {counterText}
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
