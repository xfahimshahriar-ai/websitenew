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
  defaultBn: string;
  defaultEn: string;
  multiline?: boolean;
}

export type SiteTextKey =
  | 'navPosts'
  | 'navGallery'
  | 'navVideos'
  | 'navArticles'
  | 'navContact'
  | 'heroPrimaryCta'
  | 'heroSearchCta'
  | 'heroSocialsLabel'
  | 'postsTitle'
  | 'postsSubtitle'
  | 'postsEmpty'
  | 'galleryTitle'
  | 'gallerySubtitle'
  | 'videosTitle'
  | 'videosSubtitle'
  | 'videosPreviewNote'
  | 'articlesTitle'
  | 'articlesSubtitle'
  | 'articlesReadMore'
  | 'articlesTakeaways'
  | 'articlesEmpty'
  | 'guidesTitle'
  | 'guidesSubtitle'
  | 'resourcesTitle'
  | 'resourcesSubtitle'
  | 'resourcesEmpty'
  | 'educationTitle'
  | 'educationSubtitle'
  | 'faqTitle'
  | 'faqSubtitle'
  | 'medicalDisclaimer'
  | 'contactTitle'
  | 'contactSubtitle'
  | 'contactResponseValue'
  | 'contactSubmit'
  | 'contactSuccessTitle'
  | 'contactSuccessDesc'
  | 'searchPlaceholder'
  | 'searchPrompt'
  | 'searchNoResults'
  | 'showMore'
  | 'showLess'
  | 'footerRights';

export type SiteTextOverrides = Partial<Record<SiteTextKey, string>>;

export interface SiteTextsDoc {
  bn: SiteTextOverrides;
  en: SiteTextOverrides;
}

export const SITE_TEXT_GROUPS: { id: SiteTextGroup; labelBn: string; labelEn: string }[] = [
  { id: 'nav', labelBn: 'নেভিগেশন মেনু', labelEn: 'Navigation Menu' },
  { id: 'hero', labelBn: 'হিরো ও বাটন', labelEn: 'Hero & Buttons' },
  { id: 'sections', labelBn: 'সেকশন শিরোনাম ও বিবরণ', labelEn: 'Section Headings & Subtitles' },
  { id: 'disclaimer', labelBn: 'মেডিকেল ডিসক্লেইমার', labelEn: 'Medical Disclaimer' },
  { id: 'contact', labelBn: 'যোগাযোগ সেকশন', labelEn: 'Contact Section' },
  { id: 'search', labelBn: 'সার্চ বক্স', labelEn: 'Search Modal' },
  { id: 'footer', labelBn: 'ফুটার ও অন্যান্য', labelEn: 'Footer & Misc' },
];

export const SITE_TEXT_FIELDS: SiteTextFieldMeta[] = [
  // Navigation
  { key: 'navPosts', group: 'nav', labelBn: 'মেনু: পোস্ট', labelEn: 'Menu: Posts', defaultBn: 'পোস্ট', defaultEn: 'Posts' },
  { key: 'navGallery', group: 'nav', labelBn: 'মেনু: গ্যালারি', labelEn: 'Menu: Gallery', defaultBn: 'গ্যালারি', defaultEn: 'Gallery' },
  { key: 'navVideos', group: 'nav', labelBn: 'মেনু: ভিডিও', labelEn: 'Menu: Videos', defaultBn: 'ভিডিও', defaultEn: 'Videos' },
  { key: 'navArticles', group: 'nav', labelBn: 'মেনু: আর্টিকেল', labelEn: 'Menu: Articles', defaultBn: 'আর্টিকেল', defaultEn: 'Articles' },
  { key: 'navContact', group: 'nav', labelBn: 'মেনু: যোগাযোগ', labelEn: 'Menu: Contact', defaultBn: 'যোগাযোগ', defaultEn: 'Contact' },

  // Hero
  { key: 'heroPrimaryCta', group: 'hero', labelBn: 'প্রধান বাটন', labelEn: 'Primary Button', defaultBn: 'যোগাযোগ করুন', defaultEn: 'Get in Touch' },
  { key: 'heroSearchCta', group: 'hero', labelBn: 'সার্চ বাটন', labelEn: 'Search Button', defaultBn: 'খুঁজে দেখুন', defaultEn: 'Search Content' },
  { key: 'heroSocialsLabel', group: 'hero', labelBn: 'সোশ্যাল মিডিয়া শিরোনাম', labelEn: 'Socials Label', defaultBn: 'সোশ্যাল মিডিয়ায় যুক্ত হোন', defaultEn: 'Connect on Social Media' },

  // Sections
  { key: 'postsTitle', group: 'sections', labelBn: 'পোস্ট শিরোনাম', labelEn: 'Posts Title', defaultBn: 'সাম্প্রতিক পোস্ট', defaultEn: 'Latest Posts' },
  { key: 'postsSubtitle', group: 'sections', labelBn: 'পোস্ট বিবরণ', labelEn: 'Posts Subtitle', defaultBn: 'দৈনন্দিন ক্লিনিক্যাল অভিজ্ঞতা, দাঁতের যত্নের টিপস এবং ব্যক্তিগত নোট।', defaultEn: 'Daily clinical reflections, oral health tips, and personal notes.', multiline: true },
  { key: 'postsEmpty', group: 'sections', labelBn: 'পোস্ট না থাকলে বার্তা', labelEn: 'Empty Posts Text', defaultBn: 'এই বিভাগে এখনো কোনো পোস্ট নেই।', defaultEn: 'No posts found in this category yet.' },

  { key: 'galleryTitle', group: 'sections', labelBn: 'গ্যালারি শিরোনাম', labelEn: 'Gallery Title', defaultBn: 'ফটো গ্যালারি', defaultEn: 'Photo Gallery' },
  { key: 'gallerySubtitle', group: 'sections', labelBn: 'গ্যালারি বিবরণ', labelEn: 'Gallery Subtitle', defaultBn: 'যেকোনো ছবিতে ক্লিক করে ফুল-স্ক্রিন প্রিভিউ ও সোয়াইপ করে দেখুন।', defaultEn: 'Tap any photo for full-screen preview and swipe to browse.', multiline: true },

  { key: 'videosTitle', group: 'sections', labelBn: 'ভিডিও শিরোনাম', labelEn: 'Videos Title', defaultBn: 'ভিডিও ও টিউটোরিয়াল', defaultEn: 'Videos & Reels' },
  { key: 'videosSubtitle', group: 'sections', labelBn: 'ভিডিও বিবরণ', labelEn: 'Videos Subtitle', defaultBn: 'মুখ ও দাঁতের স্বাস্থ্য সচেতনতা, ডেন্টাল স্টুডেন্ট জীবন এবং পড়াশোনার কার্যকর কৌশল।', defaultEn: 'Oral health explainers, dental student life, and practical study guides.', multiline: true },
  { key: 'videosPreviewNote', group: 'sections', labelBn: 'YouTube লিংক না থাকলে নোট', labelEn: 'Video Preview Note', defaultBn: 'এডমিন প্যানেল থেকে YouTube লিংক যোগ করলে সরাসরি ভিডিও প্লেয়ার চালু হবে।', defaultEn: 'Add a YouTube link inside the Admin Panel to stream the embedded video directly.', multiline: true },

  { key: 'articlesTitle', group: 'sections', labelBn: 'আর্টিকেল শিরোনাম', labelEn: 'Articles Title', defaultBn: 'নির্বাচিত আর্টিকেল', defaultEn: 'Articles & Guides' },
  { key: 'articlesSubtitle', group: 'sections', labelBn: 'আর্টিকেল বিবরণ', labelEn: 'Articles Subtitle', defaultBn: 'ডেন্টিস্ট্রি, মুখ ও দাঁতের স্বাস্থ্য ও শিক্ষার্থী জীবন নিয়ে বিস্তারিত লেখা।', defaultEn: 'Long-form writing on dentistry, oral health care, and student life.', multiline: true },
  { key: 'articlesReadMore', group: 'sections', labelBn: 'আর্টিকেল পড়ুন বাটন', labelEn: 'Read Article Button', defaultBn: 'সম্পূর্ণ পড়ুন', defaultEn: 'Read Article' },
  { key: 'articlesTakeaways', group: 'sections', labelBn: 'সারসংক্ষেপ শিরোনাম', labelEn: 'Key Takeaways Label', defaultBn: 'মূল সারসংক্ষেপ', defaultEn: 'Key Takeaways' },
  { key: 'articlesEmpty', group: 'sections', labelBn: 'আর্টিকেল না থাকলে বার্তা', labelEn: 'Empty Articles Text', defaultBn: 'আপনার অনুসন্ধানের সাথে মিলে এমন কোনো আর্টিকেল পাওয়া যায়নি।', defaultEn: 'No articles match your search.' },

  { key: 'guidesTitle', group: 'sections', labelBn: 'জরুরি যত্ন গাইড শিরোনাম', labelEn: 'Oral Care Guide Title', defaultBn: 'দাঁতের জরুরি যত্ন ও লক্ষণ গাইড', defaultEn: 'Oral Care & Emergency Guide' },
  { key: 'guidesSubtitle', group: 'sections', labelBn: 'জরুরি যত্ন গাইড বিবরণ', labelEn: 'Oral Care Guide Subtitle', defaultBn: 'হঠাৎ দাঁত ব্যথা, রক্ত পড়া বা শিরশির হলে প্রাথমিকভাবে কী করবেন এবং কখন দ্রুত ডেন্টিস্ট দেখাবেন।', defaultEn: 'Practical first steps for sudden toothache, bleeding gums, sensitivity, or dental trauma—and when to seek urgent care.', multiline: true },

  { key: 'resourcesTitle', group: 'sections', labelBn: 'স্টাডি রিসোর্স শিরোনাম', labelEn: 'Study Resources Title', defaultBn: 'স্টাডি নোটস ও রিসোর্স লাইব্রেরি', defaultEn: 'Study Notes & Resource Library' },
  { key: 'resourcesSubtitle', group: 'sections', labelBn: 'স্টাডি রিসোর্স বিবরণ', labelEn: 'Study Resources Subtitle', defaultBn: 'ডেন্টাল শিক্ষার্থীদের জন্য বিষয়ভিত্তিক নোটস, ডায়াগ্রাম ও নির্ভরযোগ্য রেফারেন্স লিংক।', defaultEn: 'Organized study guides, revision notes, and curated reference links for dental students.', multiline: true },
  { key: 'resourcesEmpty', group: 'sections', labelBn: 'রিসোর্স না থাকলে বার্তা', labelEn: 'Empty Resources Text', defaultBn: 'এই বিষয়ে এখনো কোনো নোট বা রিসোর্স যুক্ত হয়নি।', defaultEn: 'No resources added for this subject yet.' },

  { key: 'educationTitle', group: 'sections', labelBn: 'শিক্ষা ও অর্জন শিরোনাম', labelEn: 'Education Title', defaultBn: 'শিক্ষা ও অর্জন', defaultEn: 'Education & Milestones' },
  { key: 'educationSubtitle', group: 'sections', labelBn: 'শিক্ষা ও অর্জন বিবরণ', labelEn: 'Education Subtitle', defaultBn: 'চট্টগ্রাম মেডিকেল কলেজ ডেন্টাল ইউনিটে পড়াশোনা, ক্লিনিক্যাল অভিজ্ঞতা ও সচেতনতামূলক কাজ।', defaultEn: 'Academic journey, clinical training, and oral health initiatives at CMC Dental Unit.', multiline: true },

  { key: 'faqTitle', group: 'sections', labelBn: 'সাধারণ জিজ্ঞাসা শিরোনাম', labelEn: 'FAQ Title', defaultBn: 'সাধারণ জিজ্ঞাসা', defaultEn: 'Frequently Asked Questions' },
  { key: 'faqSubtitle', group: 'sections', labelBn: 'সাধারণ জিজ্ঞাসা বিবরণ', labelEn: 'FAQ Subtitle', defaultBn: 'দাঁতের যত্ন, সেনসিটিভিটি ও যোগাযোগ সংক্রান্ত সাধারণ প্রশ্নের সংক্ষিপ্ত উত্তর।', defaultEn: 'Quick, evidence-based answers about daily oral care, sensitivity, and connecting with me.', multiline: true },

  // Medical Disclaimer
  {
    key: 'medicalDisclaimer',
    group: 'disclaimer',
    labelBn: 'স্বাস্থ্য সচেতনতা নোট (ডিসক্লেইমার)',
    labelEn: 'Health Awareness Disclaimer',
    defaultBn:
      'এই ওয়েবসাইটের সকল ডেন্টাল তথ্য কেবল শিক্ষা ও সচেতনতার উদ্দেশ্যে প্রকাশিত। দীর্ঘস্থায়ী ব্যথা, ফোলা বা জরুরি সমস্যায় অবশ্যই একজন রেজিস্টার্ড ডেন্টাল সার্জনের সরাসরি পরামর্শ নিন।',
    defaultEn:
      'All dental content on this site is for education and oral health awareness only. For persistent pain, swelling, or urgent symptoms, please consult a registered dental surgeon directly.',
    multiline: true,
  },

  // Contact
  { key: 'contactTitle', group: 'contact', labelBn: 'যোগাযোগ শিরোনাম', labelEn: 'Contact Title', defaultBn: 'যোগাযোগ করুন', defaultEn: 'Contact Me' },
  { key: 'contactSubtitle', group: 'contact', labelBn: 'যোগাযোগ বিবরণ', labelEn: 'Contact Subtitle', defaultBn: 'দাঁতের স্বাস্থ্য বিষয়ক প্রশ্ন, পড়াশোনা বা যেকোনো আলোচনার জন্য নিচে বার্তা পাঠান।', defaultEn: 'Questions about oral health, dental studies, or collaborations? Send me a message below.', multiline: true },
  { key: 'contactResponseValue', group: 'contact', labelBn: 'উত্তরের সময়', labelEn: 'Response Time', defaultBn: 'সাধারণত ২৪ ঘণ্টার মধ্যে', defaultEn: 'Usually within 24 hours' },
  { key: 'contactSubmit', group: 'contact', labelBn: 'পাঠানোর বাটন', labelEn: 'Submit Button', defaultBn: 'বার্তা পাঠান', defaultEn: 'Send Message' },
  { key: 'contactSuccessTitle', group: 'contact', labelBn: 'সফল বার্তা শিরোনাম', labelEn: 'Success Title', defaultBn: 'আপনার বার্তা সফলভাবে পাঠানো হয়েছে!', defaultEn: 'Your message has been sent!' },
  { key: 'contactSuccessDesc', group: 'contact', labelBn: 'সফল বার্তা বিবরণ', labelEn: 'Success Description', defaultBn: 'যোগাযোগ করার জন্য ধন্যবাদ। খুব শীঘ্রই আমি আপনার সাথে যোগাযোগ করব।', defaultEn: 'Thank you for reaching out. I will respond as soon as possible.', multiline: true },

  // Search
  { key: 'searchPlaceholder', group: 'search', labelBn: 'সার্চ ইনপুট প্লেসহোল্ডার', labelEn: 'Search Placeholder', defaultBn: 'পোস্ট, গ্যালারি, ভিডিও, আর্টিকেল, শিক্ষা বা FAQ খুঁজুন...', defaultEn: 'Search posts, gallery, videos, articles, education, or FAQ...' },
  { key: 'searchPrompt', group: 'search', labelBn: 'সার্চ নির্দেশনা', labelEn: 'Search Prompt', defaultBn: 'বাংলা বা ইংরেজিতে যেকোনো শব্দ লিখে ওয়েবসাইটের সকল তথ্য খুঁজুন।', defaultEn: 'Search everything on the site in Bangla or English.', multiline: true },
  { key: 'searchNoResults', group: 'search', labelBn: 'ফলাফল না পাওয়া গেলে', labelEn: 'No Search Results', defaultBn: 'এই শব্দের সাথে মিলে এমন কিছু পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।', defaultEn: 'No matching content found. Try a different keyword.' },

  // Footer & Misc
  { key: 'showMore', group: 'footer', labelBn: 'আরও দেখুন বাটন', labelEn: 'Show More Button', defaultBn: 'আরও দেখুন', defaultEn: 'Show More' },
  { key: 'showLess', group: 'footer', labelBn: 'কম দেখুন বাটন', labelEn: 'Show Less Button', defaultBn: 'কম দেখুন', defaultEn: 'Show Less' },
  { key: 'footerRights', group: 'footer', labelBn: 'ফুটার কপিরাইট লেখা', labelEn: 'Footer Rights Text', defaultBn: 'সর্বস্বত্ব সংরক্ষিত।', defaultEn: 'All rights reserved.' },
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
  const field = SITE_TEXT_FIELDS.find((f) => f.key === key);
  const custom = overrides?.[lang]?.[key]?.trim();
  if (custom) return custom;
  if (!field) return '';
  return lang === 'en' ? field.defaultEn : field.defaultBn;
}

export function sanitizeSiteTextMap(raw: unknown): SiteTextOverrides {
  const out: SiteTextOverrides = {};
  if (!raw || typeof raw !== 'object') return out;
  const validKeys = new Set<string>(SITE_TEXT_FIELDS.map((f) => f.key));
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (validKeys.has(key) && typeof val === 'string') {
      const trimmed = val.trim().slice(0, 600);
      if (trimmed) out[key as SiteTextKey] = trimmed;
    }
  }
  return out;
}
