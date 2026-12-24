import { useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { CareGuideItem, GuideUrgency, Language } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import { pickLocalized, splitParagraphs } from '../utils/portfolioLogic';
import { CATEGORY_LABELS, getUiCopy } from '../i18n/copy';
import { RichText } from './RichText';

interface CareGuidesSectionProps {
  guides: CareGuideItem[];
  lang: Language;
  siteTexts?: SiteTextsDoc;
}

const URGENCY_STYLES: Record<
  GuideUrgency,
  { dot: string; text: string }
> = {
  urgent: {
    dot: 'bg-rose-500 dark:bg-rose-400',
    text: 'text-rose-700 dark:text-rose-300',
  },
  soon: {
    dot: 'bg-amber-500 dark:bg-amber-400',
    text: 'text-amber-700 dark:text-amber-300',
  },
  routine: {
    dot: 'bg-emerald-500 dark:bg-emerald-400',
    text: 'text-emerald-700 dark:text-emerald-300',
  },
};

export function CareGuidesSection({ guides, lang, siteTexts }: CareGuidesSectionProps) {
  const [openId, setOpenId] = useState<string | null>(guides[0]?.id ?? null);
  const ui = getUiCopy(lang, siteTexts);
  const copy = ui.guides;

  if (guides.length === 0) return null;

  return (
    <section
      id="guides"
      className="border-b border-[#E2DDD2] bg-[#EFECE3] py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0A0D12]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
            {copy.title}
          </h2>
          <p className="text-sm leading-[1.78] text-slate-600 sm:text-base dark:text-slate-400">
            {copy.subtitle}
          </p>
        </div>

        <div className="mt-8 divide-y divide-[#E2DDD2] overflow-hidden rounded-2xl border border-[#E2DDD2] bg-[#FAF8F3] dark:divide-slate-800 dark:border-slate-800 dark:bg-[#11161F]">
          {guides.map((guide) => {
            const isOpen = openId === guide.id;
            const title = pickLocalized(guide.titleBn, guide.titleEn, lang);
            const summary = pickLocalized(guide.summaryBn, guide.summaryEn, lang);
            const homeSteps = splitParagraphs(
              pickLocalized(guide.homeStepsBn, guide.homeStepsEn, lang)
            );
            const seeDentist = splitParagraphs(
              pickLocalized(guide.seeDentistBn, guide.seeDentistEn, lang)
            );
            const urgencyStyle = URGENCY_STYLES[guide.urgency] ?? URGENCY_STYLES.routine;

            return (
              <div key={guide.id} id={`item-guide-${guide.id}`}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : guide.id)}
                  className="flex w-full items-start justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-[#F3EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 sm:px-6 dark:hover:bg-slate-800/30"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 shrink-0 rounded-full ${urgencyStyle.dot}`}
                      />
                      <span className={urgencyStyle.text}>
                        {CATEGORY_LABELS.guideUrgency[guide.urgency][lang]}
                      </span>
                    </div>
                    <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-slate-900 sm:text-xl dark:text-slate-100">
                      {title}
                    </h3>
                    <p className="line-clamp-2 max-w-3xl text-sm leading-[1.7] text-slate-600 dark:text-slate-400">
                      {summary}
                    </p>
                  </div>

                  <ChevronDown
                    className={`mt-1 h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 dark:text-slate-500 ${
                      isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div className="grid gap-6 border-t border-[#E6E1D6] bg-[#F3EFE6]/70 px-5 py-5 sm:grid-cols-2 sm:px-6 sm:py-6 dark:border-slate-800/70 dark:bg-[#0D1117]/60">
                    <div className="space-y-2.5">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {copy.homeCareLabel}
                      </h4>
                      <ul className="space-y-2 text-sm leading-[1.75] text-slate-700 dark:text-slate-300">
                        {homeSteps.map((step, idx) => (
                          <li key={idx} className="flex gap-2.5">
                            <span
                              aria-hidden="true"
                              className="text-emerald-600 dark:text-emerald-400"
                            >
                              —
                            </span>
                            <span><RichText text={step} /></span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2.5">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {copy.seeDentistLabel}
                      </h4>
                      <ul className="space-y-2 text-sm leading-[1.75] text-slate-700 dark:text-slate-300">
                        {seeDentist.map((item, idx) => (
                          <li key={idx} className="flex gap-2.5">
                            <span
                              aria-hidden="true"
                              className="text-rose-600 dark:text-rose-400"
                            >
                              —
                            </span>
                            <span><RichText text={item} /></span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <p className="mt-6 flex items-start gap-2.5 text-xs leading-[1.75] text-slate-500 sm:text-[13px] dark:text-slate-400">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500"
            aria-hidden="true"
          />
          <span>{ui.medicalDisclaimer}</span>
        </p>
      </div>
    </section>
  );
}
