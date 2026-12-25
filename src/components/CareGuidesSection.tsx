import { useEffect, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { CareGuideItem, GuideUrgency, Language } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import { pickLocalized, splitParagraphs } from '../utils/portfolioLogic';
import { CATEGORY_LABELS, getUiCopy } from '../i18n/copy';
import { RichText } from './RichText';
import { SectionHeading } from './SectionHeading';

interface CareGuidesSectionProps {
  guides: CareGuideItem[];
  lang: Language;
  siteTexts?: SiteTextsDoc;
  focusedId?: string | null;
  onClearFocus?: () => void;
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

export function CareGuidesSection({
  guides,
  lang,
  siteTexts,
  focusedId,
  onClearFocus,
}: CareGuidesSectionProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const ui = getUiCopy(lang, siteTexts);
  const copy = ui.guides;

  useEffect(() => {
    if (!focusedId) return;
    if (!guides.some((g) => g.id === focusedId)) {
      onClearFocus?.();
      return;
    }
    setOpenId(focusedId);
    const timer = window.setTimeout(() => {
      document
        .getElementById(`item-guide-${focusedId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      onClearFocus?.();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [focusedId, guides, onClearFocus]);

  if (guides.length === 0) return null;

  return (
    <section
      id="guides"
      className="glass-section-alt py-10 sm:py-12"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title={copy.title} />

        <div className="glass-panel mt-6 divide-y divide-slate-900/8 overflow-hidden rounded-2xl dark:divide-white/10">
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
                  className="flex w-full flex-col gap-2 px-4 py-4 text-left transition-colors hover:bg-[#fffdf8]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-900 sm:px-6 sm:py-5 dark:hover:bg-white/[0.06] dark:focus-visible:ring-slate-200"
                >
                  <div className="flex w-full items-center justify-between gap-2 text-xs font-semibold">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 shrink-0 rounded-full ${urgencyStyle.dot}`}
                      />
                      <span className={urgencyStyle.text}>
                        {CATEGORY_LABELS.guideUrgency[guide.urgency][lang]}
                      </span>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 dark:text-slate-400 ${
                        isOpen ? 'rotate-180 text-slate-950 dark:text-white' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="w-full break-words text-lg font-semibold leading-snug text-slate-900 sm:text-xl dark:text-slate-100">
                    {title}
                  </h3>
                  <p className="w-full text-sm leading-[1.7] text-slate-600 dark:text-slate-400">
                    {summary}
                  </p>
                </button>

                {isOpen && (
                  <div className="grid gap-6 border-t border-white/60 bg-[#faf6ee]/45 px-4 py-5 sm:grid-cols-2 sm:px-6 sm:py-6 dark:border-white/10 dark:bg-white/[0.03]">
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

        <p className="mt-4 flex items-start gap-2.5 text-xs leading-[1.75] text-slate-500 sm:text-[13px] dark:text-slate-400">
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
