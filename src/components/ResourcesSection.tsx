import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Eye, FileText, Link2, Package, Presentation, Share2 } from 'lucide-react';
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
  isSafeResourceUrl,
  pickLocalized,
  shareOrCopyUrl,
} from '../utils/portfolioLogic';
import { CATEGORY_LABELS, getUiCopy } from '../i18n/copy';
import { ExpandableText } from './ExpandableText';
import { SectionHeading } from './SectionHeading';
import { TagFilterBar } from './TagFilterBar';
import { ResourceViewerModal } from './ResourceViewerModal';

interface ResourcesSectionProps {
  resources: StudyResourceItem[];
  lang: Language;
  siteTexts?: SiteTextsDoc;
  focusedId?: string | null;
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
  onClearFocus,
  onToast,
}: ResourcesSectionProps) {
  const [activeSubject, setActiveSubject] = useState<ResourceSubjectKey>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [activeResource, setActiveResource] = useState<StudyResourceItem | null>(null);
  const ui = getUiCopy(lang, siteTexts);
  const copy = ui.resources;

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
      onClearFocus?.();
      return;
    }
    setActiveSubject('all');
    const timer = window.setTimeout(() => {
      document
        .getElementById(`item-resource-${focusedId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setActiveResource(match);
      onClearFocus?.();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [focusedId, resources, onClearFocus]);

  const filtered = useMemo(() => {
    if (activeSubject === 'all') return resources;
    return resources.filter((item) => item.subject === activeSubject);
  }, [resources, activeSubject]);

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
          items={RESOURCE_SUBJECTS.map((subject) => ({
            id: subject,
            label: CATEGORY_LABELS.resourceSubject[subject][lang],
          }))}
          activeId={activeSubject}
          onSelect={(id) => setActiveSubject(id as ResourceSubjectKey)}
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
              const hasPrimary =
                isSafeResourceUrl(item.url) || isSafeResourceUrl(item.downloadUrl ?? '');
              const validAttachments = Array.isArray(item.attachments)
                ? item.attachments.filter(
                    (att) =>
                      att &&
                      (isSafeResourceUrl(att.url) || isSafeResourceUrl(att.downloadUrl ?? ''))
                  )
                : [];
              const totalCount = (hasPrimary ? 1 : 0) + validAttachments.length;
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
                      {validAttachments.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {formatNumberForLang(validAttachments.length, lang)}{' '}
                            {lang === 'en' ? 'sub-items' : 'টি সাব-রিসোর্স'}
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="w-full break-words text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100">
                      <button
                        type="button"
                        onClick={() => setActiveResource(item)}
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

                  <div className="flex flex-wrap items-center gap-2">
                    {totalCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setActiveResource(item)}
                        className="btn-glass-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-medium sm:text-sm"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {copy.openResource}
                          {totalCount > 1 ? ` (${formatNumberForLang(totalCount, lang)})` : ''}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleShareResource(item)}
                      aria-label={lang === 'en' ? 'Share resource' : 'রিসোর্স শেয়ার করুন'}
                      title={lang === 'en' ? 'Share resource' : 'রিসোর্স শেয়ার করুন'}
                      className="btn-glass inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-900 sm:text-sm dark:text-slate-100"
                    >
                      <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{lang === 'en' ? 'Share' : 'শেয়ার'}</span>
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
        onClose={() => setActiveResource(null)}
        onToast={onToast}
      />
    </section>
  );
}
