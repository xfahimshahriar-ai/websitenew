import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { Language } from '../types/portfolio';
import { formatNumberForLang } from '../utils/portfolioLogic';

export interface TagFilterItem {
  id: string;
  label: string;
  icon?: ReactNode;
  count?: number;
}

interface TagFilterBarProps {
  items: TagFilterItem[];
  activeId: string;
  onSelect: (id: string) => void;
  ariaLabel: string;
  lang: Language;
  variant?: 'glass' | 'bordered';
  className?: string;
}

const MAX_ROWS = 2;
const ROW_EPSILON_PX = 6;
const MORE_BUTTON_RESERVE_PX = 108;

export function TagFilterBar({
  items,
  activeId,
  onSelect,
  ariaLabel,
  lang,
  variant = 'glass',
  className = '',
}: TagFilterBarProps) {
  const [expanded, setExpanded] = useState(false);
  const [visibleCount, setVisibleCount] = useState<number>(items.length);
  const [hasOverflow, setHasOverflow] = useState(false);

  const measureRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const measureOverflow = useCallback(() => {
    const container = measureRef.current;
    if (!container || items.length === 0) {
      setHasOverflow(false);
      setVisibleCount(items.length);
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const styles = window.getComputedStyle(container);
    const padLeft = parseFloat(styles.paddingLeft) || 0;
    const padRight = parseFloat(styles.paddingRight) || 0;
    const gap = parseFloat(styles.columnGap || styles.gap) || 4;
    const innerRight = containerRect.width - padRight;

    const nodes = itemRefs.current.slice(0, items.length);
    if (nodes.some((n) => !n)) {
      return;
    }

    // Group measured items into visual rows by offsetTop
    const rowTops: number[] = [];
    const itemRows: number[] = [];

    for (let i = 0; i < nodes.length; i += 1) {
      const el = nodes[i]!;
      const top = el.offsetTop;
      let rowIdx = rowTops.findIndex((rt) => Math.abs(rt - top) <= ROW_EPSILON_PX);
      if (rowIdx === -1) {
        rowTops.push(top);
        rowIdx = rowTops.length - 1;
      }
      itemRows.push(rowIdx);
    }

    if (rowTops.length <= MAX_ROWS) {
      setHasOverflow(false);
      setVisibleCount(items.length);
      return;
    }

    // Find the last item index on row 2 (index 1)
    let row2Start = -1;
    let row2End = -1;
    for (let i = 0; i < itemRows.length; i += 1) {
      if (itemRows[i] === MAX_ROWS - 1) {
        if (row2Start === -1) row2Start = i;
        row2End = i;
      }
    }

    if (row2Start === -1 || row2End === -1) {
      setHasOverflow(true);
      setVisibleCount(Math.max(1, items.findIndex((_, i) => itemRows[i] >= MAX_ROWS)));
      return;
    }

    // Determine how many row-2 items fit alongside the "More" button at the end of row 2
    const availableWidth = Math.max(0, innerRight - padLeft);
    let row2Width = 0;
    let keptEnd = row2Start - 1;

    for (let i = row2Start; i <= row2End; i += 1) {
      const w = nodes[i]!.offsetWidth;
      const nextWidth = row2Width === 0 ? w : row2Width + gap + w;
      if (i === row2Start || nextWidth + gap + MORE_BUTTON_RESERVE_PX <= availableWidth) {
        row2Width = nextWidth;
        keptEnd = i;
      } else {
        break;
      }
    }

    setHasOverflow(true);
    setVisibleCount(Math.max(1, Math.min(items.length - 1, keptEnd + 1)));
  }, [items]);

  useLayoutEffect(() => {
    measureOverflow();
  }, [measureOverflow, lang, variant]);

  useEffect(() => {
    const container = measureRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      measureOverflow();
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [measureOverflow]);

  useEffect(() => {
    if (!hasOverflow && expanded) {
      setExpanded(false);
    }
  }, [hasOverflow, expanded]);

  const hiddenCount = hasOverflow && !expanded ? Math.max(0, items.length - visibleCount) : 0;
  const displayedItems = hasOverflow && !expanded ? items.slice(0, visibleCount) : items;
  const activeIsHidden =
    hasOverflow && !expanded && items.slice(visibleCount).some((item) => item.id === activeId);

  const buttonPadding = 'px-3 py-2 sm:px-4';
  const containerClass =
    variant === 'glass'
      ? 'glass-tablist flex w-full flex-wrap items-center justify-center gap-1.5 rounded-xl p-1.5 sm:gap-2'
      : 'flex w-full flex-wrap items-center justify-center gap-1.5 border-b border-[#E2DDD2] pb-3 sm:gap-2 dark:border-slate-800';

  const moreLabel = lang === 'en' ? 'More' : 'আরও';
  const lessLabel = lang === 'en' ? 'Less' : 'কম দেখুন';

  const renderTabButton = (item: TagFilterItem, keyPrefix = '') => {
    const isActive = activeId === item.id;
    return (
      <button
        key={`${keyPrefix}${item.id}`}
        type="button"
        role={keyPrefix ? undefined : 'tab'}
        aria-selected={keyPrefix ? undefined : isActive}
        tabIndex={keyPrefix ? -1 : undefined}
        onClick={() => onSelect(item.id)}
        className={`inline-flex grow shrink-0 basis-auto items-center justify-center gap-1.5 whitespace-nowrap rounded-lg ${buttonPadding} text-xs font-medium leading-[1.45] sm:text-[13px] ${
          isActive ? 'btn-glass-tab-active' : 'btn-glass-tab'
        }`}
      >
        {item.icon}
        <span>{item.label}</span>
        {typeof item.count === 'number' && item.count > 0 && (
          <span className="tabular-nums opacity-75">
            ({formatNumberForLang(item.count, lang)})
          </span>
        )}
      </button>
    );
  };

  return (
    <div className={`relative w-full ${className}`}>
      {/* Hidden measurement clone using natural widths (flex-none) matching exact container width & gap */}
      <div
        ref={measureRef}
        aria-hidden="true"
        className={`pointer-events-none invisible absolute left-0 right-0 top-0 -z-10 overflow-hidden ${containerClass}`}
      >
        {items.map((item, idx) => (
          <button
            key={`m-${item.id}`}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            type="button"
            tabIndex={-1}
            className={`inline-flex flex-none items-center justify-center gap-1.5 whitespace-nowrap rounded-lg ${buttonPadding} text-xs font-medium leading-[1.45] sm:text-[13px] btn-glass-tab`}
          >
            {item.icon}
            <span>{item.label}</span>
            {typeof item.count === 'number' && item.count > 0 && (
              <span className="tabular-nums opacity-75">
                ({formatNumberForLang(item.count, lang)})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Visible interactive tablist */}
      <div role="tablist" aria-label={ariaLabel} className={`relative ${containerClass}`}>
        {displayedItems.map((item) => renderTabButton(item))}

        {hasOverflow && !expanded && (
          <button
            type="button"
            aria-expanded={false}
            onClick={() => setExpanded(true)}
            className={`inline-flex flex-none items-center justify-center gap-1 whitespace-nowrap rounded-lg border ${buttonPadding} text-xs font-medium leading-[1.45] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-[13px] ${
              activeIsHidden
                ? 'border-blue-500/60 bg-blue-50/90 text-blue-700 dark:border-blue-400/50 dark:bg-blue-500/15 dark:text-blue-300'
                : 'border-[#D2CBBF] bg-[#F5F2EB]/90 text-slate-700 hover:border-blue-500/50 hover:text-blue-600 dark:border-slate-700 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:border-blue-400/50 dark:hover:text-blue-300'
            }`}
          >
            <span>{moreLabel}</span>
            {hiddenCount > 0 && (
              <span className="tabular-nums opacity-80">
                +{formatNumberForLang(hiddenCount, lang)}
              </span>
            )}
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}

        {hasOverflow && expanded && (
          <button
            type="button"
            aria-expanded={true}
            onClick={() => setExpanded(false)}
            className={`inline-flex flex-none items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-[#D2CBBF] bg-[#F5F2EB]/90 ${buttonPadding} text-xs font-medium leading-[1.45] text-slate-700 transition-colors hover:border-blue-500/50 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-[13px] dark:border-slate-700 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:border-blue-400/50 dark:hover:text-blue-300`}
          >
            <span>{lessLabel}</span>
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
