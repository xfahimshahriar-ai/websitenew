import { useMemo, useState } from 'react';
import type { Language } from '../types/portfolio';
import { RichText } from './RichText';

interface ExpandableTextProps {
  text: string;
  lang: Language;
  maxChars?: number;
  maxLines?: number;
  preserveNewlines?: boolean;
  expanded?: boolean;
  onToggle?: () => void;
  className?: string;
  inlineLinkClassName?: string;
}

/**
 * Truncates plain/markdown-like text cleanly at a word or line boundary
 * without slicing through a markdown link `[label](url)` or bold marker.
 */
function buildPreviewText(raw: string, maxChars: number, maxLines: number): {
  preview: string;
  truncated: boolean;
} {
  const source = raw.trim();
  if (!source) return { preview: '', truncated: false };

  const lines = source.split('\n');
  let candidate = source;
  let cutByLines = false;

  if (lines.length > maxLines) {
    candidate = lines.slice(0, maxLines).join('\n');
    cutByLines = true;
  }

  if (candidate.length <= maxChars) {
    return {
      preview: candidate.trimEnd(),
      truncated: cutByLines,
    };
  }

  // Find a safe cut point near maxChars that is not inside a markdown link `[...](...)` or `**bold**` span
  let cut = maxChars;

  const linkRegex = /\[[^\]]+\]\([^)]+\)/g;
  let linkMatch: RegExpExecArray | null;
  while ((linkMatch = linkRegex.exec(candidate)) !== null) {
    const start = linkMatch.index;
    const end = start + linkMatch[0].length;
    if (cut > start && cut < end) {
      cut = start;
      break;
    }
    if (start >= cut) break;
  }

  const lastSpace = candidate.lastIndexOf(' ', cut);
  const lastNewline = candidate.lastIndexOf('\n', cut);
  const safeBreak = Math.max(lastSpace, lastNewline);
  if (safeBreak > maxChars * 0.45) {
    cut = safeBreak;
  }

  let sliced = candidate.slice(0, cut).trimEnd();

  // If cutting left an unclosed `**` bold marker, back up to before that opening `**`
  const boldMarkers = sliced.match(/\*\*/g);
  if (boldMarkers && boldMarkers.length % 2 === 1) {
    const lastBoldOpen = sliced.lastIndexOf('**');
    if (lastBoldOpen > 0) {
      sliced = sliced.slice(0, lastBoldOpen).trimEnd();
    } else {
      sliced = sliced.replace(/\*\*+$/, '').trimEnd();
    }
  }

  // Clean up dangling punctuation/asterisks at the end before ellipsis
  sliced = sliced.replace(/[,;:\-–—*]+$/, '').trimEnd();

  return {
    preview: sliced,
    truncated: true,
  };
}

export function ExpandableText({
  text,
  lang,
  maxChars = 170,
  maxLines = 3,
  preserveNewlines = true,
  expanded: controlledExpanded,
  onToggle,
  className = '',
  inlineLinkClassName = 'text-slate-950 decoration-slate-900/45 hover:text-black hover:decoration-slate-950 dark:text-slate-50 dark:decoration-slate-100/45 dark:hover:text-white dark:hover:decoration-white',
}: ExpandableTextProps) {
  const [internalExpanded, setInternalExpanded] = useState(false);
  const isControlled = typeof controlledExpanded === 'boolean';
  const isExpanded = isControlled ? controlledExpanded : internalExpanded;

  const { preview, truncated } = useMemo(
    () => buildPreviewText(text, maxChars, maxLines),
    [text, maxChars, maxLines]
  );

  const handleToggle = () => {
    if (onToggle) {
      onToggle();
    } else {
      setInternalExpanded((prev) => !prev);
    }
  };

  if (!text) return null;

  const seeMoreLabel = lang === 'en' ? 'See more' : 'আরো দেখুন';
  const seeLessLabel = lang === 'en' ? 'See less' : 'কম দেখুন';

  return (
    <p className={className}>
      {truncated && !isExpanded ? (
        <>
          <RichText text={preview} preserveNewlines={preserveNewlines} />
          <span aria-hidden="true">… </span>
          <button
            type="button"
            aria-expanded={false}
            onClick={(e) => {
              e.stopPropagation();
              handleToggle();
            }}
            className={`inline cursor-pointer whitespace-nowrap bg-transparent p-0 font-semibold underline underline-offset-[3px] transition-opacity hover:opacity-80 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/50 dark:focus-visible:ring-slate-200/50 ${inlineLinkClassName}`}
          >
            {seeMoreLabel}
          </button>
        </>
      ) : (
        <>
          <RichText text={text} preserveNewlines={preserveNewlines} />
          {truncated && (
            <>
              {' '}
              <button
                type="button"
                aria-expanded={true}
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggle();
                }}
                className={`inline cursor-pointer whitespace-nowrap bg-transparent p-0 font-semibold underline underline-offset-[3px] transition-opacity hover:opacity-80 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/50 dark:focus-visible:ring-slate-200/50 ${inlineLinkClassName}`}
              >
                {seeLessLabel}
              </button>
            </>
          )}
        </>
      )}
    </p>
  );
}
