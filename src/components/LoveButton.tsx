import { Heart } from 'lucide-react';
import type { Language } from '../types/portfolio';
import { formatNumberForLang } from '../utils/portfolioLogic';

interface LoveButtonProps {
  loved: boolean;
  count: number;
  lang: Language;
  onToggle: () => void;
  variant?: 'glass' | 'overlay';
  compact?: boolean;
  className?: string;
}

export function LoveButton({
  loved,
  count,
  lang,
  onToggle,
  variant = 'glass',
  compact = false,
  className = '',
}: LoveButtonProps) {
  const safeCount = Math.max(0, count);
  const label =
    lang === 'en'
      ? loved
        ? `Remove love (${safeCount})`
        : `Give love (${safeCount})`
      : loved
        ? `লাভ সরান (${formatNumberForLang(safeCount, lang)})`
        : `লাভ দিন (${formatNumberForLang(safeCount, lang)})`;

  const sizeClass = compact
    ? 'h-8 gap-1 rounded-lg px-2 text-[11px] sm:gap-1.5 sm:px-2.5 sm:text-xs'
    : 'h-8 gap-1 rounded-lg px-2 text-[11px] sm:h-[38px] sm:gap-1.5 sm:rounded-xl sm:px-3 sm:text-xs';

  const toneClass =
    variant === 'overlay'
      ? loved
        ? 'border border-white/45 bg-white/22 text-white hover:bg-white/30 md:backdrop-blur-md'
        : 'border border-white/25 bg-black/55 text-white/90 hover:bg-white/20 md:backdrop-blur-md'
      : loved
        ? 'btn-glass-tab-active text-slate-900 dark:text-slate-100'
        : 'btn-glass text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white';

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      aria-pressed={loved}
      aria-label={label}
      title={label}
      className={`inline-flex shrink-0 items-center justify-center font-medium transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/70 dark:focus-visible:ring-slate-200/70 ${sizeClass} ${toneClass} ${className}`}
    >
      <Heart
        className={`h-3.5 w-3.5 transition-transform duration-150 ${
          loved
            ? variant === 'overlay'
              ? 'scale-110 fill-current text-white'
              : 'scale-110 fill-current text-[#5d4e37] dark:text-[#d6e8f8]'
            : ''
        }`}
        aria-hidden="true"
      />
      <span className="tabular-nums leading-normal">
        {formatNumberForLang(safeCount, lang)}
      </span>
    </button>
  );
}
