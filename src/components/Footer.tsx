import { Moon, ShieldCheck, Sun } from 'lucide-react';
import type { Language, SiteProfile, ThemeMode } from '../types/portfolio';
import { buildSocialLinks, pickLocalized } from '../utils/portfolioLogic';
import { getUiCopy } from '../i18n/copy';
import { SocialIcon } from './SocialIcon';

interface FooterProps {
  profile: SiteProfile;
  theme: ThemeMode;
  lang: Language;
  onToggleTheme: () => void;
  onOpenAdmin: () => void;
}

export function Footer({
  profile,
  theme,
  lang,
  onToggleTheme,
  onOpenAdmin,
}: FooterProps) {
  const year = new Date().getFullYear();
  const copy = getUiCopy(lang);
  const socials = buildSocialLinks(profile);
  const name = pickLocalized(profile.nameBn, profile.nameEn, lang);

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1117]">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="space-y-2">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            {name}
          </a>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            © {year} {profile.nameEn} · {copy.footer.rights}
          </p>
        </div>

        <nav
          aria-label={lang === 'en' ? 'Footer navigation' : 'ফুটার নেভিগেশন'}
          className="flex flex-wrap items-center gap-5 text-sm text-slate-600 dark:text-slate-400"
        >
          <a href="#posts" className="hover:text-slate-900 dark:hover:text-slate-100">{copy.nav.posts}</a>
          <a href="#gallery" className="hover:text-slate-900 dark:hover:text-slate-100">{copy.nav.gallery}</a>
          <a href="#videos" className="hover:text-slate-900 dark:hover:text-slate-100">{copy.nav.videos}</a>
          <a href="#articles" className="hover:text-slate-900 dark:hover:text-slate-100">{copy.nav.articles}</a>
          <a href="#contact" className="hover:text-slate-900 dark:hover:text-slate-100">{copy.nav.contact}</a>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.footer.adminLink}
          </button>
        </nav>

        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto">
          {socials.map((social) => (
            <a
              key={social.id}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-slate-300 hover:text-blue-600 dark:border-slate-800 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-blue-400"
            >
              <SocialIcon platform={social.platform} className="h-4 w-4" />
            </a>
          ))}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? copy.nav.toLight : copy.nav.toDark}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-100"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </footer>
  );
}
