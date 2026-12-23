import { Mail, MapPin, Search } from 'lucide-react';
import type { Language, SiteProfile } from '../types/portfolio';
import { buildMessagingLinks, buildSocialLinks, pickLocalized } from '../utils/portfolioLogic';
import { getUiCopy } from '../i18n/copy';
import { SafeImage } from './SafeImage';
import { SocialIcon } from './SocialIcon';
import { MessagingIcon } from './MessagingIcon';

interface HeroSectionProps {
  profile: SiteProfile;
  lang: Language;
  onOpenSearch: () => void;
  onUnconfiguredMessagingClick: (label: string) => void;
}

export function HeroSection({
  profile,
  lang,
  onOpenSearch,
  onUnconfiguredMessagingClick,
}: HeroSectionProps) {
  const copy = getUiCopy(lang).hero;
  const messagingCopy = getUiCopy(lang).messaging;
  const socials = buildSocialLinks(profile);
  const messagingLinks = buildMessagingLinks(profile);
  const name = pickLocalized(profile.nameBn, profile.nameEn, lang);
  const role = pickLocalized(profile.roleBn, profile.roleEn, lang);
  const shortBio = pickLocalized(profile.shortBioBn, profile.shortBioEn, lang);
  const fullBio = pickLocalized(profile.fullBioBn, profile.fullBioEn, lang);
  const location = pickLocalized(profile.locationBn, profile.locationEn, lang);

  return (
    <section
      id="top"
      className="border-b border-slate-200 bg-white dark:border-slate-800/80 dark:bg-[#0D1117]"
    >
      <div className="mx-auto max-w-4xl px-4 py-8 text-center sm:px-6 md:py-12 lg:px-8 lg:py-14">
        <div className="flex flex-col items-center">
          <div className="relative mb-5 aspect-square w-36 overflow-hidden rounded-full border-4 border-white bg-gradient-to-br from-slate-100 via-blue-50/70 to-slate-200 shadow-lg ring-1 ring-slate-200 sm:w-44 md:w-52 dark:border-slate-800 dark:from-slate-800 dark:via-slate-900 dark:to-blue-950/60 dark:ring-slate-700">
            <SafeImage
              src={profile.avatarUrl}
              alt={name}
              fallbackTitle={name}
              fallbackVariant="monolith"
              loading="eager"
              className="h-full w-full object-cover object-top"
            />
          </div>

          <div className="flex flex-col items-center justify-center gap-1 text-sm text-slate-600 sm:flex-row sm:flex-wrap sm:gap-x-3 dark:text-slate-300">
            <span>{role}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {location}
            </span>
          </div>

          <h1 className="mt-3 text-[clamp(2.1rem,4.4vw,3.4rem)] font-bold leading-[1.15] tracking-tight text-slate-900 dark:text-slate-50">
            {name}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-[1.7] text-slate-600 sm:text-base dark:text-slate-300">
            {shortBio}
          </p>

          {fullBio && (
            <p className="mt-2.5 max-w-2xl text-xs leading-[1.7] text-slate-600 sm:text-sm dark:text-slate-300/90">
              {fullBio}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#contact"
              className="inline-flex min-h-[42px] whitespace-nowrap items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400 dark:focus-visible:ring-offset-[#0D1117]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {copy.primaryCta}
            </a>

            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex min-h-[42px] whitespace-nowrap items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {copy.searchCta}
            </button>
          </div>

          <div className="mt-6 w-full max-w-lg border-t border-slate-200 pt-5 dark:border-slate-800">
            <p className="mb-3 text-xs font-medium text-slate-500 dark:text-slate-400">
              {copy.socialsLabel}
            </p>
            <div className="flex flex-nowrap items-center justify-center gap-2.5 sm:gap-3">
              {socials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${social.label} profile`}
                  title={social.label}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:border-blue-600 hover:bg-blue-50 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:h-11 sm:w-11 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-400 dark:hover:bg-blue-950/40 dark:hover:text-blue-400"
                >
                  <SocialIcon platform={social.platform} className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                </a>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-nowrap items-center justify-center gap-2 sm:gap-2.5">
            <span className="hidden text-xs font-medium text-slate-500 sm:inline dark:text-slate-400">
              {messagingCopy.shortLabel}:
            </span>
            {messagingLinks.map((item) => {
              const colorMap = {
                messenger: 'hover:border-[#0084FF] hover:text-[#0084FF]',
                whatsapp: 'hover:border-[#25D366] hover:text-[#25D366]',
                telegram: 'hover:border-[#229ED9] hover:text-[#229ED9]',
              } as const;
              const baseClass = `inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-800 dark:bg-[#11161F] dark:text-slate-300 ${colorMap[item.platform]}`;
              if (item.url) {
                return (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className={baseClass}
                  >
                    <MessagingIcon platform={item.platform} className="h-3.5 w-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </a>
                );
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onUnconfiguredMessagingClick(item.label)}
                  aria-label={item.label}
                  className={baseClass}
                >
                  <MessagingIcon platform={item.platform} className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="overflow-hidden border-t border-slate-200 bg-slate-50 py-3 dark:border-slate-800 dark:bg-[#0A0D12]"
      >
        <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap text-xs font-medium tracking-wide text-slate-500 dark:text-slate-400">
          {[...copy.marquee, ...copy.marquee].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-8">
              <span>{item}</span>
              <span>·</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
