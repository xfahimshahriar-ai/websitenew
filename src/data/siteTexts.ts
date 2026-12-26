import type { Language } from '../types/portfolio';

export type SiteTextGroup =
  | 'nav'
  | 'hero'
  | 'sections'
  | 'disclaimer'
  | 'contact'
  | 'search'
  | 'footer';

export interface SiteTextFieldMeta {
  key: SiteTextKey;
  group: SiteTextGroup;
  labelBn: string;
  labelEn: string;
  multiline?: boolean;
}

export type SiteTextKey =
  | 'siteTitle'
  | 'navPosts'
  | 'navGallery'
  | 'navVideos'
  | 'navArticles'
  | 'navGuides'
  | 'navResources'
  | 'navEducation'
  | 'navFaq'
  | 'navContact'
  | 'navSearch'
  | 'heroPrimaryCta'
  | 'heroSearchCta'
  | 'heroSocialsLabel'
  | 'postsTitle'
  | 'postsSubtitle'
  | 'postsEmpty'
  | 'galleryTitle'
  | 'gallerySubtitle'
  | 'galleryShareLabel'
  | 'videosTitle'
  | 'videosSubtitle'
  | 'videosDescriptionLabel'
  | 'videosPreviewNote'
  | 'videosShareLabel'
  | 'articlesTitle'
  | 'articlesSubtitle'
  | 'articlesSearchPlaceholder'
  | 'articlesReadMore'
  | 'articlesMinRead'
  | 'articlesTakeaways'
  | 'articlesNextLabel'
  | 'articlesPrevLabel'
  | 'articlesEmpty'
  | 'articlesSavedFilter'
  | 'articlesSaveBtn'
  | 'articlesSavedBtn'
  | 'articlesShareBtn'
  | 'articlesCopyLinkBtn'
  | 'guidesTitle'
  | 'guidesSubtitle'
  | 'guidesHomeCareLabel'
  | 'guidesSeeDentistLabel'
  | 'resourcesTitle'
  | 'resourcesSubtitle'
  | 'resourcesEmpty'
  | 'resourcesOpenBtn'
  | 'resourcesSubItemsLabel'
  | 'resourcesSaveLabel'
  | 'resourcesSavedLabel'
  | 'resourcesShareLabel'
  | 'educationTitle'
  | 'educationSubtitle'
  | 'faqTitle'
  | 'faqSubtitle'
  | 'medicalDisclaimer'
  | 'contactTitle'
  | 'contactSubtitle'
  | 'contactEmailHeading'
  | 'contactPhoneHeading'
  | 'contactPhoneValue'
  | 'contactLocationHeading'
  | 'contactResponseHeading'
  | 'contactResponseValue'
  | 'contactNameLabel'
  | 'contactNamePlaceholder'
  | 'contactEmailLabel'
  | 'contactSubjectLabel'
  | 'contactSubjectPlaceholder'
  | 'contactMessageLabel'
  | 'contactMessagePlaceholder'
  | 'contactSubmit'
  | 'contactSending'
  | 'contactSuccessTitle'
  | 'contactSuccessDesc'
  | 'contactErrorDesc'
  | 'searchTitle'
  | 'searchPlaceholder'
  | 'searchSearching'
  | 'searchPrompt'
  | 'searchNoResults'
  | 'searchAllLabel'
  | 'searchSuggestionsLabel'
  | 'searchSuggestionsList'
  | 'showMore'
  | 'showLess'
  | 'scrollToTop'
  | 'footerRights'
  | 'toastCopied'
  | 'toastMessageSent'
  | 'customCategoriesJson'
  | 'customTagMapJson';

export type SiteTextOverrides = Partial<Record<SiteTextKey, string>>;

export interface SiteTextsDoc {
  bn: SiteTextOverrides;
  en: SiteTextOverrides;
}

export const SITE_TEXT_GROUPS: { id: SiteTextGroup; labelBn: string; labelEn: string }[] = [
  { id: 'nav', labelBn: 'ব্রাউজার টাইটেল ও নেভিগেশন মেনু', labelEn: 'Browser Title & Navigation' },
  { id: 'hero', labelBn: 'হিরো ও বাটন', labelEn: 'Hero & Buttons' },
  { id: 'sections', labelBn: 'সেকশন শিরোনাম, বিবরণ ও বাটন', labelEn: 'Section Headings, Subtitles & Labels' },
  { id: 'disclaimer', labelBn: 'মেডিকেল ডিসক্লেইমার', labelEn: 'Medical Disclaimer' },
  { id: 'contact', labelBn: 'যোগাযোগ সেকশন ও ফর্ম', labelEn: 'Contact Section & Form' },
  { id: 'search', labelBn: 'সার্চ বক্স', labelEn: 'Search Modal' },
  { id: 'footer', labelBn: 'ফুটার, নোটিফিকেশন ও অন্যান্য', labelEn: 'Footer, Toasts & Misc' },
];

export const SITE_TEXT_FIELDS: SiteTextFieldMeta[] = [
  // Browser Title & Navigation
  { key: 'siteTitle', group: 'nav', labelBn: 'ব্রাউজার ট্যাব টাইটেল', labelEn: 'Browser Tab Title' },
  { key: 'navPosts', group: 'nav', labelBn: 'মেনু: পোস্ট', labelEn: 'Menu: Posts' },
  { key: 'navGallery', group: 'nav', labelBn: 'মেনু: গ্যালারি', labelEn: 'Menu: Gallery' },
  { key: 'navVideos', group: 'nav', labelBn: 'মেনু: ভিডিও', labelEn: 'Menu: Videos' },
  { key: 'navArticles', group: 'nav', labelBn: 'মেনু: আর্টিকেল', labelEn: 'Menu: Articles' },
  { key: 'navGuides', group: 'nav', labelBn: 'মেনু: যত্ন গাইড', labelEn: 'Menu: Guides' },
  { key: 'navResources', group: 'nav', labelBn: 'মেনু: রিসোর্স', labelEn: 'Menu: Resources' },
  { key: 'navEducation', group: 'nav', labelBn: 'মেনু: শিক্ষা ও অর্জন', labelEn: 'Menu: Education' },
  { key: 'navFaq', group: 'nav', labelBn: 'মেনু: সাধারণ জিজ্ঞাসা', labelEn: 'Menu: FAQ' },
  { key: 'navContact', group: 'nav', labelBn: 'মেনু: যোগাযোগ', labelEn: 'Menu: Contact' },
  { key: 'navSearch', group: 'nav', labelBn: 'সার্চ লেবেল', labelEn: 'Search Label' },

  // Hero
  { key: 'heroPrimaryCta', group: 'hero', labelBn: 'প্রধান বাটন', labelEn: 'Primary Button' },
  { key: 'heroSearchCta', group: 'hero', labelBn: 'সার্চ বাটন', labelEn: 'Search Button' },
  { key: 'heroSocialsLabel', group: 'hero', labelBn: 'সোশ্যাল মিডিয়া শিরোনাম', labelEn: 'Socials Label' },

  // Sections
  { key: 'postsTitle', group: 'sections', labelBn: 'পোস্ট শিরোনাম', labelEn: 'Posts Title' },
  { key: 'postsSubtitle', group: 'sections', labelBn: 'পোস্ট বিবরণ', labelEn: 'Posts Subtitle', multiline: true },
  { key: 'postsEmpty', group: 'sections', labelBn: 'পোস্ট না থাকলে বার্তা', labelEn: 'Empty Posts Text' },

  { key: 'galleryTitle', group: 'sections', labelBn: 'গ্যালারি শিরোনাম', labelEn: 'Gallery Title' },
  { key: 'gallerySubtitle', group: 'sections', labelBn: 'গ্যালারি বিবরণ', labelEn: 'Gallery Subtitle', multiline: true },
  { key: 'galleryShareLabel', group: 'sections', labelBn: 'ছবি শেয়ার লেবেল', labelEn: 'Share Photo Label' },

  { key: 'videosTitle', group: 'sections', labelBn: 'ভিডিও শিরোনাম', labelEn: 'Videos Title' },
  { key: 'videosSubtitle', group: 'sections', labelBn: 'ভিডিও বিবরণ', labelEn: 'Videos Subtitle', multiline: true },
  { key: 'videosDescriptionLabel', group: 'sections', labelBn: 'ভিডিও বিবরণ লেবেল', labelEn: 'Video Description Label' },
  { key: 'videosPreviewNote', group: 'sections', labelBn: 'YouTube লিংক না থাকলে নোট', labelEn: 'Video Preview Note', multiline: true },
  { key: 'videosShareLabel', group: 'sections', labelBn: 'ভিডিও শেয়ার লেবেল', labelEn: 'Share Video Label' },

  { key: 'articlesTitle', group: 'sections', labelBn: 'আর্টিকেল শিরোনাম', labelEn: 'Articles Title' },
  { key: 'articlesSubtitle', group: 'sections', labelBn: 'আর্টিকেল বিবরণ', labelEn: 'Articles Subtitle', multiline: true },
  { key: 'articlesSearchPlaceholder', group: 'sections', labelBn: 'আর্টিকেল সার্চ প্লেসহোল্ডার', labelEn: 'Article Search Placeholder' },
  { key: 'articlesReadMore', group: 'sections', labelBn: 'আর্টিকেল পড়ুন বাটন', labelEn: 'Read Article Button' },
  { key: 'articlesMinRead', group: 'sections', labelBn: 'পড়ার সময় লেবেল', labelEn: 'Reading Time Label' },
  { key: 'articlesTakeaways', group: 'sections', labelBn: 'সারসংক্ষেপ শিরোনাম', labelEn: 'Key Takeaways Label' },
  { key: 'articlesNextLabel', group: 'sections', labelBn: 'পরের আর্টিকেল বাটন', labelEn: 'Next Article Label' },
  { key: 'articlesPrevLabel', group: 'sections', labelBn: 'আগের আর্টিকেল বাটন', labelEn: 'Previous Article Label' },
  { key: 'articlesEmpty', group: 'sections', labelBn: 'আর্টিকেল না থাকলে বার্তা', labelEn: 'Empty Articles Text' },
  { key: 'articlesSavedFilter', group: 'sections', labelBn: 'সংরক্ষিত আর্টিকেল ট্যাব', labelEn: 'Saved Articles Tab' },
  { key: 'articlesSaveBtn', group: 'sections', labelBn: 'আর্টিকেল সেভ বাটন', labelEn: 'Save Bookmark Button' },
  { key: 'articlesSavedBtn', group: 'sections', labelBn: 'সেভ করা অবস্থা', labelEn: 'Saved Bookmark State' },
  { key: 'articlesShareBtn', group: 'sections', labelBn: 'শেয়ার বাটন', labelEn: 'Share Button' },
  { key: 'articlesCopyLinkBtn', group: 'sections', labelBn: 'লিংক কপি বাটন', labelEn: 'Copy Link Button' },

  { key: 'guidesTitle', group: 'sections', labelBn: 'জরুরি যত্ন গাইড শিরোনাম', labelEn: 'Oral Care Guide Title' },
  { key: 'guidesSubtitle', group: 'sections', labelBn: 'জরুরি যত্ন গাইড বিবরণ', labelEn: 'Oral Care Guide Subtitle', multiline: true },
  { key: 'guidesHomeCareLabel', group: 'sections', labelBn: 'তাৎক্ষণিক করণীয় শিরোনাম', labelEn: 'Home Steps Heading' },
  { key: 'guidesSeeDentistLabel', group: 'sections', labelBn: 'কখন ডেন্টিস্ট দেখাবেন শিরোনাম', labelEn: 'See Dentist Heading' },

  { key: 'resourcesTitle', group: 'sections', labelBn: 'স্টাডি রিসোর্স শিরোনাম', labelEn: 'Study Resources Title' },
  { key: 'resourcesSubtitle', group: 'sections', labelBn: 'স্টাডি রিসোর্স বিবরণ', labelEn: 'Study Resources Subtitle', multiline: true },
  { key: 'resourcesEmpty', group: 'sections', labelBn: 'রিসোর্স না থাকলে বার্তা', labelEn: 'Empty Resources Text' },
  { key: 'resourcesOpenBtn', group: 'sections', labelBn: 'রিসোর্স খুলুন বাটন', labelEn: 'Open Resource Button' },
  { key: 'resourcesSubItemsLabel', group: 'sections', labelBn: 'সাব-রিসোর্স লেবেল', labelEn: 'Sub-items Label' },
  { key: 'resourcesSaveLabel', group: 'sections', labelBn: 'রিসোর্স সেভ বাটন', labelEn: 'Save Resource Label' },
  { key: 'resourcesSavedLabel', group: 'sections', labelBn: 'রিসোর্স সংরক্ষিত অবস্থা', labelEn: 'Saved Resource Label' },
  { key: 'resourcesShareLabel', group: 'sections', labelBn: 'রিসোর্স শেয়ার বাটন', labelEn: 'Share Resource Label' },

  { key: 'educationTitle', group: 'sections', labelBn: 'শিক্ষা ও অর্জন শিরোনাম', labelEn: 'Education Title' },
  { key: 'educationSubtitle', group: 'sections', labelBn: 'শিক্ষা ও অর্জন বিবরণ', labelEn: 'Education Subtitle', multiline: true },

  { key: 'faqTitle', group: 'sections', labelBn: 'সাধারণ জিজ্ঞাসা শিরোনাম', labelEn: 'FAQ Title' },
  { key: 'faqSubtitle', group: 'sections', labelBn: 'সাধারণ জিজ্ঞাসা বিবরণ', labelEn: 'FAQ Subtitle', multiline: true },

  // Medical Disclaimer
  { key: 'medicalDisclaimer', group: 'disclaimer', labelBn: 'স্বাস্থ্য সচেতনতা নোট (ডিসক্লেইমার)', labelEn: 'Health Awareness Disclaimer', multiline: true },

  // Contact
  { key: 'contactTitle', group: 'contact', labelBn: 'যোগাযোগ শিরোনাম', labelEn: 'Contact Title' },
  { key: 'contactSubtitle', group: 'contact', labelBn: 'যোগাযোগ বিবরণ', labelEn: 'Contact Subtitle', multiline: true },
  { key: 'contactEmailHeading', group: 'contact', labelBn: 'ইমেইল তথ্য লেবেল', labelEn: 'Email Info Label' },
  { key: 'contactPhoneHeading', group: 'contact', labelBn: 'মোবাইল তথ্য লেবেল', labelEn: 'Phone Info Label' },
  { key: 'contactPhoneValue', group: 'contact', labelBn: 'মোবাইল নাম্বার', labelEn: 'Mobile Number' },
  { key: 'contactLocationHeading', group: 'contact', labelBn: 'অবস্থান তথ্য লেবেল', labelEn: 'Location Info Label' },
  { key: 'contactResponseHeading', group: 'contact', labelBn: 'উত্তরের সময় লেবেল', labelEn: 'Response Time Label' },
  { key: 'contactResponseValue', group: 'contact', labelBn: 'উত্তরের সময় মান', labelEn: 'Response Time Value' },
  { key: 'contactNameLabel', group: 'contact', labelBn: 'ফর্ম: নাম লেবেল', labelEn: 'Form: Name Label' },
  { key: 'contactNamePlaceholder', group: 'contact', labelBn: 'ফর্ম: নাম প্লেসহোল্ডার', labelEn: 'Form: Name Placeholder' },
  { key: 'contactEmailLabel', group: 'contact', labelBn: 'ফর্ম: ইমেইল লেবেল', labelEn: 'Form: Email Label' },
  { key: 'contactSubjectLabel', group: 'contact', labelBn: 'ফর্ম: বিষয় লেবেল', labelEn: 'Form: Subject Label' },
  { key: 'contactSubjectPlaceholder', group: 'contact', labelBn: 'ফর্ম: বিষয় প্লেসহোল্ডার', labelEn: 'Form: Subject Placeholder' },
  { key: 'contactMessageLabel', group: 'contact', labelBn: 'ফর্ম: বার্তা লেবেল', labelEn: 'Form: Message Label' },
  { key: 'contactMessagePlaceholder', group: 'contact', labelBn: 'ফর্ম: বার্তা প্লেসহোল্ডার', labelEn: 'Form: Message Placeholder', multiline: true },
  { key: 'contactSubmit', group: 'contact', labelBn: 'পাঠানোর বাটন', labelEn: 'Submit Button' },
  { key: 'contactSending', group: 'contact', labelBn: 'পাঠানোর সময় লেখা', labelEn: 'Sending Text' },
  { key: 'contactSuccessTitle', group: 'contact', labelBn: 'সফল বার্তা শিরোনাম', labelEn: 'Success Title' },
  { key: 'contactSuccessDesc', group: 'contact', labelBn: 'সফল বার্তা বিবরণ', labelEn: 'Success Description', multiline: true },
  { key: 'contactErrorDesc', group: 'contact', labelBn: 'ফর্ম পাঠাতে সমস্যা হলে বার্তা', labelEn: 'Form Error Fallback', multiline: true },

  // Search
  { key: 'searchTitle', group: 'search', labelBn: 'সার্চ বক্স শিরোনাম', labelEn: 'Search Box Title' },
  { key: 'searchPlaceholder', group: 'search', labelBn: 'সার্চ ইনপুট প্লেসহোল্ডার', labelEn: 'Search Placeholder' },
  { key: 'searchSearching', group: 'search', labelBn: 'খোঁজার সময় লেখা', labelEn: 'Searching Text' },
  { key: 'searchPrompt', group: 'search', labelBn: 'সার্চ নির্দেশনা', labelEn: 'Search Prompt', multiline: true },
  { key: 'searchNoResults', group: 'search', labelBn: 'ফলাফল না পাওয়া গেলে', labelEn: 'No Search Results' },
  { key: 'searchAllLabel', group: 'search', labelBn: 'সব ফিল্টার লেবেল', labelEn: 'All Filter Label' },
  { key: 'searchSuggestionsLabel', group: 'search', labelBn: 'জনপ্রিয় বিষয় শিরোনাম', labelEn: 'Popular Topics Label' },
  { key: 'searchSuggestionsList', group: 'search', labelBn: 'জনপ্রিয় সার্চ শব্দ (কমা দিয়ে লিখুন)', labelEn: 'Search Suggestions (comma-separated)' },

  // Footer & Misc
  { key: 'showMore', group: 'footer', labelBn: 'আরও দেখুন বাটন', labelEn: 'Show More Button' },
  { key: 'showLess', group: 'footer', labelBn: 'কম দেখুন বাটন', labelEn: 'Show Less Button' },
  { key: 'scrollToTop', group: 'footer', labelBn: 'উপরে যান বাটন লেবেল', labelEn: 'Back to Top Label' },
  { key: 'footerRights', group: 'footer', labelBn: 'ফুটার কপিরাইট লেখা', labelEn: 'Footer Rights Text' },
  { key: 'toastCopied', group: 'footer', labelBn: 'লিংক কপি নোটিফিকেশন', labelEn: 'Link Copied Toast' },
  { key: 'toastMessageSent', group: 'footer', labelBn: 'বার্তা পাঠানো নোটিফিকেশন', labelEn: 'Message Sent Toast' },
];

export const EMPTY_SITE_TEXTS: SiteTextsDoc = {
  bn: {},
  en: {},
};

export function resolveSiteText(
  key: SiteTextKey,
  lang: Language,
  overrides?: SiteTextsDoc
): string {
  return overrides?.[lang]?.[key]?.trim() ?? '';
}

export const EXTENDED_SITE_TEXT_KEYS: ReadonlySet<SiteTextKey> = new Set<SiteTextKey>([
  'customCategoriesJson',
  'customTagMapJson',
]);

const EXTENDED_SITE_TEXT_MAX_LEN = 20000;
const DEFAULT_SITE_TEXT_MAX_LEN = 600;

export function sanitizeSiteTextMap(raw: unknown): SiteTextOverrides {
  const out: SiteTextOverrides = {};
  if (!raw || typeof raw !== 'object') return out;
  const validKeys = new Set<string>([
    ...SITE_TEXT_FIELDS.map((f) => f.key),
    ...EXTENDED_SITE_TEXT_KEYS,
  ]);
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (validKeys.has(key) && typeof val === 'string') {
      const maxLen = EXTENDED_SITE_TEXT_KEYS.has(key as SiteTextKey)
        ? EXTENDED_SITE_TEXT_MAX_LEN
        : DEFAULT_SITE_TEXT_MAX_LEN;
      const trimmed = val.trim().slice(0, maxLen);
      if (trimmed) out[key as SiteTextKey] = trimmed;
    }
  }
  return out;
}
