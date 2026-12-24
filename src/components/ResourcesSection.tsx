import { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, FileText, Link2, Presentation } from 'lucide-react';
import type {
  Language,
  ResourceSubjectKey,
  ResourceTypeKey,
  StudyResourceItem,
} from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import { isSafeHttpUrl, pickLocalized } from '../utils/portfolioLogic';
import { CATEGORY_LABELS, getUiCopy } from '../i18n/copy';

interface ResourcesSectionProps {
  resources: StudyResourceItem[];
  lang: Language;
  siteTexts?: SiteTextsDoc;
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
    case 'slides':
      return <Presentation className="h-4 w-4" aria-hidden="true" />;
    case 'notes':
      return <BookOpen className="h-4 w-4" aria-hidden="true" />;
    default:
      return <Link2 className="h-4 w-4" aria-hidden="true" />;
  }
}

export function ResourcesSection({ resources, lang, siteTexts }: ResourcesSectionProps) {
  const [activeSubject, setActiveSubject] = useState<ResourceSubjectKey>('all');
  const copy = getUiCopy(lang, siteTexts).resources;

  const filtered = useMemo(() => {
    if (activeSubject === 'all') return resources;
    return resources.filter((item) => item.subject === activeSubject);
  }, [resources, activeSubject]);

  if (resources.length === 0) return null;

  return (
    <section
      id="resources"
      className="border-b border-slate-200 bg-white py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0D1117]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
            {copy.title}
          </h2>
          <p className="text-sm leading-[1.78] text-slate-600 sm:text-base dark:text-slate-400">
            {copy.subtitle}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={lang === 'en' ? 'Study resource subject filter' : 'স্টাডি রিসোর্স বিষয় ফিল্টার'}
          className="mt-6 flex flex-wrap items-center justify-center gap-1 border-b border-slate-200 pb-3 dark:border-slate-800"
        >
          {RESOURCE_SUBJECTS.map((subject) => {
            const isActive = activeSubject === subject;
            return (
              <button
                key={subject}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveSubject(subject)}
                className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-blue-500 dark:text-slate-950'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                {CATEGORY_LABELS.resourceSubject[subject][lang]}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center dark:border-slate-700 dark:bg-[#11161F]">
            <p className="text-sm text-slate-600 dark:text-slate-400">{copy.empty}</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {filtered.map((item) => {
              const title = pickLocalized(item.titleBn, item.titleEn, lang);
              const description = pickLocalized(item.descriptionBn, item.descriptionEn, lang);
              const safeUrl = isSafeHttpUrl(item.url) ? item.url : '';

              return (
                <article
                  key={item.id}
                  id={`item-resource-${item.id}`}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-6 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#11161F] dark:hover:border-slate-700"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 font-medium text-blue-600 dark:text-blue-400">
                        <ResourceIcon type={item.resourceType} />
                        <span>{CATEGORY_LABELS.resourceType[item.resourceType][lang]}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{CATEGORY_LABELS.resourceSubject[item.subject][lang]}</span>
                    </div>

                    <h3 className="text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100">
                      {title}
                    </h3>

                    <p className="text-sm leading-[1.75] text-slate-600 dark:text-slate-300">
                      {description}
                    </p>
                  </div>

                  {safeUrl && (
                    <div>
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        <span>{copy.openResource}</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
