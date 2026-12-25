import { useEffect } from 'react';
import { ArrowUpRight, Bell, X } from 'lucide-react';
import type { Language, SiteSettingsDoc } from '../types/portfolio';
import { pickLocalized, sanitizeLinkUrl } from '../utils/portfolioLogic';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { RichText } from './RichText';

interface VisitorNoticeModalProps {
  settings: SiteSettingsDoc;
  lang: Language;
  onClose: () => void;
  isPreview?: boolean;
}

export function VisitorNoticeModal({
  settings,
  lang,
  onClose,
  isPreview = false,
}: VisitorNoticeModalProps) {
  const isEn = lang === 'en';
  const title = pickLocalized(settings.noticeTitleBn, settings.noticeTitleEn, lang);
  const body = pickLocalized(settings.noticeBodyBn, settings.noticeBodyEn, lang);
  const ctaLabel = pickLocalized(settings.noticeCtaLabelBn, settings.noticeCtaLabelEn, lang);
  const safeCtaUrl = sanitizeLinkUrl(settings.noticeCtaUrl);

  useBodyScrollLock(true);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const isExternalCta = Boolean(
    safeCtaUrl && (safeCtaUrl.startsWith('http://') || safeCtaUrl.startsWith('https://'))
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title || (isEn ? 'Notice' : 'নোটিশ')}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4 md:backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-modal animate-modal-in flex max-h-[85dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl text-slate-900 dark:text-slate-100"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-900/10 px-5 py-4 dark:border-white/10">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="glass-row flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-900 dark:text-slate-100">
              <Bell className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {isPreview
                  ? isEn
                    ? 'Notice Preview'
                    : 'নোটিশ প্রিভিউ'
                  : isEn
                    ? 'Notice'
                    : 'নোটিশ'}
              </p>
              {title && (
                <h3 className="w-full break-words text-base font-semibold leading-snug text-slate-900 sm:text-lg dark:text-slate-100">
                  {title}
                </h3>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close notice' : 'নোটিশ বন্ধ করুন'}
            className="btn-glass flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:text-black dark:text-slate-200 dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {body ? (
            <div className="text-sm leading-[1.8] text-slate-700 sm:text-[15px] dark:text-slate-200">
              <RichText text={body} preserveNewlines />
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {isEn ? 'No notice message entered yet.' : 'এখনো কোনো নোটিশ বার্তা লেখা হয়নি।'}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-900/10 px-5 py-3.5 dark:border-white/10">
          {safeCtaUrl && ctaLabel && (
            <a
              href={safeCtaUrl}
              target={isExternalCta ? '_blank' : undefined}
              rel={isExternalCta ? 'noopener noreferrer' : undefined}
              onClick={() => {
                if (!isPreview) onClose();
              }}
              className="btn-glass-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold sm:text-sm"
            >
              <span>{ctaLabel}</span>
              {isExternalCta && <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className={`${
              safeCtaUrl && ctaLabel ? 'btn-glass text-slate-900 dark:text-slate-100' : 'btn-glass-primary'
            } inline-flex min-h-[38px] items-center rounded-xl px-4 py-1.5 text-xs font-semibold sm:text-sm`}
          >
            {isEn ? 'Close' : 'ঠিক আছে'}
          </button>
        </div>
      </div>
    </div>
  );
}
