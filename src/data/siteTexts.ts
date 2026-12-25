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
  {
    key: 'siteTitle',
    group: 'nav',
    labelBn: 'ব্রাউজার ট্যাব টাইটেল (উপরের বারে দেখাবে)',
    labelEn: 'Browser Tab Title',
    defaultBn: 'Fahim Shahriar | Dental Student | Chattogram Medical College',
    defaultEn: 'Fahim Shahriar | Dental Student | Chattogram Medical College',
  },
  { key: 'navPosts', group: 'nav', labelBn: 'মেনু: পোস্ট', labelEn: 'Menu: Posts', defaultBn: 'পোস্ট', defaultEn: 'Posts' },
  { key: 'navGallery', group: 'nav', labelBn: 'মেনু: গ্যালারি', labelEn: 'Menu: Gallery', defaultBn: 'গ্যালারি', defaultEn: 'Gallery' },
  { key: 'navVideos', group: 'nav', labelBn: 'মেনু: ভিডিও', labelEn: 'Menu: Videos', defaultBn: 'ভিডিও', defaultEn: 'Videos' },
  { key: 'navArticles', group: 'nav', labelBn: 'মেনু: আর্টিকেল', labelEn: 'Menu: Articles', defaultBn: 'আর্টিকেল', defaultEn: 'Articles' },
  { key: 'navGuides', group: 'nav', labelBn: 'মেনু: যত্ন গাইড', labelEn: 'Menu: Guides', defaultBn: 'গাইড', defaultEn: 'Guides' },
  { key: 'navResources', group: 'nav', labelBn: 'মেনু: রিসোর্স', labelEn: 'Menu: Resources', defaultBn: 'রিসোর্স', defaultEn: 'Resources' },
  { key: 'navEducation', group: 'nav', labelBn: 'মেনু: শিক্ষা ও অর্জন', labelEn: 'Menu: Education', defaultBn: 'শিক্ষা', defaultEn: 'Education' },
  { key: 'navFaq', group: 'nav', labelBn: 'মেনু: সাধারণ জিজ্ঞাসা', labelEn: 'Menu: FAQ', defaultBn: 'জিজ্ঞাসা', defaultEn: 'FAQ' },
  { key: 'navContact', group: 'nav', labelBn: 'মেনু: যোগাযোগ', labelEn: 'Menu: Contact', defaultBn: 'যোগাযোগ', defaultEn: 'Contact' },
  { key: 'navSearch', group: 'nav', labelBn: 'সার্চ লেবেল', labelEn: 'Search Label', defaultBn: 'সার্চ', defaultEn: 'Search' },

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
  { key: 'galleryShareLabel', group: 'sections', labelBn: 'ছবি শেয়ার লেবেল', labelEn: 'Share Photo Label', defaultBn: 'ছবি শেয়ার করুন', defaultEn: 'Share photo' },

  { key: 'videosTitle', group: 'sections', labelBn: 'ভিডিও শিরোনাম', labelEn: 'Videos Title', defaultBn: 'ভিডিও ও টিউটোরিয়াল', defaultEn: 'Videos & Reels' },
  { key: 'videosSubtitle', group: 'sections', labelBn: 'ভিডিও বিবরণ', labelEn: 'Videos Subtitle', defaultBn: 'মুখ ও দাঁতের স্বাস্থ্য সচেতনতা, ডেন্টাল স্টুডেন্ট জীবন এবং পড়াশোনার কার্যকর কৌশল।', defaultEn: 'Oral health explainers, dental student life, and practical study guides.', multiline: true },
  { key: 'videosDescriptionLabel', group: 'sections', labelBn: 'ভিডিও বিবরণ লেবেল', labelEn: 'Video Description Label', defaultBn: 'বিবরণ', defaultEn: 'Description' },
  { key: 'videosPreviewNote', group: 'sections', labelBn: 'YouTube লিংক না থাকলে নোট', labelEn: 'Video Preview Note', defaultBn: 'এডমিন প্যানেল থেকে YouTube লিংক যোগ করলে সরাসরি ভিডিও প্লেয়ার চালু হবে।', defaultEn: 'Add a YouTube link inside the Admin Panel to stream the embedded video directly.', multiline: true },
  { key: 'videosShareLabel', group: 'sections', labelBn: 'ভিডিও শেয়ার লেবেল', labelEn: 'Share Video Label', defaultBn: 'ভিডিও শেয়ার করুন', defaultEn: 'Share video' },

  { key: 'articlesTitle', group: 'sections', labelBn: 'আর্টিকেল শিরোনাম', labelEn: 'Articles Title', defaultBn: 'নির্বাচিত আর্টিকেল', defaultEn: 'Articles & Guides' },
  { key: 'articlesSubtitle', group: 'sections', labelBn: 'আর্টিকেল বিবরণ', labelEn: 'Articles Subtitle', defaultBn: 'ডেন্টিস্ট্রি, মুখ ও দাঁতের স্বাস্থ্য ও শিক্ষার্থী জীবন নিয়ে বিস্তারিত লেখা।', defaultEn: 'Long-form writing on dentistry, oral health care, and student life.', multiline: true },
  { key: 'articlesSearchPlaceholder', group: 'sections', labelBn: 'আর্টিকেল সার্চ প্লেসহোল্ডার', labelEn: 'Article Search Placeholder', defaultBn: 'আর্টিকেল খুঁজুন...', defaultEn: 'Filter articles...' },
  { key: 'articlesReadMore', group: 'sections', labelBn: 'আর্টিকেল পড়ুন বাটন', labelEn: 'Read Article Button', defaultBn: 'সম্পূর্ণ পড়ুন', defaultEn: 'Read Article' },
  { key: 'articlesMinRead', group: 'sections', labelBn: 'পড়ার সময় লেবেল', labelEn: 'Reading Time Label', defaultBn: 'মিনিট পড়া', defaultEn: 'min read' },
  { key: 'articlesTakeaways', group: 'sections', labelBn: 'সারসংক্ষেপ শিরোনাম', labelEn: 'Key Takeaways Label', defaultBn: 'মূল সারসংক্ষেপ', defaultEn: 'Key Takeaways' },
  { key: 'articlesNextLabel', group: 'sections', labelBn: 'পরের আর্টিকেল বাটন', labelEn: 'Next Article Label', defaultBn: 'পরের আর্টিকেল', defaultEn: 'Next Article' },
  { key: 'articlesPrevLabel', group: 'sections', labelBn: 'আগের আর্টিকেল বাটন', labelEn: 'Previous Article Label', defaultBn: 'আগের আর্টিকেল', defaultEn: 'Previous Article' },
  { key: 'articlesEmpty', group: 'sections', labelBn: 'আর্টিকেল না থাকলে বার্তা', labelEn: 'Empty Articles Text', defaultBn: 'আপনার অনুসন্ধানের সাথে মিলে এমন কোনো আর্টিকেল পাওয়া যায়নি।', defaultEn: 'No articles match your search.' },
  { key: 'articlesSavedFilter', group: 'sections', labelBn: 'সংরক্ষিত আর্টিকেল ট্যাব', labelEn: 'Saved Articles Tab', defaultBn: 'সংরক্ষিত', defaultEn: 'Saved' },
  { key: 'articlesSaveBtn', group: 'sections', labelBn: 'আর্টিকেল সেভ বাটন', labelEn: 'Save Bookmark Button', defaultBn: 'সেভ করুন', defaultEn: 'Save' },
  { key: 'articlesSavedBtn', group: 'sections', labelBn: 'সেভ করা অবস্থা', labelEn: 'Saved Bookmark State', defaultBn: 'সেভ করা', defaultEn: 'Saved' },
  { key: 'articlesShareBtn', group: 'sections', labelBn: 'শেয়ার বাটন', labelEn: 'Share Button', defaultBn: 'শেয়ার', defaultEn: 'Share' },
  { key: 'articlesCopyLinkBtn', group: 'sections', labelBn: 'লিংক কপি বাটন', labelEn: 'Copy Link Button', defaultBn: 'লিংক কপি', defaultEn: 'Copy Link' },

  { key: 'guidesTitle', group: 'sections', labelBn: 'জরুরি যত্ন গাইড শিরোনাম', labelEn: 'Oral Care Guide Title', defaultBn: 'দাঁতের জরুরি যত্ন ও লক্ষণ গাইড', defaultEn: 'Oral Care & Emergency Guide' },
  { key: 'guidesSubtitle', group: 'sections', labelBn: 'জরুরি যত্ন গাইড বিবরণ', labelEn: 'Oral Care Guide Subtitle', defaultBn: 'হঠাৎ দাঁত ব্যথা, রক্ত পড়া বা শিরশির হলে প্রাথমিকভাবে কী করবেন এবং কখন দ্রুত ডেন্টিস্ট দেখাবেন।', defaultEn: 'Practical first steps for sudden toothache, bleeding gums, sensitivity, or dental trauma—and when to seek urgent care.', multiline: true },
  { key: 'guidesHomeCareLabel', group: 'sections', labelBn: 'তাৎক্ষণিক করণীয় শিরোনাম', labelEn: 'Home Steps Heading', defaultBn: 'তাৎক্ষণিক করণীয়', defaultEn: 'Immediate home steps' },
  { key: 'guidesSeeDentistLabel', group: 'sections', labelBn: 'কখন ডেন্টিস্ট দেখাবেন শিরোনাম', labelEn: 'See Dentist Heading', defaultBn: 'কখন ডেন্টিস্ট দেখাবেন', defaultEn: 'When to see a dentist' },

  { key: 'resourcesTitle', group: 'sections', labelBn: 'স্টাডি রিসোর্স শিরোনাম', labelEn: 'Study Resources Title', defaultBn: 'স্টাডি নোটস ও রিসোর্স লাইব্রেরি', defaultEn: 'Study Notes & Resource Library' },
  { key: 'resourcesSubtitle', group: 'sections', labelBn: 'স্টাডি রিসোর্স বিবরণ', labelEn: 'Study Resources Subtitle', defaultBn: 'ডেন্টাল শিক্ষার্থীদের জন্য বিষয়ভিত্তিক নোটস, ডায়াগ্রাম ও নির্ভরযোগ্য রেফারেন্স লিংক।', defaultEn: 'Organized study guides, revision notes, and curated reference links for dental students.', multiline: true },
  { key: 'resourcesEmpty', group: 'sections', labelBn: 'রিসোর্স না থাকলে বার্তা', labelEn: 'Empty Resources Text', defaultBn: 'এই বিষয়ে এখনো কোনো নোট বা রিসোর্স যুক্ত হয়নি।', defaultEn: 'No resources added for this subject yet.' },
  { key: 'resourcesOpenBtn', group: 'sections', labelBn: 'রিসোর্স খুলুন বাটন', labelEn: 'Open Resource Button', defaultBn: 'রিসোর্স খুলুন', defaultEn: 'Open Resource' },
  { key: 'resourcesSubItemsLabel', group: 'sections', labelBn: 'সাব-রিসোর্স লেবেল', labelEn: 'Sub-items Label', defaultBn: 'টি সাব-রিসোর্স', defaultEn: 'sub-items' },
  { key: 'resourcesSaveLabel', group: 'sections', labelBn: 'রিসোর্স সেভ বাটন', labelEn: 'Save Resource Label', defaultBn: 'সংরক্ষণ', defaultEn: 'Save' },
  { key: 'resourcesSavedLabel', group: 'sections', labelBn: 'রিসোর্স সংরক্ষিত অবস্থা', labelEn: 'Saved Resource Label', defaultBn: 'সংরক্ষিত', defaultEn: 'Saved' },
  { key: 'resourcesShareLabel', group: 'sections', labelBn: 'রিসোর্স শেয়ার বাটন', labelEn: 'Share Resource Label', defaultBn: 'শেয়ার', defaultEn: 'Share' },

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
  { key: 'contactEmailHeading', group: 'contact', labelBn: 'ইমেইল তথ্য লেবেল', labelEn: 'Email Info Label', defaultBn: 'ইমেইল', defaultEn: 'Email' },
  { key: 'contactLocationHeading', group: 'contact', labelBn: 'অবস্থান তথ্য লেবেল', labelEn: 'Location Info Label', defaultBn: 'অবস্থান', defaultEn: 'Location' },
  { key: 'contactResponseHeading', group: 'contact', labelBn: 'উত্তরের সময় লেবেল', labelEn: 'Response Time Label', defaultBn: 'উত্তরের সময়', defaultEn: 'Response Time' },
  { key: 'contactResponseValue', group: 'contact', labelBn: 'উত্তরের সময় মান', labelEn: 'Response Time Value', defaultBn: '৩ ঘণ্টার মধ্যে', defaultEn: 'Within 3 hours' },
  { key: 'contactNameLabel', group: 'contact', labelBn: 'ফর্ম: নাম লেবেল', labelEn: 'Form: Name Label', defaultBn: 'আপনার নাম', defaultEn: 'Your Name' },
  { key: 'contactNamePlaceholder', group: 'contact', labelBn: 'ফর্ম: নাম প্লেসহোল্ডার', labelEn: 'Form: Name Placeholder', defaultBn: 'যেমন: তানভীর হাসান', defaultEn: 'e.g., Tanvir Hasan' },
  { key: 'contactEmailLabel', group: 'contact', labelBn: 'ফর্ম: ইমেইল লেবেল', labelEn: 'Form: Email Label', defaultBn: 'ইমেইল ঠিকানা', defaultEn: 'Email Address' },
  { key: 'contactSubjectLabel', group: 'contact', labelBn: 'ফর্ম: বিষয় লেবেল', labelEn: 'Form: Subject Label', defaultBn: 'বিষয়', defaultEn: 'Subject' },
  { key: 'contactSubjectPlaceholder', group: 'contact', labelBn: 'ফর্ম: বিষয় প্লেসহোল্ডার', labelEn: 'Form: Subject Placeholder', defaultBn: 'যেমন: দাঁতের যত্ন বিষয়ক প্রশ্ন', defaultEn: 'e.g., Dental care question' },
  { key: 'contactMessageLabel', group: 'contact', labelBn: 'ফর্ম: বার্তা লেবেল', labelEn: 'Form: Message Label', defaultBn: 'আপনার বার্তা', defaultEn: 'Message' },
  { key: 'contactMessagePlaceholder', group: 'contact', labelBn: 'ফর্ম: বার্তা প্লেসহোল্ডার', labelEn: 'Form: Message Placeholder', defaultBn: 'আপনার প্রশ্ন বা বার্তা বিস্তারিত লিখুন...', defaultEn: 'Write your message here...', multiline: true },
  { key: 'contactSubmit', group: 'contact', labelBn: 'পাঠানোর বাটন', labelEn: 'Submit Button', defaultBn: 'বার্তা পাঠান', defaultEn: 'Send Message' },
  { key: 'contactSending', group: 'contact', labelBn: 'পাঠানোর সময় লেখা', labelEn: 'Sending Text', defaultBn: 'পাঠানো হচ্ছে...', defaultEn: 'Sending...' },
  { key: 'contactSuccessTitle', group: 'contact', labelBn: 'সফল বার্তা শিরোনাম', labelEn: 'Success Title', defaultBn: 'আপনার বার্তা সফলভাবে পাঠানো হয়েছে!', defaultEn: 'Your message has been sent!' },
  { key: 'contactSuccessDesc', group: 'contact', labelBn: 'সফল বার্তা বিবরণ', labelEn: 'Success Description', defaultBn: 'যোগাযোগ করার জন্য ধন্যবাদ। খুব শীঘ্রই আমি আপনার সাথে যোগাযোগ করব।', defaultEn: 'Thank you for reaching out. I will respond as soon as possible.', multiline: true },
  { key: 'contactErrorDesc', group: 'contact', labelBn: 'ফর্ম পাঠাতে সমস্যা হলে বার্তা', labelEn: 'Form Error Fallback', defaultBn: 'এই মুহূর্তে ফর্ম থেকে বার্তা পাঠানো যায়নি। নিচের WhatsApp, Telegram বা Email দিয়ে সরাসরি যোগাযোগ করুন।', defaultEn: 'Could not submit the form right now. Please message directly on WhatsApp, Telegram, or Email below.', multiline: true },

  // Search
  { key: 'searchTitle', group: 'search', labelBn: 'সার্চ বক্স শিরোনাম', labelEn: 'Search Box Title', defaultBn: 'সার্চ', defaultEn: 'Search' },
  { key: 'searchPlaceholder', group: 'search', labelBn: 'সার্চ ইনপুট প্লেসহোল্ডার', labelEn: 'Search Placeholder', defaultBn: 'পোস্ট, গ্যালারি, ভিডিও, আর্টিকেল, শিক্ষা বা FAQ খুঁজুন...', defaultEn: 'Search posts, gallery, videos, articles, education, or FAQ...' },
  { key: 'searchSearching', group: 'search', labelBn: 'খোঁজার সময় লেখা', labelEn: 'Searching Text', defaultBn: 'খোঁজা হচ্ছে...', defaultEn: 'Searching...' },
  { key: 'searchPrompt', group: 'search', labelBn: 'সার্চ নির্দেশনা', labelEn: 'Search Prompt', defaultBn: 'বাংলা বা ইংরেজিতে যেকোনো শব্দ লিখে ওয়েবসাইটের সকল তথ্য খুঁজুন।', defaultEn: 'Search everything on the site in Bangla or English.', multiline: true },
  { key: 'searchNoResults', group: 'search', labelBn: 'ফলাফল না পাওয়া গেলে', labelEn: 'No Search Results', defaultBn: 'এই শব্দের সাথে মিলে এমন কিছু পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।', defaultEn: 'No matching content found. Try a different keyword.' },
  { key: 'searchAllLabel', group: 'search', labelBn: 'সব ফিল্টার লেবেল', labelEn: 'All Filter Label', defaultBn: 'সব', defaultEn: 'All' },
  { key: 'searchSuggestionsLabel', group: 'search', labelBn: 'জনপ্রিয় বিষয় শিরোনাম', labelEn: 'Popular Topics Label', defaultBn: 'জনপ্রিয় বিষয়', defaultEn: 'Popular Topics' },
  { key: 'searchSuggestionsList', group: 'search', labelBn: 'জনপ্রিয় সার্চ শব্দ (কমা দিয়ে লিখুন)', labelEn: 'Search Suggestions (comma-separated)', defaultBn: 'ডেন্টাল, চট্টগ্রাম, শিরশির, ফ্লস, স্কেলিং', defaultEn: 'Dental, CMC, Sensitivity, Floss, Study' },

  // Footer & Misc
  { key: 'showMore', group: 'footer', labelBn: 'আরও দেখুন বাটন', labelEn: 'Show More Button', defaultBn: 'আরও দেখুন', defaultEn: 'Show More' },
  { key: 'showLess', group: 'footer', labelBn: 'কম দেখুন বাটন', labelEn: 'Show Less Button', defaultBn: 'কম দেখুন', defaultEn: 'Show Less' },
  { key: 'scrollToTop', group: 'footer', labelBn: 'উপরে যান বাটন লেবেল', labelEn: 'Back to Top Label', defaultBn: 'উপরে যান', defaultEn: 'Back to top' },
  { key: 'footerRights', group: 'footer', labelBn: 'ফুটার কপিরাইট লেখা', labelEn: 'Footer Rights Text', defaultBn: 'সর্বস্বত্ব সংরক্ষিত।', defaultEn: 'All rights reserved.' },
  { key: 'toastCopied', group: 'footer', labelBn: 'লিংক কপি নোটিফিকেশন', labelEn: 'Link Copied Toast', defaultBn: 'লিংক ক্লিপবোর্ডে কপি হয়েছে।', defaultEn: 'Link copied to clipboard.' },
  { key: 'toastMessageSent', group: 'footer', labelBn: 'বার্তা পাঠানো নোটিফিকেশন', labelEn: 'Message Sent Toast', defaultBn: 'বার্তা সফলভাবে পাঠানো হয়েছে।', defaultEn: 'Message sent successfully.' },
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

export function buildFullSiteTextsDoc(current?: SiteTextsDoc): SiteTextsDoc {
  const bn: SiteTextOverrides = { ...(current?.bn ?? {}) };
  const en: SiteTextOverrides = { ...(current?.en ?? {}) };
  for (const field of SITE_TEXT_FIELDS) {
    if (!bn[field.key]?.trim()) {
      bn[field.key] = field.defaultBn;
    }
    if (!en[field.key]?.trim()) {
      en[field.key] = field.defaultEn;
    }
  }
  return { bn, en };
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
