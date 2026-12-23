import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Database,
  FileText,
  Image as ImageIcon,
  Loader2,
  MessageSquareText,
  Play,
  Search,
  X,
} from 'lucide-react';
import type {
  ArticleItem,
  GalleryItem,
  Language,
  PostItem,
  SearchResultItem,
  VideoItem,
} from '../types/portfolio';
import { searchFirestoreDatabase } from '../lib/firestoreService';
import { searchDatabaseRecords } from '../utils/portfolioLogic';
import { getUiCopy } from '../i18n/copy';

interface DatabaseSearchModalProps {
  isOpen: boolean;
  lang: Language;
  fallbackData: {
    posts: PostItem[];
    gallery: GalleryItem[];
    videos: VideoItem[];
    articles: ArticleItem[];
  };
  onClose: () => void;
  onSelectResult: (result: SearchResultItem) => void;
}

export function DatabaseSearchModal({
  isOpen,
  lang,
  fallbackData,
  onClose,
  onSelectResult,
}: DatabaseSearchModalProps) {
  const copy = getUiCopy(lang).searchModal;
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [source, setSource] = useState<'idle' | 'database' | 'fallback'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setResults([]);
      setSource('idle');
      setErrorMsg('');
      return;
    }

    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setSource('idle');
      setErrorMsg('');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setErrorMsg('');

    const timer = window.setTimeout(async () => {
      try {
        const res = await searchFirestoreDatabase(trimmed, lang);
        if (cancelled) return;
        if (res.source === 'database') {
          setResults(res.results);
          setSource('database');
        } else {
          setResults(searchDatabaseRecords(trimmed, lang, fallbackData));
          setSource('fallback');
        }
      } catch {
        if (cancelled) return;
        setResults(searchDatabaseRecords(trimmed, lang, fallbackData));
        setSource('fallback');
        setErrorMsg('');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, isOpen, lang, fallbackData]);

  if (!isOpen) return null;

  const getTypeIcon = (type: SearchResultItem['type']) => {
    switch (type) {
      case 'post':
        return <MessageSquareText className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />;
      case 'gallery':
        return <ImageIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />;
      case 'video':
        return <Play className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />;
      case 'article':
        return <FileText className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 p-4 pt-16 backdrop-blur-sm sm:pt-24"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#11161F]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
          <Search className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
          <label htmlFor="global-db-search" className="sr-only">
            {copy.title}
          </label>
          <input
            id="global-db-search"
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.placeholder}
            className="h-10 flex-1 bg-transparent text-base text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 [&::-webkit-search-cancel-button]:hidden"
          />
          {loading && (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-blue-600 dark:text-blue-400" aria-hidden="true" />
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'en' ? 'Close search' : 'সার্চ বন্ধ করুন'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          {errorMsg && (
            <p className="px-3 py-2 text-xs text-red-600 dark:text-red-400">{errorMsg}</p>
          )}

          {!query.trim() ? (
            <div className="px-4 py-10 text-center">
              <Database className="mx-auto mb-3 h-7 w-7 text-slate-400" aria-hidden="true" />
              <p className="text-sm text-slate-600 dark:text-slate-400">{copy.prompt}</p>
            </div>
          ) : loading ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              {copy.searching}
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-slate-600 dark:text-slate-400">
              {copy.noResults}
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((item) => (
                <button
                  key={`${item.type}-${item.id}`}
                  type="button"
                  onClick={() => {
                    onSelectResult(item);
                    onClose();
                  }}
                  className="group flex w-full items-start gap-3 rounded-xl px-3.5 py-3 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/80"
                >
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
                    {getTypeIcon(item.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-blue-600 dark:text-blue-400">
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
                  <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-[#0D1117] dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            {source === 'fallback' ? copy.fallbackNote : copy.liveDbBadge}
          </span>
          <span className="hidden sm:inline font-mono">ESC</span>
        </div>
      </div>
    </div>
  );
}
