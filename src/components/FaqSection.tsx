import { useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { FaqItem, Language } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import { pickLocalized } from '../utils/portfolioLogic';
import { getUiCopy } from '../i18n/copy';
import { RichText } from './RichText';

interface FaqSectionProps {
  faqs: FaqItem[];
  lang: Language;
  siteTexts?: SiteTextsDoc;
}

export function FaqSection({ faqs, lang, siteTexts }: FaqSectionProps) {
  const ui = getUiCopy(lang, siteTexts);
  const copy = ui.faq;
  const visible = [...faqs]
    .filter((item) => item.published !== false)
    .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  const [openId, setOpenId] = useState<string | null>(visible[0]?.id ?? null);

  if (visible.length === 0) return null;

  return (
    <section
      id="faq"
      className="border-b border-[#E2DDD2] bg-[#F5F2EB] py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0D1117]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
            {copy.title}
          </h2>
          <p className="text-sm leading-[1.8] text-slate-600 sm:text-base dark:text-slate-300">
            {copy.subtitle}
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-3xl">
          <div className="divide-y divide-[#E2DDD2] border-t border-b border-[#E2DDD2] dark:divide-slate-800 dark:border-slate-800">
              {visible.map((item) => {
                const isOpen = openId === item.id;
                const question = pickLocalized(item.questionBn, item.questionEn, lang);
                const answer = pickLocalized(item.answerBn, item.answerEn, lang);
                const panelId = `faq-panel-${item.id}`;
                const triggerId = `faq-trigger-${item.id}`;

                return (
                  <div key={item.id}>
                    <h3>
                      <button
                        id={triggerId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
                        className="flex min-h-[56px] w-full items-center justify-between gap-4 py-5 text-left text-base font-semibold leading-snug text-slate-900 transition-colors hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-[17px] dark:text-slate-100 dark:hover:text-blue-400"
                      >
                        <span className="line-clamp-2">{question}</span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 dark:text-slate-400 ${
                            isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    {isOpen && (
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        className="pb-6 pr-8"
                      >
                        <p className="max-w-[68ch] text-sm leading-[1.85] text-slate-600 sm:text-[15.5px] dark:text-slate-300">
                          <RichText text={answer} preserveNewlines />
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

          <p className="mt-6 flex items-start gap-2.5 text-xs leading-[1.75] text-slate-500 sm:text-[13px] dark:text-slate-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
            <span>{ui.medicalDisclaimer}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
