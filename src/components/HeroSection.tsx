import { Mail, MapPin, Search } from 'lucide-react';
import type { Language, SiteProfile } from '../types/portfolio';
import type { SiteTextsDoc } from '../data/siteTexts';
import { buildSocialLinks, pickLocalized } from '../utils/portfolioLogic';
import { getUiCopy } from '../i18n/copy';
import { optimizeCloudinaryUrl, SafeImage } from './SafeImage';
import { SocialIcon } from './SocialIcon';
import { RichText } from './RichText';

interface HeroSectionProps {
  profile: SiteProfile;
  lang: Language;
  siteTexts?: SiteTextsDoc;
  isLoading?: boolean;
  onOpenSearch: () => void;
}

export function HeroSection({
  profile,
  lang,
  siteTexts,
  isLoading = false,
  onOpenSearch,
}: HeroSectionProps) {
  const copy = getUiCopy(lang, siteTexts).hero;
  const socials = buildSocialLinks(profile);
  const name = pickLocalized(profile.nameBn, profile.nameEn, lang);
  const role = pickLocalized(profile.roleBn, profile.roleEn, lang);
  const shortBio = pickLocalized(profile.shortBioBn, profile.shortBioEn, lang);
  const fullBio = pickLocalized(profile.fullBioBn, profile.fullBioEn, lang);
  const location = pickLocalized(profile.locationBn, profile.locationEn, lang);

  return (
    <section
      id="top"
      className="glass-section"
    >
      <div className="mx-auto max-w-4xl px-4 py-8 text-center sm:px-6 md:py-10 lg:px-8 lg:py-12">
        <div className="flex flex-col items-center">
          <div className="glass-avatar-ring relative mb-4 aspect-square w-32 overflow-hidden rounded-full sm:w-40 md:w-44">
            <SafeImage
              src={optimizeCloudinaryUrl(profile.avatarUrl, 520, true)}
              alt={name}
              fallbackTitle={name}
              fallbackVariant="monolith"
              loading="eager"
              fetchPriority="high"
              disablePlaceholderBg
              className="h-full w-full object-cover object-top"
            />
          </div>

          {isLoading && !name ? (
            <>
              <div
                aria-hidden="true"
                className="mt-1 h-9 w-56 animate-pulse rounded-xl bg-slate-900/10 sm:h-11 sm:w-72 dark:bg-white/10"
              />
              <div
                aria-hidden="true"
                className="mt-3 h-4 w-64 max-w-full animate-pulse rounded-md bg-slate-900/10 sm:w-96 dark:bg-white/10"
              />
              <div
                aria-hidden="true"
                className="glass-panel mt-4 w-full max-w-3xl space-y-2.5 rounded-2xl px-5 py-4 sm:px-6 sm:py-5"
              >
                <div className="mx-auto h-3.5 w-[92%] animate-pulse rounded bg-slate-900/10 dark:bg-white/10" />
                <div className="mx-auto h-3.5 w-[78%] animate-pulse rounded bg-slate-900/10 dark:bg-white/10" />
                <div className="mx-auto h-3.5 w-[64%] animate-pulse rounded bg-slate-900/10 dark:bg-white/10" />
              </div>
            </>
          ) : (
            <>
              <h1 className="w-full break-words text-[clamp(2rem,4.2vw,3.2rem)] font-semibold leading-[1.32] tracking-tight text-slate-900 dark:text-slate-50">
                {name}
              </h1>

              {(role || location) && (
                <div className="mt-2.5 flex flex-col items-center justify-center gap-1 text-sm font-medium text-slate-600 sm:flex-row sm:flex-wrap sm:gap-x-2.5 dark:text-slate-300">
                  {role && <span>{role}</span>}
                  {role && location && (
                    <span aria-hidden="true" className="hidden sm:inline text-slate-400 dark:text-slate-500">·</span>
                  )}
                  {location && (
                    <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-900 dark:text-slate-100" aria-hidden="true" />
                      <span>{location}</span>
                    </span>
                  )}
                </div>
              )}

              {(shortBio || fullBio) && (
                <div className="glass-panel mt-4 w-full max-w-3xl space-y-2.5 rounded-2xl px-5 py-3.5 text-center sm:px-6 sm:py-4">
                  {shortBio && (
                    <p className="text-[15px] leading-[1.78] text-slate-700 sm:text-base dark:text-slate-200/95">
                      <RichText text={shortBio} preserveNewlines />
                    </p>
                  )}

                  {fullBio && (
                    <p className="text-[15px] leading-[1.78] text-slate-600 sm:text-[15.5px] dark:text-slate-300">
                      <RichText text={fullBio} preserveNewlines />
                    </p>
                  )}
                </div>
              )}
            </>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <a
              href="#contact"
              className="btn-glass-primary inline-flex min-h-[42px] whitespace-nowrap items-center justify-center gap-2 rounded-xl px-5 py-2 text-sm font-medium"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {copy.primaryCta}
            </a>

            <button
              type="button"
              onClick={onOpenSearch}
              className="btn-glass inline-flex min-h-[42px] whitespace-nowrap items-center justify-center gap-2 rounded-xl px-5 py-2 text-sm font-medium"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {copy.searchCta}
            </button>
          </div>

          <div className="mt-5 w-full max-w-xl">
            <p className="mb-2.5 text-center text-xs font-medium tracking-wide text-slate-500 dark:text-slate-400">
              {copy.socialsLabel}
            </p>
            <div className="flex items-center justify-center gap-3 sm:gap-4">
              <span
                aria-hidden="true"
                className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D2CBBF] to-[#D2CBBF] dark:via-slate-700 dark:to-slate-700"
              />
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
                {socials.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${social.label} profile`}
                    title={social.label}
                    className="btn-glass flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-700 hover:text-black dark:text-slate-300 dark:hover:text-white"
                  >
                    <SocialIcon platform={social.platform} className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                  </a>
                ))}
              </div>
              <span
                aria-hidden="true"
                className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D2CBBF] to-[#D2CBBF] dark:via-slate-700 dark:to-slate-700"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
