import { useEffect, useRef, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import type { Language, SiteProfile } from '../types/portfolio';
import { buildMessagingLinks } from '../utils/portfolioLogic';
import { getUiCopy } from '../i18n/copy';
import { MessagingIcon } from './MessagingIcon';

interface InstantMessagingWidgetProps {
  profile: SiteProfile;
  lang: Language;
  onUnconfiguredClick: (label: string) => void;
}

const ACCENT_MAP = {
  messenger: 'text-[#0084FF] bg-[#0084FF]/10 dark:bg-[#0084FF]/15',
  whatsapp: 'text-[#25D366] bg-[#25D366]/10 dark:bg-[#25D366]/15',
  telegram: 'text-[#229ED9] bg-[#229ED9]/10 dark:bg-[#229ED9]/15',
} as const;

export function InstantMessagingWidget({
  profile,
  lang,
  onUnconfiguredClick,
}: InstantMessagingWidgetProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const copy = getUiCopy(lang).messaging;
  const links = buildMessagingLinks(profile);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  return (
    <div
      ref={wrapperRef}
      className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-5 sm:right-5"
    >
      {open && (
        <div
          role="dialog"
          aria-label={copy.title}
          className="animate-modal-in w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-700 dark:bg-[#11161F]"
        >
          <p className="px-3 pb-2 pt-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            {copy.title}
          </p>
          <div className="space-y-1">
            {links.map((item) => {
              const iconClasses = ACCENT_MAP[item.platform];
              if (item.url) {
                return (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${iconClasses}`}>
                      <MessagingIcon platform={item.platform} className="h-5 w-5" />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </a>
                );
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onUnconfiguredClick(item.label);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${iconClasses}`}>
                    <MessagingIcon platform={item.platform} className="h-5 w-5" />
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={copy.title}
        title={copy.title}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition-transform duration-150 hover:scale-105 hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:h-13 sm:w-13 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400 dark:focus-visible:ring-offset-[#0A0D12]"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
