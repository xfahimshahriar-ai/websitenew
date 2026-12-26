import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, BookOpen, Download, FileText, Link2, Package, Presentation, Share2 } from 'lucide-react';
import type {
  Language,
  ResourceSubjectKey,
  ResourceTypeKey,
  StudyResourceItem,
} from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import {
  buildShareUrl,
  formatNumberForLang,
  pickLocalized,
  safeLoadJson,
  safeSaveJson,
  shareOrCopyUrl,
  toggleIdInList,
} from '../utils/portfolioLogic';
import { CATEGORY_LABELS, getUiCopy } from '../i18n/copy';
import { ExpandableText } from './ExpandableText';
import { SectionHeading } from './SectionHeading';
import { TagFilterBar } from './TagFilterBar';
import {
  buildResourceFileList,
  downloadResourceItem,
  isDownloadableResourceItem,
  ResourceViewerModal,
} from './ResourceViewerModal';

const RESOURCE_BOOKMARKS_KEY = 'fs_portfolio_resource_bookmarks';

interface ResourcesSectionProps {
  resources: StudyResourceItem[];
  lang: Language;
  siteTexts?: SiteTextsDoc;
  focusedId?: string | null;
  dbLoaded?: boolean;
  onClearFocus?: () => void;
  onToast?: (message: string) => void;
}

const RESOURCE_SUBJECTS: ResourceSubjectKey[] = [
  'all',
  'anatomy',
  'pathology',
  'pharmacology',
  'clinical',
  'general',
];

function ResourceIcon({ type }: { type: ResourceTypeKey }) {
  switch (type) {
    case 'pdf':
      return <FileText className="h-4 w-4" aria-hidden="true" />;
    case 'software':
      return <Package className="h-4 w-4" aria-hidden="true" />;
    case 'slides':
      return <Presentation className="h-4 w-4" aria-hidden="true" />;
    case 'notes':
      return <BookOpen className="h-4 w-4" aria-hidden="true" />;
    default:
      return <Link2 className="h-4 w-4" aria-hidden="true" />;
  }
}

export function ResourcesSection({
  resources,
  lang,
  siteTexts,
  focusedId,
  dbLoaded = true,
  onClearFocus,
  onToast,
}: ResourcesSectionProps) {
  const [activeSubject, setActiveSubject] = useState<ResourceSubjectKey | 'saved'>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [activeResourceId, setActiveResourceId] = useState<string | null>(null);
  const activeResource = useMemo(
    () => (activeResourceId ? resources.find((item) => item.id === activeResourceId) ?? null : null),
    [activeResourceId, resources]
  );
  const [bookmarks, setBookmarks] = useState<string[]>(() =>
    typeof window === 'undefined'
      ? []
      : safeLoadJson<string[]>(window.localStorage, RESOURCE_BOOKMARKS_KEY, [])
  );
  const ui = getUiCopy(lang, siteTexts);
  const copy = ui.resources;

  const handleToggleBookmark = (id: string) => {
    setBookmarks((prev) => {
      const next = toggleIdInList(prev, id);
      if (typeof window !== 'undefined') {
        safeSaveJson(window.localStorage, RESOURCE_BOOKMARKS_KEY, next);
      }
      return next;
    });
  };

  const handleShareResource = async (item: StudyResourceItem) => {
    const url = buildShareUrl('resource', item.id);
    const title = pickLocalized(item.titleBn, item.titleEn, lang);
    const outcome = await shareOrCopyUrl(title, url);
    if (outcome === 'copied') {
      onToast?.(ui.toasts.copied);
    }
  };

  useEffect(() => {
    if (!focusedId) return;
    const match = resources.find((item) => item.id === focusedId);
    if (!match) {
      // Wait for fresh Firebase data before clearing focus, in case cache is stale
      if (dbLoaded) {
        onClearFocus?.();
      }
      return;
    }
    setActiveSubject('all');
    const timer = window.setTimeout(() => {
      document
        .getElementById(`item-resource-${focusedId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setActiveResourceId(match.id);
      onClearFocus?.();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [focusedId, resources, dbLoaded, onClearFocus]);

  const filtered = useMemo(() => {
    if (activeSubject === 'saved') {
      return resources.filter((item) => bookmarks.includes(item.id));
    }
    if (activeSubject === 'all') return resources;
    return resources.filter((item) => item.subject === activeSubject);
  }, [resources, activeSubject, bookmarks]);

  if (resources.length === 0) return null;

  return (
    <section
      id="resources"
      className="glass-section py-10 sm:py-12"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title={copy.title} />

        <TagFilterBar
          className="mt-4"
          items={[
            ...RESOURCE_SUBJECTS.map((subject) => ({
              id: subject,
              label: CATEGORY_LABELS.resourceSubject[subject][lang],
            })),
            {
              id: 'saved',
              label: ui.articles.savedFilter,
              icon: <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />,
              count: bookmarks.length,
            },
          ]}
          activeId={activeSubject}
          onSelect={(id) => setActiveSubject(id as ResourceSubjectKey | 'saved')}
          ariaLabel={lang === 'en' ? 'Study resource subject filter' : 'স্টাডি রিসোর্স বিষয় ফিল্টার'}
          lang={lang}
          variant="bordered"
        />

        {filtered.length === 0 ? (
          <div className="glass-panel mt-6 rounded-xl border-dashed p-8 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">{copy.empty}</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:gap-5 md:grid-cols-2">
            {filtered.map((item) => {
              const title = pickLocalized(item.titleBn, item.titleEn, lang);
              const description = pickLocalized(item.descriptionBn, item.descriptionEn, lang);
              const fileItems = buildResourceFileList(item);
              const totalCount = fileItems.length;
              const singleItem = totalCount === 1 ? fileItems[0] : null;
              const singleCanDownload = singleItem ? isDownloadableResourceItem(singleItem) : false;
              const hasValidPrimary = fileItems.some((f) => f.id.startsWith('primary-'));
              const validAttachmentCount = totalCount - (hasValidPrimary ? 1 : 0);
              const isExpanded = Boolean(expandedIds[item.id]);

              return (
                <article
                  key={item.id}
                  id={`item-resource-${item.id}`}
                  className="glass-card flex flex-col justify-between gap-4 rounded-2xl p-6"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-900 dark:text-slate-100">
                        <ResourceIcon type={item.resourceType} />
                        <span>{CATEGORY_LABELS.resourceType[item.resourceType][lang]}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{CATEGORY_LABELS.resourceSubject[item.subject][lang]}</span>
                      {item.fileSizeLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{item.fileSizeLabel}</span>
                        </>
                      )}
                      {validAttachmentCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {formatNumberForLang(validAttachmentCount, lang)}{' '}
                            {copy.subItemsLabel}
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="w-full break-words text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100">
                      <button
                        type="button"
                        onClick={() => setActiveResourceId(item.id)}
                        className="block w-full text-left transition-opacity hover:opacity-75 focus:outline-none focus-visible:underline"
                      >
                        {title}
                      </button>
                    </h3>

                    <ExpandableText
                      text={description}
                      lang={lang}
                      maxChars={150}
                      maxLines={3}
                      preserveNewlines
                      expanded={isExpanded}
                      onToggle={() =>
                        setExpandedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className="w-full text-sm leading-[1.75] text-slate-600 dark:text-slate-300"
                    />
                  </div>

                  <div className="flex w-full flex-nowrap items-center gap-1.5 sm:gap-2">
                    {singleItem ? (
                      singleCanDownload ? (
                        <button
                          type="button"
                          onClick={() => downloadResourceItem(singleItem, lang)}
                          className="btn-glass-primary inline-flex h-8 min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-[11px] font-medium sm:h-[38px] sm:flex-none sm:gap-1.5 sm:rounded-xl sm:px-4 sm:text-xs"
                        >
                          <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{lang === 'en' ? 'Download' : 'ডাউনলোড'}</span>
                        </button>
                      ) : singleItem.url ? (
                        <a
                          href={singleItem.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-glass-primary inline-flex h-8 min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-[11px] font-medium sm:h-[38px] sm:flex-none sm:gap-1.5 sm:rounded-xl sm:px-4 sm:text-xs"
                        >
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{lang === 'en' ? 'Open' : 'খুলুন'}</span>
                        </a>
                      ) : null
                    ) : totalCount > 1 ? (
                      <button
                        type="button"
                        onClick={() => setActiveResourceId(item.id)}
                        className="btn-glass-primary inline-flex h-8 min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-[11px] font-medium sm:h-[38px] sm:flex-none sm:gap-1.5 sm:rounded-xl sm:px-4 sm:text-xs"
                      >
                        <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {lang === 'en' ? 'Download' : 'ডাউনলোড'} ({formatNumberForLang(totalCount, lang)})
                        </span>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => handleToggleBookmark(item.id)}
                      aria-pressed={bookmarks.includes(item.id)}
                      aria-label={
                        bookmarks.includes(item.id)
                          ? lang === 'en'
                            ? 'Remove bookmark'
                            : 'সংরক্ষণ সরান'
                          : lang === 'en'
                            ? 'Save resource'
                            : 'রিসোর্স সংরক্ষণ করুন'
                      }
                      title={bookmarks.includes(item.id) ? copy.savedLabel : copy.saveLabel}
                      className={`${
                        bookmarks.includes(item.id)
                          ? 'btn-glass-tab-active'
                          : 'btn-glass text-slate-900 dark:text-slate-100'
                      } inline-flex h-8 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-[11px] font-medium sm:h-[38px] sm:gap-1.5 sm:rounded-xl sm:px-3.5 sm:text-xs`}
                    >
                      <Bookmark
                        className={`h-3.5 w-3.5 shrink-0 ${bookmarks.includes(item.id) ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                      <span>
                        {bookmarks.includes(item.id) ? copy.savedLabel : copy.saveLabel}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleShareResource(item)}
                      aria-label={copy.shareLabel}
                      title={copy.shareLabel}
                      className="btn-glass inline-flex h-8 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-[11px] font-medium text-slate-900 sm:h-[38px] sm:gap-1.5 sm:rounded-xl sm:px-3.5 sm:text-xs dark:text-slate-100"
                    >
                      <Share2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{copy.shareLabel}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ResourceViewerModal
        resource={activeResource}
        lang={lang}
        loading={!dbLoaded}
        bookmarked={activeResource ? bookmarks.includes(activeResource.id) : false}
        onToggleBookmark={
          activeResource ? () => handleToggleBookmark(activeResource.id) : undefined
        }
        onClose={() => setActiveResourceId(null)}
        onToast={onToast}
      />
    </section>
  );
}
