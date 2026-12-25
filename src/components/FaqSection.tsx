import { useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { FaqItem, Language } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import { pickLocalized } from '../utils/portfolioLogic';
import { getUiCopy } from '../i18n/copy';
import { RichText } from './RichText';
import { SectionHeading } from './SectionHeading';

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

  const [openId, setOpenId] = useState<string | null>(null);

  if (visible.length === 0) return null;

  return (
    <section
      id="faq"
      className="border-b border-[#E2DDD2] bg-[#F5F2EB] py-10 sm:py-12 dark:border-slate-800/80 dark:bg-[#0D1117]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title={copy.title} />

        <div className="mx-auto mt-6 max-w-3xl">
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
                        className="flex min-h-[56px] w-full items-center justify-between gap-4 py-5 text-left text-base font-semibold leading-snug text-slate-900 transition-colors hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 sm:text-[17px] dark:text-slate-100 dark:hover:text-white dark:focus-visible:ring-slate-200"
                      >
                        <span className="line-clamp-2">{question}</span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 dark:text-slate-400 ${
                            isOpen ? 'rotate-180 text-slate-950 dark:text-white' : ''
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

          <p className="mt-4 flex items-start gap-2.5 text-xs leading-[1.75] text-slate-500 sm:text-[13px] dark:text-slate-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
            <span>{ui.medicalDisclaimer}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
