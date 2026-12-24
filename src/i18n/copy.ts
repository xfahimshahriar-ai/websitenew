import type {
  ArticleCategoryKey,
  ContactTopicKey,
  GalleryCategoryKey,
  GuideUrgency,
  Language,
  PostCategoryKey,
  ResourceSubjectKey,
  ResourceTypeKey,
  VideoCategoryKey,
} from '../types/portfolio';
import { resolveSiteText, type SiteTextsDoc } from '../data/siteTexts';

export const CATEGORY_LABELS: {
  post: Record<PostCategoryKey, { bn: string; en: string }>;
  gallery: Record<GalleryCategoryKey, { bn: string; en: string }>;
  video: Record<VideoCategoryKey, { bn: string; en: string }>;
  article: Record<ArticleCategoryKey, { bn: string; en: string }>;
  milestone: Record<'education' | 'clinical' | 'achievement' | 'community', { bn: string; en: string }>;
  guideUrgency: Record<GuideUrgency, { bn: string; en: string }>;
  resourceSubject: Record<ResourceSubjectKey, { bn: string; en: string }>;
  resourceType: Record<ResourceTypeKey, { bn: string; en: string }>;
  contactTopic: Record<ContactTopicKey, { bn: string; en: string }>;
} = {
  post: {
    all: { bn: 'সব', en: 'All' },
    dental: { bn: 'ডেন্টাল', en: 'Dental' },
    tech: { bn: 'প্রযুক্তি', en: 'Tech' },
    personal: { bn: 'ব্যক্তিগত', en: 'Personal' },
  },
  gallery: {
    all: { bn: 'সব', en: 'All' },
    campus: { bn: 'ক্যাম্পাস', en: 'Campus' },
    clinical: { bn: 'ক্লিনিক্যাল', en: 'Clinical' },
    city: { bn: 'শহর', en: 'City' },
    design: { bn: 'ডিজাইন', en: 'Design' },
  },
  video: {
    all: { bn: 'সব', en: 'All' },
    dental: { bn: 'ডেন্টাল', en: 'Dental' },
    tutorial: { bn: 'টিউটোরিয়াল', en: 'Tutorial' },
    vlog: { bn: 'ভ্লগ', en: 'Vlog' },
  },
  article: {
    all: { bn: 'সব', en: 'All' },
    dentistry: { bn: 'ডেন্টিস্ট্রি', en: 'Dentistry' },
    health: { bn: 'স্বাস্থ্য', en: 'Health' },
    thoughts: { bn: 'চিন্তাভাবনা', en: 'Thoughts' },
  },
  milestone: {
    education: { bn: 'শিক্ষা', en: 'Education' },
    clinical: { bn: 'ক্লিনিক্যাল', en: 'Clinical' },
    community: { bn: 'সচেতনতা', en: 'Community' },
    achievement: { bn: 'অর্জন', en: 'Milestone' },
  },
  guideUrgency: {
    routine: { bn: 'সাধারণ যত্ন', en: 'Routine Care' },
    soon: { bn: 'দ্রুত পরামর্শ নিন', en: 'Consult Soon' },
    urgent: { bn: 'জরুরি সতর্কতা', en: 'Urgent' },
  },
  resourceSubject: {
    all: { bn: 'সব বিষয়', en: 'All Subjects' },
    anatomy: { bn: 'অ্যানাটমি', en: 'Anatomy' },
    pathology: { bn: 'প্যাথলজি', en: 'Pathology' },
    pharmacology: { bn: 'ফার্মাকোলজি', en: 'Pharmacology' },
    clinical: { bn: 'ক্লিনিক্যাল', en: 'Clinical' },
    general: { bn: 'সাধারণ', en: 'General' },
  },
  resourceType: {
    pdf: { bn: 'PDF', en: 'PDF' },
    slides: { bn: 'স্লাইড', en: 'Slides' },
    notes: { bn: 'নোটস', en: 'Notes' },
    link: { bn: 'রেফারেন্স লিংক', en: 'Reference' },
  },
  contactTopic: {
    general: { bn: 'সাধারণ দাঁতের যত্ন', en: 'Dental Care Question' },
    student: { bn: 'ডেন্টাল স্টুডেন্ট গাইড', en: 'Student / Study Guide' },
    collaboration: { bn: 'কোলাবরেশন বা আলোচনা', en: 'Collaboration' },
    other: { bn: 'অন্যান্য', en: 'Other' },
  },
};

export function getUiCopy(lang: Language, siteTexts?: SiteTextsDoc) {
  const isEn = lang === 'en';
  const t = (key: Parameters<typeof resolveSiteText>[0]) => resolveSiteText(key, lang, siteTexts);
  return {
    nav: {
      posts: t('navPosts'),
      gallery: t('navGallery'),
      videos: t('navVideos'),
      articles: t('navArticles'),
      contact: t('navContact'),
      search: isEn ? 'Search' : 'সার্চ',
      admin: isEn ? 'Admin Panel' : 'এডমিন প্যানেল',
      openMenu: isEn ? 'Open menu' : 'মেনু খুলুন',
      closeMenu: isEn ? 'Close menu' : 'মেনু বন্ধ করুন',
      toDark: isEn ? 'Switch to dark mode' : 'ডার্ক মোড চালু করুন',
      toLight: isEn ? 'Switch to light mode' : 'লাইট মোড চালু করুন',
      langSwitch: isEn ? 'বাংলা' : 'EN',
      langAria: isEn ? 'Switch language to Bangla' : 'ভাষা ইংরেজিতে পরিবর্তন করুন',
    },
    hero: {
      primaryCta: t('heroPrimaryCta'),
      searchCta: t('heroSearchCta'),
      socialsLabel: t('heroSocialsLabel'),
      institutionLabel: isEn ? 'Institution' : 'প্রতিষ্ঠান',
      institutionValue: isEn ? 'CMC Dental Unit' : 'চমেক ডেন্টাল ইউনিট',
      locationLabel: isEn ? 'Location' : 'অবস্থান',
      locationValue: isEn ? 'Chattogram, BD' : 'চট্টগ্রাম, বাংলাদেশ',
    },
    posts: {
      title: t('postsTitle'),
      subtitle: t('postsSubtitle'),
      empty: t('postsEmpty'),
    },
    gallery: {
      title: t('galleryTitle'),
      subtitle: t('gallerySubtitle'),
      close: isEn ? 'Close lightbox' : 'লাইটবক্স বন্ধ করুন',
      prev: isEn ? 'Previous photo' : 'আগের ছবি',
      next: isEn ? 'Next photo' : 'পরের ছবি',
    },
    videos: {
      title: t('videosTitle'),
      subtitle: t('videosSubtitle'),
      close: isEn ? 'Close video player' : 'ভিডিও প্লেয়ার বন্ধ করুন',
      description: isEn ? 'Description' : 'বিবরণ',
      previewNote: t('videosPreviewNote'),
    },
    articles: {
      title: t('articlesTitle'),
      subtitle: t('articlesSubtitle'),
      searchPlaceholder: isEn ? 'Filter articles...' : 'আর্টিকেল খুঁজুন...',
      readMore: t('articlesReadMore'),
      minRead: isEn ? 'min read' : 'মিনিট পড়া',
      takeaways: t('articlesTakeaways'),
      nextArticle: isEn ? 'Next Article' : 'পরের আর্টিকেল',
      prevArticle: isEn ? 'Previous Article' : 'আগের আর্টিকেল',
      close: isEn ? 'Close article' : 'আর্টিকেল বন্ধ করুন',
      empty: t('articlesEmpty'),
      savedFilter: isEn ? 'Saved' : 'সংরক্ষিত',
      saveBookmark: isEn ? 'Save' : 'সেভ করুন',
      savedBookmark: isEn ? 'Saved' : 'সেভ করা',
      share: isEn ? 'Share' : 'শেয়ার',
      copyLink: isEn ? 'Copy Link' : 'লিংক কপি',
    },
    guides: {
      title: t('guidesTitle'),
      subtitle: t('guidesSubtitle'),
      homeCareLabel: isEn ? 'Immediate home steps' : 'তাৎক্ষণিক করণীয়',
      seeDentistLabel: isEn ? 'When to see a dentist' : 'কখন ডেন্টিস্ট দেখাবেন',
    },
    resources: {
      title: t('resourcesTitle'),
      subtitle: t('resourcesSubtitle'),
      empty: t('resourcesEmpty'),
      openResource: isEn ? 'Open Resource' : 'রিসোর্স খুলুন',
    },
    education: {
      title: t('educationTitle'),
      subtitle: t('educationSubtitle'),
    },
    faq: {
      title: t('faqTitle'),
      subtitle: t('faqSubtitle'),
    },
    medicalDisclaimer: t('medicalDisclaimer'),
    showMore: t('showMore'),
    showLess: t('showLess'),
    scrollToTop: isEn ? 'Back to top' : 'উপরে যান',
    contact: {
      title: t('contactTitle'),
      subtitle: t('contactSubtitle'),
      email: isEn ? 'Email' : 'ইমেইল',
      location: isEn ? 'Location' : 'অবস্থান',
      responseTime: isEn ? 'Response Time' : 'উত্তরের সময়',
      responseValue: t('contactResponseValue'),
      nameLabel: isEn ? 'Your Name' : 'আপনার নাম',
      namePlaceholder: isEn ? 'e.g., Tanvir Hasan' : 'যেমন: তানভীর হাসান',
      emailLabel: isEn ? 'Email Address' : 'ইমেইল ঠিকানা',
      topicLabel: isEn ? 'Topic' : 'আলোচনার ধরন',
      subjectLabel: isEn ? 'Subject' : 'বিষয়',
      subjectPlaceholder: isEn ? 'e.g., Dental care question' : 'যেমন: দাঁতের যত্ন বিষয়ক প্রশ্ন',
      messageLabel: isEn ? 'Message' : 'আপনার বার্তা',
      messagePlaceholder: isEn
        ? 'Write your message here...'
        : 'আপনার প্রশ্ন বা বার্তা বিস্তারিত লিখুন...',
      submit: t('contactSubmit'),
      sending: isEn ? 'Sending...' : 'পাঠানো হচ্ছে...',
      successTitle: t('contactSuccessTitle'),
      successDesc: t('contactSuccessDesc'),
      errorDesc: isEn
        ? 'Could not submit the form right now. Please message directly on WhatsApp, Telegram, or Email below.'
        : 'এই মুহূর্তে ফর্ম থেকে বার্তা পাঠানো যায়নি। নিচের WhatsApp, Telegram বা Email দিয়ে সরাসরি যোগাযোগ করুন।',
    },
    searchModal: {
      title: isEn ? 'Search' : 'সার্চ',
      placeholder: t('searchPlaceholder'),
      searching: isEn ? 'Searching...' : 'খোঁজা হচ্ছে...',
      prompt: t('searchPrompt'),
      noResults: t('searchNoResults'),
      allLabel: isEn ? 'All' : 'সব',
      clearQuery: isEn ? 'Clear search' : 'সার্চ মুছে ফেলুন',
      suggestionsLabel: isEn ? 'Popular Topics' : 'জনপ্রিয় বিষয়',
      suggestions: isEn
        ? ['Dental', 'CMC', 'Sensitivity', 'Floss', 'Study']
        : ['ডেন্টাল', 'চট্টগ্রাম', 'শিরশির', 'ফ্লস', 'স্কেলিং'],
      resultsCount: (count: string) =>
        isEn ? `${count} results found` : `${count}টি ফলাফল পাওয়া গেছে`,
      navigateHint: isEn ? 'Navigate' : 'নেভিগেট',
      selectHint: isEn ? 'Open' : 'খুলুন',
      typeLabels: {
        post: isEn ? 'Post' : 'পোস্ট',
        gallery: isEn ? 'Gallery' : 'গ্যালারি',
        video: isEn ? 'Video' : 'ভিডিও',
        article: isEn ? 'Article' : 'আর্টিকেল',
        guide: isEn ? 'Care Guide' : 'যত্ন গাইড',
        resource: isEn ? 'Study Note' : 'স্টাডি নোট',
        milestone: isEn ? 'Education' : 'শিক্ষা ও অর্জন',
        faq: isEn ? 'FAQ' : 'প্রশ্নোত্তর',
      },
    },
    footer: {
      rights: t('footerRights'),
      adminLink: isEn ? 'Admin Panel' : 'এডমিন প্যানেল',
    },
    toasts: {
      copied: isEn ? 'Link copied to clipboard.' : 'লিংক ক্লিপবোর্ডে কপি হয়েছে।',
      messageSent: isEn ? 'Message sent successfully.' : 'বার্তা সফলভাবে পাঠানো হয়েছে।',
      messagingNotSet: (platform: string) =>
        isEn
          ? `${platform} link can be added from the Admin Panel.`
          : `${platform} লিংকটি এডমিন প্যানেল থেকে যুক্ত করা যাবে।`,
    },
    messaging: {
      title: isEn ? 'Instant Messaging' : 'ইনস্ট্যান্ট মেসেজিং',
      shortLabel: isEn ? 'Message' : 'মেসেজ',
      subtitle: isEn
        ? 'Reach me directly on Messenger, WhatsApp, or Telegram.'
        : 'সরাসরি Messenger, WhatsApp বা Telegram-এ বার্তা পাঠান।',
    },
  };
}
