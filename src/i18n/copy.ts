import type {
  ArticleCategoryKey,
  GalleryCategoryKey,
  Language,
  PostCategoryKey,
  VideoCategoryKey,
} from '../types/portfolio';

export const CATEGORY_LABELS: {
  post: Record<PostCategoryKey, { bn: string; en: string }>;
  gallery: Record<GalleryCategoryKey, { bn: string; en: string }>;
  video: Record<VideoCategoryKey, { bn: string; en: string }>;
  article: Record<ArticleCategoryKey, { bn: string; en: string }>;
  milestone: Record<'education' | 'clinical' | 'achievement' | 'community', { bn: string; en: string }>;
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
};

export function getUiCopy(lang: Language) {
  const isEn = lang === 'en';
  return {
    nav: {
      posts: isEn ? 'Posts' : 'পোস্ট',
      gallery: isEn ? 'Gallery' : 'গ্যালারি',
      videos: isEn ? 'Videos' : 'ভিডিও',
      articles: isEn ? 'Articles' : 'আর্টিকেল',
      contact: isEn ? 'Contact' : 'যোগাযোগ',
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
      primaryCta: isEn ? 'Get in Touch' : 'যোগাযোগ করুন',
      searchCta: isEn ? 'Search Content' : 'খুঁজে দেখুন',
      socialsLabel: isEn ? 'Connect on Social Media' : 'সোশ্যাল মিডিয়ায় যুক্ত হোন',
      institutionLabel: isEn ? 'Institution' : 'প্রতিষ্ঠান',
      institutionValue: isEn ? 'CMC Dental Unit' : 'চমেক ডেন্টাল ইউনিট',
      locationLabel: isEn ? 'Location' : 'অবস্থান',
      locationValue: isEn ? 'Chattogram, BD' : 'চট্টগ্রাম, বাংলাদেশ',
      postsLabel: isEn ? 'Published Posts' : 'প্রকাশিত পোস্ট',
      articlesLabel: isEn ? 'Articles & Guides' : 'আর্টিকেল ও গাইড',
      mediaLabel: isEn ? 'Gallery & Videos' : 'ছবি ও ভিডিও',
      marquee: isEn
        ? [
            'Dental Student',
            'CMC Dental Unit',
            'Oral Health Awareness',
            'Clinical Learning',
            'Photography & Video',
            'Bangla & English Writing',
          ]
        : [
            'ডেন্টাল স্টুডেন্ট',
            'চট্টগ্রাম মেডিকেল কলেজ ডেন্টাল ইউনিট',
            'মুখ ও দাঁতের স্বাস্থ্য সচেতনতা',
            'ক্লিনিক্যাল শিক্ষা',
            'ফটোগ্রাফি ও ভিডিও',
            'বাংলা ও ইংরেজি লেখালেখি',
          ],
    },
    posts: {
      title: isEn ? 'Latest Posts' : 'সাম্প্রতিক পোস্ট',
      subtitle: isEn
        ? 'Daily clinical reflections, oral health tips, and personal notes.'
        : 'দৈনন্দিন ক্লিনিক্যাল অভিজ্ঞতা, দাঁতের যত্নের টিপস এবং ব্যক্তিগত নোট।',
      empty: isEn ? 'No posts found in this category yet.' : 'এই বিভাগে এখনো কোনো পোস্ট নেই।',
      like: isEn ? 'Like' : 'পছন্দ',
      liked: isEn ? 'Liked' : 'পছন্দ হয়েছে',
      save: isEn ? 'Save' : 'সংরক্ষণ',
      saved: isEn ? 'Saved' : 'সংরক্ষিত',
    },
    gallery: {
      title: isEn ? 'Photo Gallery' : 'ফটো গ্যালারি',
      subtitle: isEn
        ? 'Tap any photo for full-screen preview and swipe to browse.'
        : 'যেকোনো ছবিতে ক্লিক করে ফুল-স্ক্রিন প্রিভিউ ও সোয়াইপ করে দেখুন।',
      close: isEn ? 'Close lightbox' : 'লাইটবক্স বন্ধ করুন',
      prev: isEn ? 'Previous photo' : 'আগের ছবি',
      next: isEn ? 'Next photo' : 'পরের ছবি',
    },
    videos: {
      title: isEn ? 'Videos & Reels' : 'ভিডিও ও টিউটোরিয়াল',
      subtitle: isEn
        ? 'Oral health explainers, dental student life, and practical study guides.'
        : 'মুখ ও দাঁতের স্বাস্থ্য সচেতনতা, ডেন্টাল স্টুডেন্ট জীবন এবং পড়াশোনার কার্যকর কৌশল।',
      close: isEn ? 'Close video player' : 'ভিডিও প্লেয়ার বন্ধ করুন',
      description: isEn ? 'Description' : 'বিবরণ',
      previewNote: isEn
        ? 'Add a YouTube link inside the Admin Panel to stream the embedded video directly.'
        : 'এডমিন প্যানেল থেকে YouTube লিংক যোগ করলে সরাসরি ভিডিও প্লেয়ার চালু হবে।',
    },
    articles: {
      title: isEn ? 'Articles & Guides' : 'নির্বাচিত আর্টিকেল',
      subtitle: isEn
        ? 'Long-form writing on dentistry, oral health care, and student life.'
        : 'ডেন্টিস্ট্রি, মুখ ও দাঁতের স্বাস্থ্য ও শিক্ষার্থী জীবন নিয়ে বিস্তারিত লেখা।',
      searchPlaceholder: isEn ? 'Filter articles...' : 'আর্টিকেল খুঁজুন...',
      readMore: isEn ? 'Read Article' : 'সম্পূর্ণ পড়ুন',
      minRead: isEn ? 'min read' : 'মিনিট পড়া',
      takeaways: isEn ? 'Key Takeaways' : 'মূল সারসংক্ষেপ',
      nextArticle: isEn ? 'Next Article' : 'পরের আর্টিকেল',
      prevArticle: isEn ? 'Previous Article' : 'আগের আর্টিকেল',
      close: isEn ? 'Close article' : 'আর্টিকেল বন্ধ করুন',
      empty: isEn
        ? 'No articles match your search.'
        : 'আপনার অনুসন্ধানের সাথে মিলে এমন কোনো আর্টিকেল পাওয়া যায়নি।',
    },
    education: {
      title: isEn ? 'Education & Milestones' : 'শিক্ষা ও অর্জন',
      subtitle: isEn
        ? 'Academic journey, clinical training, and oral health initiatives at CMC Dental Unit.'
        : 'চট্টগ্রাম মেডিকেল কলেজ ডেন্টাল ইউনিটে পড়াশোনা, ক্লিনিক্যাল অভিজ্ঞতা ও সচেতনতামূলক কাজ।',
    },
    faq: {
      title: isEn ? 'Frequently Asked Questions' : 'সাধারণ জিজ্ঞাসা',
      subtitle: isEn
        ? 'Quick, evidence-based answers about daily oral care, sensitivity, and connecting with me.'
        : 'দাঁতের যত্ন, সেনসিটিভিটি ও যোগাযোগ সংক্রান্ত সাধারণ প্রশ্নের সংক্ষিপ্ত উত্তর।',
    },
    scrollToTop: isEn ? 'Back to top' : 'উপরে যান',
    contact: {
      title: isEn ? 'Contact Me' : 'যোগাযোগ করুন',
      subtitle: isEn
        ? 'Questions about oral health, collaborations, or speaking invitations? Send me a message below and I will get back to you.'
        : 'দাঁতের স্বাস্থ্য বিষয়ক প্রশ্ন, প্রোজেক্ট সহযোগিতা বা যেকোনো আলোচনার জন্য নিচে বার্তা পাঠান।',
      email: isEn ? 'Email' : 'ইমেইল',
      location: isEn ? 'Location' : 'অবস্থান',
      responseTime: isEn ? 'Response Time' : 'উত্তরের সময়',
      responseValue: isEn ? 'Usually within 24 hours' : 'সাধারণত ২৪ ঘণ্টার মধ্যে',
      nameLabel: isEn ? 'Your Name' : 'আপনার নাম',
      namePlaceholder: isEn ? 'e.g., Tanvir Hasan' : 'যেমন: তানভীর হাসান',
      emailLabel: isEn ? 'Email Address' : 'ইমেইল ঠিকানা',
      subjectLabel: isEn ? 'Subject' : 'বিষয়',
      subjectPlaceholder: isEn ? 'e.g., Collaboration inquiry' : 'যেমন: সহযোগিতা বিষয়ক আলোচনা',
      messageLabel: isEn ? 'Message' : 'আপনার বার্তা',
      messagePlaceholder: isEn
        ? 'Write your message here...'
        : 'আপনার প্রশ্ন বা বার্তা বিস্তারিত লিখুন...',
      submit: isEn ? 'Send Message' : 'বার্তা পাঠান',
      sending: isEn ? 'Sending...' : 'পাঠানো হচ্ছে...',
      successTitle: isEn
        ? 'Your message has been sent!'
        : 'আপনার বার্তা সফলভাবে পাঠানো হয়েছে!',
      successDesc: isEn
        ? 'Thank you for reaching out. I will respond as soon as possible.'
        : 'যোগাযোগ করার জন্য ধন্যবাদ। খুব শীঘ্রই আমি আপনার সাথে যোগাযোগ করব।',
      errorDesc: isEn
        ? 'Could not save message right now. Please try again.'
        : 'এই মুহূর্তে বার্তা পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    },
    searchModal: {
      title: isEn ? 'Search' : 'সার্চ',
      placeholder: isEn
        ? 'Search posts, gallery, videos, and articles...'
        : 'পোস্ট, গ্যালারি, ভিডিও ও আর্টিকেল খুঁজুন...',
      searching: isEn ? 'Searching...' : 'খোঁজা হচ্ছে...',
      prompt: isEn
        ? 'Search posts, photos, videos, and articles in Bangla or English.'
        : 'বাংলা বা ইংরেজিতে যেকোনো শব্দ লিখে পোস্ট, গ্যালারি, ভিডিও বা আর্টিকেল খুঁজুন।',
      noResults: isEn
        ? 'No matching content found. Try a different keyword.'
        : 'এই শব্দের সাথে মিলে এমন কিছু পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।',
      allLabel: isEn ? 'All' : 'সব',
      clearQuery: isEn ? 'Clear search' : 'সার্চ মুছে ফেলুন',
      suggestionsLabel: isEn ? 'Popular Topics' : 'জনপ্রিয় বিষয়',
      suggestions: isEn
        ? ['Dental', 'CMC', 'Brushing', 'Photography', 'Study']
        : ['ডেন্টাল', 'চট্টগ্রাম', 'ব্রাশিং', 'ফটোগ্রাফি', 'ক্লিনিক্যাল'],
      resultsCount: (count: string) =>
        isEn ? `${count} results found` : `${count}টি ফলাফল পাওয়া গেছে`,
      navigateHint: isEn ? 'Navigate' : 'নেভিগেট',
      selectHint: isEn ? 'Open' : 'খুলুন',
      typeLabels: {
        post: isEn ? 'Post' : 'পোস্ট',
        gallery: isEn ? 'Gallery' : 'গ্যালারি',
        video: isEn ? 'Video' : 'ভিডিও',
        article: isEn ? 'Article' : 'আর্টিকেল',
      },
    },
    footer: {
      rights: isEn ? 'All rights reserved.' : 'সর্বস্বত্ব সংরক্ষিত।',
      adminLink: isEn ? 'Admin Panel' : 'এডমিন প্যানেল',
    },
    toasts: {
      copied: isEn ? 'Link copied to clipboard.' : 'লিংক ক্লিপবোর্ডে কপি হয়েছে।',
      savedPost: isEn ? 'Post saved.' : 'পোস্ট সংরক্ষণ করা হয়েছে।',
      unsavedPost: isEn ? 'Bookmark removed.' : 'বুকমার্ক সরানো হয়েছে।',
      savedArticle: isEn ? 'Article saved.' : 'আর্টিকেল সংরক্ষণ করা হয়েছে।',
      unsavedArticle: isEn ? 'Bookmark removed.' : 'আর্টিকেল বুকমার্ক সরানো হয়েছে।',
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
