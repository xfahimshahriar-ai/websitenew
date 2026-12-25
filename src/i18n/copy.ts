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
    software: { bn: 'সফটওয়্যার', en: 'Software' },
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
  const suggestionsRaw = t('searchSuggestionsList');
  const parsedSuggestions = suggestionsRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    siteTitle: t('siteTitle'),
    nav: {
      posts: t('navPosts'),
      gallery: t('navGallery'),
      videos: t('navVideos'),
      articles: t('navArticles'),
      guides: t('navGuides'),
      resources: t('navResources'),
      education: t('navEducation'),
      faq: t('navFaq'),
      contact: t('navContact'),
      search: t('navSearch'),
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
      share: t('galleryShareLabel'),
    },
    videos: {
      title: t('videosTitle'),
      subtitle: t('videosSubtitle'),
      close: isEn ? 'Close video player' : 'ভিডিও প্লেয়ার বন্ধ করুন',
      description: t('videosDescriptionLabel'),
      previewNote: t('videosPreviewNote'),
      share: t('videosShareLabel'),
    },
    articles: {
      title: t('articlesTitle'),
      subtitle: t('articlesSubtitle'),
      searchPlaceholder: t('articlesSearchPlaceholder'),
      readMore: t('articlesReadMore'),
      minRead: t('articlesMinRead'),
      takeaways: t('articlesTakeaways'),
      nextArticle: t('articlesNextLabel'),
      prevArticle: t('articlesPrevLabel'),
      close: isEn ? 'Close article' : 'আর্টিকেল বন্ধ করুন',
      empty: t('articlesEmpty'),
      savedFilter: t('articlesSavedFilter'),
      saveBookmark: t('articlesSaveBtn'),
      savedBookmark: t('articlesSavedBtn'),
      share: t('articlesShareBtn'),
      copyLink: t('articlesCopyLinkBtn'),
    },
    guides: {
      title: t('guidesTitle'),
      subtitle: t('guidesSubtitle'),
      homeCareLabel: t('guidesHomeCareLabel'),
      seeDentistLabel: t('guidesSeeDentistLabel'),
    },
    resources: {
      title: t('resourcesTitle'),
      subtitle: t('resourcesSubtitle'),
      empty: t('resourcesEmpty'),
      openResource: t('resourcesOpenBtn'),
      subItemsLabel: t('resourcesSubItemsLabel'),
      saveLabel: t('resourcesSaveLabel'),
      savedLabel: t('resourcesSavedLabel'),
      shareLabel: t('resourcesShareLabel'),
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
    scrollToTop: t('scrollToTop'),
    contact: {
      title: t('contactTitle'),
      subtitle: t('contactSubtitle'),
      email: t('contactEmailHeading'),
      location: t('contactLocationHeading'),
      responseTime: t('contactResponseHeading'),
      responseValue: t('contactResponseValue'),
      nameLabel: t('contactNameLabel'),
      namePlaceholder: t('contactNamePlaceholder'),
      emailLabel: t('contactEmailLabel'),
      subjectLabel: t('contactSubjectLabel'),
      subjectPlaceholder: t('contactSubjectPlaceholder'),
      messageLabel: t('contactMessageLabel'),
      messagePlaceholder: t('contactMessagePlaceholder'),
      submit: t('contactSubmit'),
      sending: t('contactSending'),
      successTitle: t('contactSuccessTitle'),
      successDesc: t('contactSuccessDesc'),
      errorDesc: t('contactErrorDesc'),
    },
    searchModal: {
      title: t('searchTitle'),
      placeholder: t('searchPlaceholder'),
      searching: t('searchSearching'),
      prompt: t('searchPrompt'),
      noResults: t('searchNoResults'),
      allLabel: t('searchAllLabel'),
      clearQuery: isEn ? 'Clear search' : 'সার্চ মুছে ফেলুন',
      suggestionsLabel: t('searchSuggestionsLabel'),
      suggestions:
        parsedSuggestions.length > 0
          ? parsedSuggestions
          : isEn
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
    },
    toasts: {
      copied: t('toastCopied'),
      messageSent: t('toastMessageSent'),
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
