import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  GraduationCap,
  HeartPulse,
  HelpCircle,
  Image as ImageIcon,
  Loader2,
  MessageSquareText,
  Play,
  Search,
  X,
} from 'lucide-react';
import type {
  ArticleItem,
  CareGuideItem,
  FaqItem,
  GalleryItem,
  Language,
  MilestoneItem,
  PostItem,
  SearchResultItem,
  StudyResourceItem,
  VideoItem,
} from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import { searchFirestoreDatabase } from '../lib/firestoreService';
import { formatNumberForLang, searchDatabaseRecords } from '../utils/portfolioLogic';
import { getUiCopy } from '../i18n/copy';

interface DatabaseSearchModalProps {
  isOpen: boolean;
  lang: Language;
  siteTexts?: SiteTextsDoc;
  fallbackData: {
    posts: PostItem[];
    gallery: GalleryItem[];
    videos: VideoItem[];
    articles: ArticleItem[];
    milestones?: MilestoneItem[];
    faqs?: FaqItem[];
    guides?: CareGuideItem[];
    resources?: StudyResourceItem[];
  };
  onClose: () => void;
  onSelectResult: (result: SearchResultItem) => void;
}

type SearchFilterType = 'all' | SearchResultItem['type'];

const FILTER_TYPES: SearchFilterType[] = [
  'all',
  'post',
  'gallery',
  'video',
  'article',
  'guide',
  'resource',
  'milestone',
  'faq',
];

export function DatabaseSearchModal({
  isOpen,
  lang,
  siteTexts,
  fallbackData,
  onClose,
  onSelectResult,
}: DatabaseSearchModalProps) {
  const copy = getUiCopy(lang, siteTexts).searchModal;
  const [query, setQuery] = useState('');
  const [activeType, setActiveType] = useState<SearchFilterType>('all');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fallbackRef = useRef(fallbackData);
  fallbackRef.current = fallbackData;

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setActiveType('all');
      setResults([]);
      setHighlightedIndex(0);
      setLoading(false);
      return;
    }

    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setHighlightedIndex(0);
      setLoading(false);
      return;
    }

    const fb = fallbackRef.current;
    const hasLoadedData =
      fb.posts.length > 0 ||
      fb.gallery.length > 0 ||
      fb.videos.length > 0 ||
      fb.articles.length > 0 ||
      (fb.guides?.length ?? 0) > 0 ||
      (fb.resources?.length ?? 0) > 0 ||
      (fb.milestones?.length ?? 0) > 0 ||
      (fb.faqs?.length ?? 0) > 0;

    if (hasLoadedData) {
      const localResults = searchDatabaseRecords(trimmed, lang, fb);
      setResults(localResults);
      setHighlightedIndex(0);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const timer = window.setTimeout(async () => {
      try {
        const res = await searchFirestoreDatabase(trimmed, lang);
        if (cancelled) return;
        if (res.source === 'database') {
          setResults(res.results);
        } else {
          setResults(searchDatabaseRecords(trimmed, lang, fallbackRef.current));
        }
      } catch {
        if (cancelled) return;
        setResults(searchDatabaseRecords(trimmed, lang, fallbackRef.current));
      } finally {
        if (!cancelled) {
          setLoading(false);
          setHighlightedIndex(0);
        }
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, isOpen, lang]);

  const visibleResults = useMemo(() => {
    if (activeType === 'all') return results;
    return results.filter((item) => item.type === activeType);
  }, [results, activeType]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [activeType]);

  if (!isOpen) return null;

  const getTypeBadge = (type: SearchResultItem['type']) => {
    switch (type) {
      case 'post':
        return {
          icon: <MessageSquareText className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />,
          bg: 'bg-blue-50 border-blue-100 dark:bg-blue-950/40 dark:border-blue-900/50',
        };
      case 'gallery':
        return {
          icon: <ImageIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />,
          bg: 'bg-emerald-50 border-emerald-100 dark:bg-emerald-950/40 dark:border-emerald-900/50',
        };
      case 'video':
        return {
          icon: <Play className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />,
          bg: 'bg-rose-50 border-rose-100 dark:bg-rose-950/40 dark:border-rose-900/50',
        };
      case 'article':
        return {
          icon: <FileText className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />,
          bg: 'bg-amber-50 border-amber-100 dark:bg-amber-950/40 dark:border-amber-900/50',
        };
      case 'milestone':
        return {
          icon: <GraduationCap className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />,
          bg: 'bg-indigo-50 border-indigo-100 dark:bg-indigo-950/40 dark:border-indigo-900/50',
        };
      case 'faq':
        return {
          icon: <HelpCircle className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />,
          bg: 'bg-cyan-50 border-cyan-100 dark:bg-cyan-950/40 dark:border-cyan-900/50',
        };
      case 'guide':
        return {
          icon: <HeartPulse className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />,
          bg: 'bg-rose-50 border-rose-100 dark:bg-rose-950/40 dark:border-rose-900/50',
        };
      case 'resource':
        return {
          icon: <BookOpen className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />,
          bg: 'bg-teal-50 border-teal-100 dark:bg-teal-950/40 dark:border-teal-900/50',
        };
    }
  };

  const handleInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (visibleResults.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % visibleResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + visibleResults.length) % visibleResults.length);
    } else if (e.key === 'Enter') {
      const selected = visibleResults[highlightedIndex];
      if (selected) {
        e.preventDefault();
        onSelectResult(selected);
        onClose();
      }
    }
  };

  const countForType = (type: SearchFilterType) =>
    type === 'all' ? results.length : results.filter((r) => r.type === type).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/72 px-3 pt-3 sm:px-5 sm:pt-5 md:bg-slate-950/60 md:pt-6 md:backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-search-in flex max-h-[calc(100vh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl shadow-slate-950/25 sm:max-h-[calc(100vh-3rem)] dark:border-slate-700/80 dark:bg-[#0F141C]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200/90 px-3.5 py-3 sm:gap-3 sm:px-5 sm:py-3.5 dark:border-slate-800">
          {loading ? (
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-blue-600 dark:text-blue-400" aria-hidden="true" />
          ) : (
            <Search className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          )}
          <label htmlFor="global-site-search" className="sr-only">
            {copy.title}
          </label>
          <input
            ref={inputRef}
            id="global-site-search"
            type="search"
            autoFocus
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={copy.placeholder}
            className="h-10 min-w-0 flex-1 bg-transparent text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base dark:text-slate-100 dark:placeholder:text-slate-500 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label={copy.clearQuery}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'en' ? 'Close search' : 'সার্চ বন্ধ করুন'}
            className="flex h-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:px-3 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <span className="hidden sm:inline font-mono text-[11px]">ESC</span>
            <X className="h-4 w-4 sm:hidden" aria-hidden="true" />
          </button>
        </div>

        {query.trim() && results.length > 0 && (
          <div
            role="tablist"
            aria-label={copy.title}
            className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-100 px-3.5 py-2 sm:px-5 dark:border-slate-800/80"
          >
            {FILTER_TYPES.map((type) => {
              const count = countForType(type);
              const isActive = activeType === type;
              const label = type === 'all' ? copy.allLabel : copy.typeLabels[type];
              return (
                <button
                  key={type}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveType(type)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-blue-500 dark:text-slate-950'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`tabular-nums text-[11px] ${
                      isActive ? 'opacity-80' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {formatNumberForLang(count, lang)}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto p-2.5 sm:p-3">
          {!query.trim() ? (
            <div className="space-y-4 px-2 py-5 sm:px-3">
              <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                {copy.prompt}
              </p>
              <div className="space-y-2.5">
                <p className="text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {copy.suggestionsLabel}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {copy.suggestions.map((keyword) => (
                    <button
                      key={keyword}
                      type="button"
                      onClick={() => {
                        setQuery(keyword);
                        inputRef.current?.focus();
                      }}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:border-blue-500/70 dark:hover:bg-blue-950/40 dark:hover:text-blue-300"
                    >
                      {keyword}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : loading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span>{copy.searching}</span>
            </div>
          ) : visibleResults.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <Search className="mx-auto mb-2.5 h-6 w-6 text-slate-300 dark:text-slate-600" aria-hidden="true" />
              <p className="text-sm text-slate-600 dark:text-slate-400">{copy.noResults}</p>
            </div>
          ) : (
            <div className="space-y-1">
              {visibleResults.map((item, index) => {
                const badge = getTypeBadge(item.type);
                const isSelected = index === highlightedIndex;
                return (
                  <button
                    key={`${item.type}-${item.id}`}
                    type="button"
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => {
                      onSelectResult(item);
                      onClose();
                    }}
                    className={`group flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors sm:px-3.5 sm:py-3 ${
                      isSelected
                        ? 'bg-slate-100 dark:bg-slate-800/90'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${badge.bg}`}
                    >
                      {badge.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {copy.typeLabels[item.type]}
                        </span>
                        {item.dateLabel && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.dateLabel}</span>
                          </>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-600 dark:text-slate-400">
                        {item.snippet}
                      </p>
                    </div>
                    <ArrowRight
                      className={`mt-2.5 h-4 w-4 shrink-0 text-slate-400 transition-all ${
                        isSelected
                          ? 'translate-x-0.5 text-blue-600 opacity-100 dark:text-blue-400'
                          : 'opacity-0 group-hover:opacity-100'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-500 sm:px-5 dark:border-slate-800 dark:bg-[#0A0E14] dark:text-slate-400">
          <span className="tabular-nums">
            {query.trim() && !loading
              ? copy.resultsCount(formatNumberForLang(visibleResults.length, lang))
              : copy.title}
          </span>
          <div className="hidden items-center gap-3 text-[11px] sm:flex">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                ↑↓
              </kbd>
              <span>{copy.navigateHint}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                ↵
              </kbd>
              <span>{copy.selectHint}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
