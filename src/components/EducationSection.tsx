import { useState } from 'react';
import type { Language, MilestoneItem } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import { pickLocalized } from '../utils/portfolioLogic';
import { CATEGORY_LABELS, getUiCopy } from '../i18n/copy';
import { RichText } from './RichText';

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
      className="border-b border-[#E2DDD2] bg-[#EFECE3] py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0A0D12]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
            {copy.title}
          </h2>
          <p className="text-sm leading-[1.78] text-slate-600 sm:text-base dark:text-slate-300">
            {copy.subtitle}
          </p>
        </div>

        <ol className="mt-10 divide-y divide-[#E2DDD2] border-t border-b border-[#E2DDD2] dark:divide-slate-800 dark:border-slate-800">
          {visible.map((item, idx) => {
            const period = pickLocalized(item.periodBn, item.periodEn, lang);
            const title = pickLocalized(item.titleBn, item.titleEn, lang);
            const institution = pickLocalized(item.institutionBn, item.institutionEn, lang);
            const description = pickLocalized(item.descriptionBn, item.descriptionEn, lang);
            const indexLabel = String(idx + 1).padStart(2, '0');
            const isLong = description.length > 170;
            const isExpanded = Boolean(expandedIds[item.id]);

            return (
              <li
                key={item.id}
                className="grid gap-4 py-7 md:grid-cols-12 md:gap-8"
              >
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-xs text-slate-500 md:col-span-4 md:flex-col md:items-start dark:text-slate-400">
                  <span className="font-mono text-xs font-medium text-blue-600 tabular-nums dark:text-blue-400">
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

                <div className="space-y-2 md:col-span-8">
                  <h3 className="line-clamp-2 text-xl font-semibold leading-snug text-slate-900 dark:text-slate-100">
                    {title}
                  </h3>
                  {description && (
                    <>
                      <p
                        className={`max-w-2xl text-sm leading-[1.8] text-slate-600 sm:text-[15.5px] dark:text-slate-300 ${
                          isLong && !isExpanded ? 'line-clamp-3' : ''
                        }`}
                      >
                        <RichText text={description} preserveNewlines />
                      </p>
                      {isLong && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                          }
                          className="btn-glass inline-flex min-h-[32px] items-center rounded-lg px-3 py-1 text-xs font-medium text-blue-700 dark:text-blue-300"
                        >
                          {isExpanded ? ui.showLess : ui.showMore}
                        </button>
                      )}
                    </>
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
