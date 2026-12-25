import { useState } from 'react';
import type { Language, MilestoneItem } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import { pickLocalized } from '../utils/portfolioLogic';
import { CATEGORY_LABELS, getUiCopy } from '../i18n/copy';
import { ExpandableText } from './ExpandableText';
import { SectionHeading } from './SectionHeading';

interface EducationSectionProps {
  milestones: MilestoneItem[];
  lang: Language;
  siteTexts?: SiteTextsDoc;
}

export function EducationSection({ milestones, lang, siteTexts }: EducationSectionProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const ui = getUiCopy(lang, siteTexts);
  const copy = ui.education;
  const visible = [...milestones]
    .filter((item) => item.published !== false)
    .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  if (visible.length === 0) return null;

  return (
    <section
      id="education"
      className="glass-section-alt py-10 sm:py-12"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title={copy.title} />

        <ol className="glass-panel mt-6 divide-y divide-slate-900/8 overflow-hidden rounded-2xl px-5 sm:px-6 dark:divide-white/10">
          {visible.map((item, idx) => {
            const period = pickLocalized(item.periodBn, item.periodEn, lang);
            const title = pickLocalized(item.titleBn, item.titleEn, lang);
            const institution = pickLocalized(item.institutionBn, item.institutionEn, lang);
            const description = pickLocalized(item.descriptionBn, item.descriptionEn, lang);
            const indexLabel = String(idx + 1).padStart(2, '0');
            const isExpanded = Boolean(expandedIds[item.id]);

            return (
              <li
                key={item.id}
                className="grid gap-3 py-5 md:grid-cols-12 md:gap-8"
              >
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-xs text-slate-500 md:col-span-4 md:flex-col md:items-start dark:text-slate-400">
                  <span className="font-mono text-xs font-medium text-slate-900 tabular-nums dark:text-slate-100">
                    {indexLabel}
                  </span>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {period}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{CATEGORY_LABELS.milestone[item.category][lang]}</span>
                  </div>
                  {institution && (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {institution}
                    </span>
                  )}
                </div>

                <div className="min-w-0 space-y-2 md:col-span-8">
                  <h3 className="w-full break-words text-xl font-semibold leading-snug text-slate-900 dark:text-slate-100">
                    {title}
                  </h3>
                  {description && (
                    <ExpandableText
                      text={description}
                      lang={lang}
                      maxChars={170}
                      maxLines={3}
                      preserveNewlines
                      expanded={isExpanded}
                      onToggle={() =>
                        setExpandedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className="w-full text-sm leading-[1.8] text-slate-600 sm:text-[15.5px] dark:text-slate-300"
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
