import { useEffect, useRef } from 'react';
import type { Language, SiteProfile } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import { getUiCopy } from '../i18n/copy';
import { pickLocalized } from '../utils/portfolioLogic';

interface FooterProps {
  profile: SiteProfile;
  lang: Language;
  siteTexts?: SiteTextsDoc;
  onOpenAdmin: () => void;
}

export function Footer({
  profile,
  lang,
  siteTexts,
  onOpenAdmin,
}: FooterProps) {
  const year = new Date().getFullYear();
  const copy = getUiCopy(lang, siteTexts);
  const displayName = pickLocalized(profile.nameBn, profile.nameEn, lang);

  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) {
        window.clearTimeout(tapTimerRef.current);
      }
    };
  }, []);

  const handleCopyrightTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) {
      window.clearTimeout(tapTimerRef.current);
    }
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      onOpenAdmin();
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 2500);
  };

  return (
    <footer className="glass-footer">
      <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-5 text-center sm:px-6 lg:px-8">
        <p
          onClick={handleCopyrightTap}
          className="select-none text-sm text-slate-500 dark:text-slate-400"
        >
          © {year} {displayName} · {copy.footer.rights}
        </p>
      </div>
    </footer>
  );
}
