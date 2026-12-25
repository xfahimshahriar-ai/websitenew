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
    ? 'min-h-[32px] gap-1.5 rounded-lg px-2.5 py-1 text-xs'
    : 'min-h-[38px] gap-1.5 rounded-xl px-3 py-1.5 text-xs';

  const toneClass =
    variant === 'overlay'
      ? loved
        ? 'border border-rose-400/60 bg-rose-500/25 text-rose-200 hover:bg-rose-500/35 md:backdrop-blur-md'
        : 'border border-white/25 bg-black/55 text-white/95 hover:bg-white/20 md:backdrop-blur-md'
      : loved
        ? 'btn-glass !border-rose-400/55 !bg-rose-500/12 text-rose-700 hover:!bg-rose-500/18 dark:!border-rose-400/45 dark:!bg-rose-500/18 dark:text-rose-300 dark:hover:!bg-rose-500/25'
        : 'btn-glass text-slate-700 hover:text-rose-700 dark:text-slate-300 dark:hover:text-rose-400';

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
      className={`inline-flex shrink-0 items-center justify-center font-medium transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${sizeClass} ${toneClass} ${className}`}
    >
      <Heart
        className={`h-3.5 w-3.5 transition-transform duration-150 ${
          loved ? 'scale-110 fill-current text-rose-500 dark:text-rose-400' : ''
        }`}
        aria-hidden="true"
      />
      <span className="tabular-nums leading-normal">
        {formatNumberForLang(safeCount, lang)}
      </span>
    </button>
  );
}
