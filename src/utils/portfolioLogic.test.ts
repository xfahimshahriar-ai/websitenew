import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCompactDeviceInfo,
  buildMessagingLinks,
  buildNoticeSignature,
  buildSocialLinks,
  buildTelHref,
  computeCropRect,
  convertGoogleDriveToDirectDownloadUrl,
  estimateDataUrlBytes,
  estimateReadingMinutes,
  extractGoogleDriveFileId,
  extractYouTubeId,
  filterByCategoryAndQuery,
  formatBytesLabel,
  formatNumberForLang,
  getResourceDownloadUrl,
  isBangladeshCoords,
  isEncodedImageDataUrl,
  isGoogleDriveFolderUrl,
  isSafeHttpUrl,
  isValidImageSource,
  parseInlineBold,
  parseInlineRichText,
  parseRichBlocks,
  parseUserAgentSummary,
  pickLocalized,
  sanitizeLinkUrl,
  searchDatabaseRecords,
  splitParagraphs,
  toggleIdInList,
  validateContactForm,
} from './portfolioLogic';
import type {
  ArticleItem,
  CareGuideItem,
  FaqItem,
  GalleryItem,
  MilestoneItem,
  PostItem,
  SiteProfile,
  StudyResourceItem,
  VideoItem,
} from '../types/portfolio';
import { EMPTY_SITE_TEXTS, resolveSiteText, sanitizeSiteTextMap } from '../data/siteTexts';
import { getUiCopy } from '../i18n/copy';
import {
  addCustomCategory,
  applyCustomTagAssignment,
  deleteCustomCategory,
  getAllCategoryLabel,
  getSectionCategoryOptions,
  renameDefaultCategory,
  resolveItemCategoryId,
  resolveItemCategoryLabel,
  toSafeFirestoreCategory,
  toggleHideDefaultCategory,
} from './customCategories';

const TEST_PROFILE: SiteProfile = {
  nameBn: 'ফাহিম শাহরিয়ার',
  nameEn: 'Fahim Shahriar',
  roleBn: 'ডেন্টাল স্টুডেন্ট',
  roleEn: 'Dental Student',
  shortBioBn: 'সংক্ষিপ্ত পরিচিতি',
  shortBioEn: 'Short bio',
  fullBioBn: '',
  fullBioEn: '',
  locationBn: 'চট্টগ্রাম',
  locationEn: 'Chattogram',
  availabilityBn: '',
  availabilityEn: '',
  email: 'fahim.shahriar@mail.com',
  avatarUrl: 'https://res.cloudinary.com/ltd7gw9d/image/upload/v1798022103/Professional_Doctor_Portrait_Cutout.png',
  facebookUrl: 'https://www.facebook.com/fahim.shahriar.cumilla/',
  instagramUrl: 'https://www.instagram.com/fahim.shahriar.bd/',
  linkedinUrl: 'https://www.linkedin.com/in/drfahimshahriar/',
  tiktokUrl: 'https://www.tiktok.com/@fahim.shahriar.bd',
  youtubeUrl: 'https://www.youtube.com/@fahim-shahriar-bd',
  xUrl: 'https://x.com/fahimshahriarbd',
  messengerUrl: 'https://m.me/fahim.shahriar.cumilla',
  whatsappUrl: 'https://wa.me/8801316831199',
  telegramUrl: 'https://t.me/fahimshahriarbd',
};

const TEST_POSTS: PostItem[] = [
  {
    id: 'p-1',
    category: 'dental',
    titleBn: 'চট্টগ্রাম ক্যাম্পাসে ডেন্টাল সচেতনতা',
    titleEn: 'Dental awareness at Chattogram campus',
    contentBn: 'প্রতিদিন দুইবার ব্রাশ করুন।',
    contentEn: 'Brush twice daily.',
    dateLabelBn: '২০২৬',
    dateLabelEn: '2026',
    published: true,
  },
];

const TEST_GALLERY: GalleryItem[] = [
  {
    id: 'g-1',
    category: 'campus',
    titleBn: 'ক্যাম্পাস সকাল',
    titleEn: 'Campus morning',
    locationBn: 'চট্টগ্রাম',
    locationEn: 'Chattogram',
    captionBn: 'ডেন্টাল ইউনিট',
    captionEn: 'Dental unit',
    dateLabelBn: '২০২৬',
    dateLabelEn: '2026',
    exif: '50mm',
    published: true,
  },
];

const TEST_VIDEOS: VideoItem[] = [
  {
    id: 'v-1',
    category: 'dental',
    titleBn: 'ব্রাশিং গাইড',
    titleEn: 'Brushing guide',
    descriptionBn: 'সঠিক নিয়মে দাঁত ব্রাশ',
    descriptionEn: 'Proper brushing technique',
    duration: '03:20',
    dateLabelBn: '২০২৬',
    dateLabelEn: '2026',
    published: true,
  },
];

const TEST_ARTICLES: ArticleItem[] = [
  {
    id: 'a-1',
    category: 'dentistry',
    titleBn: 'মুখের স্বাস্থ্য ও যত্ন',
    titleEn: 'Dental health and care',
    subtitleBn: 'দৈনন্দিন টিপস',
    subtitleEn: 'Daily tips',
    bodyBn: 'বিস্তারিত লেখা',
    bodyEn: 'Detailed dental guide',
    takeawaysBn: 'ফ্লস করুন',
    takeawaysEn: 'Floss daily',
    dateLabelBn: '২০২৬',
    dateLabelEn: '2026',
    readMinutes: 4,
    published: true,
  },
];

const TEST_MILESTONES: MilestoneItem[] = [
  {
    id: 'm-1',
    category: 'education',
    periodBn: '২০২২-বর্তমান',
    periodEn: '2022-Present',
    titleBn: 'বিডিএস অধ্যয়ন',
    titleEn: 'BDS Studies',
    institutionBn: 'চট্টগ্রাম মেডিকেল কলেজ',
    institutionEn: 'Chattogram Medical College',
    descriptionBn: 'ডেন্টাল ইউনিট',
    descriptionEn: 'Dental Unit',
    sortOrder: 1,
    published: true,
  },
];

const TEST_FAQS: FaqItem[] = [
  {
    id: 'f-1',
    questionBn: 'ফ্লস কি জরুরি?',
    questionEn: 'Is flossing necessary?',
    answerBn: 'হ্যাঁ, প্রতিদিন ফ্লস করা ভালো।',
    answerEn: 'Yes, daily flossing helps.',
    sortOrder: 1,
    published: true,
  },
];

const TEST_GUIDES: CareGuideItem[] = [
  {
    id: 'cg-1',
    urgency: 'urgent',
    titleBn: 'দাঁত ব্যথা',
    titleEn: 'Sudden toothache',
    summaryBn: 'প্রাথমিক করণীয়',
    summaryEn: 'First aid steps',
    homeStepsBn: 'কুসুম গরম লবণ পানি দিয়ে কুলি করুন।',
    homeStepsEn: 'Rinse with warm salt water.',
    seeDentistBn: 'ফোলা থাকলে দ্রুত দেখান।',
    seeDentistEn: 'See a dentist if swollen.',
    sortOrder: 1,
    published: true,
  },
];

const TEST_RESOURCES: StudyResourceItem[] = [
  {
    id: 'r-1',
    subject: 'anatomy',
    resourceType: 'pdf',
    titleBn: 'অ্যানাটমি নোটস',
    titleEn: 'Head & neck anatomy notes',
    descriptionBn: 'সংক্ষিপ্ত রিভিশন',
    descriptionEn: 'Concise revision PDF',
    url: 'https://example.com/notes.pdf',
    sortOrder: 1,
    published: true,
  },
];

test('validateContactForm validates both Bangla and English error messages', () => {
  const bnInvalid = validateContactForm(
    { name: 'ক', email: 'bad', subject: 'হা', message: 'ছোট' },
    'bn'
  );
  assert.equal(bnInvalid.isValid, false);
  assert.ok(bnInvalid.errors.name?.includes('নাম'));
  assert.ok(bnInvalid.errors.subject);

  const enInvalid = validateContactForm(
    { name: 'A', email: 'bad', subject: 'Hi', message: 'Short' },
    'en'
  );
  assert.equal(enInvalid.isValid, false);
  assert.ok(enInvalid.errors.name?.includes('full name'));
  assert.ok(enInvalid.errors.email?.includes('valid email'));

  const valid = validateContactForm(
    {
      name: 'Rafi Ahmed',
      email: 'rafi@example.com',
      subject: 'Dental Collaboration',
      message: 'I would like to collaborate on an oral health awareness campaign.',
    },
    'en'
  );
  assert.equal(valid.isValid, true);
});

test('buildSocialLinks returns exactly the 6 platforms in order', () => {
  const links = buildSocialLinks(TEST_PROFILE);
  assert.deepEqual(
    links.map((l) => l.platform),
    ['facebook', 'instagram', 'linkedin', 'tiktok', 'youtube', 'x']
  );
  assert.equal(links[0].url, 'https://www.facebook.com/fahim.shahriar.cumilla/');
  assert.equal(links[5].url, 'https://x.com/fahimshahriarbd');
});

test('buildMessagingLinks returns Messenger, WhatsApp, and Telegram options', () => {
  const messaging = buildMessagingLinks(TEST_PROFILE);
  assert.deepEqual(
    messaging.map((m) => m.platform),
    ['messenger', 'whatsapp', 'telegram']
  );
  assert.equal(messaging[0].url, 'https://m.me/fahim.shahriar.cumilla');
  assert.equal(messaging[1].url, 'https://wa.me/8801316831199');
  assert.equal(messaging[2].url, 'https://t.me/fahimshahriarbd');
});

test('searchDatabaseRecords matches bilingual text across posts, gallery, videos, and articles', () => {
  const bnMatch = searchDatabaseRecords('চট্টগ্রাম', 'bn', {
    posts: TEST_POSTS,
    gallery: TEST_GALLERY,
    videos: TEST_VIDEOS,
    articles: TEST_ARTICLES,
  });
  assert.ok(bnMatch.length > 0);

  const enMatch = searchDatabaseRecords('dental', 'en', {
    posts: TEST_POSTS,
    gallery: TEST_GALLERY,
    videos: TEST_VIDEOS,
    articles: TEST_ARTICLES,
  });
  assert.ok(enMatch.length >= 2);
});

test('pickLocalized falls back smoothly when one language is empty', () => {
  assert.equal(pickLocalized('বাংলা', 'English', 'bn'), 'বাংলা');
  assert.equal(pickLocalized('বাংলা', 'English', 'en'), 'English');
  assert.equal(pickLocalized('বাংলা', '', 'en'), 'বাংলা');
  assert.equal(pickLocalized('', 'English', 'bn'), 'English');
});

test('extractYouTubeId, isSafeHttpUrl, splitParagraphs, and formatting helpers work cleanly', () => {
  assert.equal(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('https://res.cloudinary.com/demo/image.png'), true);
  assert.deepEqual(splitParagraphs('Line 1\n\nLine 2\n'), ['Line 1', 'Line 2']);
  assert.equal(estimateReadingMinutes(Array(350).fill('word').join(' ')), 3);
  assert.deepEqual(toggleIdInList(['a'], 'b'), ['a', 'b']);
  assert.equal(formatNumberForLang(42, 'bn'), '৪২');
  assert.equal(formatNumberForLang(42, 'en'), '42');
  assert.equal(
    filterByCategoryAndQuery(TEST_POSTS, 'dental', '', (p) => p.titleEn).length,
    1
  );
});

test('image validation, base64 byte estimation, formatting, and crop rect helpers work accurately', () => {
  const tinyWebp = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';
  const svgData = 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=';

  assert.equal(isEncodedImageDataUrl(tinyWebp), true);
  assert.equal(isEncodedImageDataUrl(svgData), false);
  assert.equal(isValidImageSource(tinyWebp), true);
  assert.equal(isValidImageSource(svgData), false);
  assert.equal(isValidImageSource('javascript:alert(1)'), false);
  assert.equal(isValidImageSource('https://example.com/photo.jpg'), true);

  assert.equal(estimateDataUrlBytes('data:image/png;base64,AAAA'), 3);
  assert.equal(estimateDataUrlBytes('data:image/png;base64,AA=='), 1);
  assert.equal(estimateDataUrlBytes('https://example.com/img.png'), 0);

  assert.equal(formatBytesLabel(0), '0 B');
  assert.equal(formatBytesLabel(512), '512 B');
  assert.equal(formatBytesLabel(42 * 1024), '42 KB');
  assert.equal(formatBytesLabel(1.5 * 1024 * 1024), '1.50 MB');

  const squareCrop = computeCropRect(1200, 800, 1, 1, 0, 0);
  assert.deepEqual(squareCrop, { sx: 200, sy: 0, sw: 800, sh: 800 });

  const zoomedCrop = computeCropRect(1000, 1000, 1, 2, 1, -1);
  assert.deepEqual(zoomedCrop, { sx: 500, sy: 0, sw: 500, sh: 500 });
});

test('searchDatabaseRecords matches milestones and FAQs and respects published flag', () => {
  const results = searchDatabaseRecords('BDS', 'en', {
    posts: TEST_POSTS,
    gallery: TEST_GALLERY,
    videos: TEST_VIDEOS,
    articles: TEST_ARTICLES,
    milestones: TEST_MILESTONES,
    faqs: TEST_FAQS,
  });
  assert.ok(results.some((r) => r.type === 'milestone'));

  const faqResults = searchDatabaseRecords('ফ্লস', 'bn', {
    posts: TEST_POSTS,
    gallery: TEST_GALLERY,
    videos: TEST_VIDEOS,
    articles: TEST_ARTICLES,
    milestones: TEST_MILESTONES,
    faqs: TEST_FAQS,
  });
  assert.ok(faqResults.some((r) => r.type === 'faq'));

  const hidden = searchDatabaseRecords('BDS', 'en', {
    posts: [],
    gallery: [],
    videos: [],
    articles: [],
    milestones: [{ ...TEST_MILESTONES[0], published: false }],
    faqs: [],
  });
  assert.equal(hidden.length, 0);
});

test('resolveSiteText and sanitizeSiteTextMap return strictly Firebase-backed text with zero hardcoded defaults', () => {
  assert.equal(resolveSiteText('navPosts', 'en', EMPTY_SITE_TEXTS), '');
  assert.equal(resolveSiteText('siteTitle', 'bn', EMPTY_SITE_TEXTS), '');
  assert.deepEqual(getUiCopy('en', EMPTY_SITE_TEXTS).searchModal.suggestions, []);
  assert.deepEqual(getUiCopy('bn', EMPTY_SITE_TEXTS).searchModal.suggestions, []);

  const custom = {
    bn: sanitizeSiteTextMap({
      navPosts: '  আমার পোস্ট  ',
      searchSuggestionsList: 'ডেন্টাল, চট্টগ্রাম',
      unknownKey: 'ignored',
      emptyKey: '   ',
    }),
    en: sanitizeSiteTextMap({ navPosts: 'Notes', searchSuggestionsList: 'Dental, CMC' }),
  };
  assert.equal(resolveSiteText('navPosts', 'bn', custom), 'আমার পোস্ট');
  assert.equal(resolveSiteText('navPosts', 'en', custom), 'Notes');
  assert.equal(Object.keys(custom.bn).includes('unknownKey'), false);
  assert.equal(resolveSiteText('navGallery', 'en', custom), '');
  assert.deepEqual(getUiCopy('bn', custom).searchModal.suggestions, ['ডেন্টাল', 'চট্টগ্রাম']);
  assert.deepEqual(getUiCopy('en', custom).searchModal.suggestions, ['Dental', 'CMC']);
});

test('parseRichBlocks and parseInlineBold handle headings, bullet lists, and bold safely', () => {
  const blocks = parseRichBlocks('## শিরোনাম\nপ্রথম **গুরুত্বপূর্ণ** বাক্য।\n- ধাপ ১\n- ধাপ ২\n\nশেষ অনুচ্ছেদ।');
  assert.equal(blocks.length, 4);
  assert.deepEqual(blocks[0], { type: 'heading', text: 'শিরোনাম' });
  assert.deepEqual(blocks[1], { type: 'paragraph', text: 'প্রথম **গুরুত্বপূর্ণ** বাক্য।' });
  assert.deepEqual(blocks[2], { type: 'list', items: ['ধাপ ১', 'ধাপ ২'] });
  assert.deepEqual(blocks[3], { type: 'paragraph', text: 'শেষ অনুচ্ছেদ।' });

  assert.deepEqual(parseInlineBold('Use **soft** brush'), [
    { text: 'Use ', bold: false },
    { text: 'soft', bold: true },
    { text: ' brush', bold: false },
  ]);
});

test('searchDatabaseRecords matches care guides and study resources', () => {
  const results = searchDatabaseRecords('toothache', 'en', {
    posts: [],
    gallery: [],
    videos: [],
    articles: [],
    guides: TEST_GUIDES,
    resources: TEST_RESOURCES,
  });
  assert.ok(results.some((r) => r.type === 'guide'));

  const resResults = searchDatabaseRecords('anatomy', 'en', {
    posts: [],
    gallery: [],
    videos: [],
    articles: [],
    guides: TEST_GUIDES,
    resources: TEST_RESOURCES,
  });
  assert.ok(resResults.some((r) => r.type === 'resource'));
});

test('sanitizeLinkUrl and parseInlineRichText support safe hyperlinks, auto-URLs, and bold while blocking javascript:', () => {
  assert.equal(sanitizeLinkUrl('https://fahimshahriar.com.bd'), 'https://fahimshahriar.com.bd/');
  assert.equal(sanitizeLinkUrl('www.example.com'), 'https://www.example.com/');
  assert.equal(sanitizeLinkUrl('#contact'), '#contact');
  assert.equal(sanitizeLinkUrl('mailto:fahim.shahriar@mail.com'), 'mailto:fahim.shahriar@mail.com');
  assert.equal(sanitizeLinkUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeLinkUrl('data:text/html,<script>'), null);

  const tokens = parseInlineRichText(
    'দেখুন [বিস্তারিত](https://example.com) এবং **গুরুত্বপূর্ণ** লেখা https://cmc.edu.bd।'
  );
  assert.deepEqual(tokens, [
    { type: 'text', text: 'দেখুন ', bold: false },
    { type: 'link', text: 'বিস্তারিত', url: 'https://example.com/', bold: false },
    { type: 'text', text: ' এবং ', bold: false },
    { type: 'text', text: 'গুরুত্বপূর্ণ', bold: true },
    { type: 'text', text: ' লেখা ', bold: false },
    { type: 'link', text: 'https://cmc.edu.bd', url: 'https://cmc.edu.bd/', bold: false },
    { type: 'text', text: '।', bold: false },
  ]);

  const unsafe = parseInlineRichText('[Click](javascript:alert(1))');
  assert.deepEqual(unsafe, [{ type: 'text', text: 'Click', bold: false }]);

  const nestedBoldLink = parseInlineRichText('**দেখুন [এখানে](https://example.com) আরও**');
  assert.deepEqual(nestedBoldLink, [
    { type: 'text', text: 'দেখুন ', bold: true },
    { type: 'link', text: 'এখানে', url: 'https://example.com/', bold: true },
    { type: 'text', text: ' আরও', bold: true },
  ]);
});

test('customCategories reads strictly from Firebase siteTexts without hardcoded default tags', () => {
  let state = EMPTY_SITE_TEXTS;

  // No hardcoded default tags when Firebase JSON is empty
  assert.equal(getAllCategoryLabel('post', state, 'bn'), '');
  assert.equal(getAllCategoryLabel('post', state, 'en'), '');
  assert.deepEqual(getSectionCategoryOptions('post', state, 'en'), []);
  assert.equal(resolveItemCategoryLabel('post', 'p1', 'dental', state, 'en'), '');

  // Configure labels stored in Firebase
  state = renameDefaultCategory(state, 'post', 'dental', 'ক্লিনিক্যাল টিপস', 'Clinical Tips');
  state = renameDefaultCategory(state, 'post', 'tech', 'প্রযুক্তি', 'Tech');
  state = renameDefaultCategory(state, 'post', 'all', 'সব পোস্ট', 'All Posts');
  assert.equal(getAllCategoryLabel('post', state, 'bn'), 'সব পোস্ট');
  assert.equal(getAllCategoryLabel('post', state, 'en'), 'All Posts');
  assert.equal(resolveItemCategoryLabel('post', 'p1', 'dental', state, 'bn'), 'ক্লিনিক্যাল টিপস');
  assert.equal(resolveItemCategoryLabel('post', 'p1', 'dental', state, 'en'), 'Clinical Tips');

  // Add and assign custom tag
  const added = addCustomCategory(state, 'post', 'কেস স্টাডি', 'Case Study');
  assert.ok(added);
  state = added.nextSiteTexts;
  const tagId = added.created.id;
  assert.ok(tagId.startsWith('custom-'));

  const assigned = applyCustomTagAssignment(state, 'post', 'p2', tagId);
  assert.equal(assigned.changed, true);
  state = assigned.nextSiteTexts;
  assert.equal(toSafeFirestoreCategory('post', tagId), 'dental');
  assert.equal(resolveItemCategoryId('post', 'p2', 'dental', state), tagId);
  assert.equal(resolveItemCategoryLabel('post', 'p2', 'dental', state, 'bn'), 'কেস স্টাডি');

  // Hide a tag
  state = toggleHideDefaultCategory(state, 'post', 'tech');
  assert.equal(getSectionCategoryOptions('post', state, 'en').some((o) => o.id === 'tech'), false);
  assert.equal(
    getSectionCategoryOptions('post', state, 'en', { includeHidden: true }).some((o) => o.id === 'tech'),
    true
  );

  // Sanitization round-trip preserves extended JSON keys
  const sanitized = {
    bn: sanitizeSiteTextMap(state.bn),
    en: sanitizeSiteTextMap(state.en),
  };
  assert.equal(resolveItemCategoryLabel('post', 'p2', 'dental', sanitized, 'en'), 'Case Study');

  // Deleting custom tag cleans up item assignment and resolves back to configured base label
  state = deleteCustomCategory(state, 'post', tagId);
  assert.equal(resolveItemCategoryId('post', 'p2', 'dental', state), 'dental');
  assert.equal(resolveItemCategoryLabel('post', 'p2', 'dental', state, 'bn'), 'ক্লিনিক্যাল টিপস');
});

test('isBangladeshCoords and buildNoticeSignature handle Bangladesh vs abroad and notice versioning', () => {
  assert.equal(isBangladeshCoords(22.3569, 91.7832), true);
  assert.equal(isBangladeshCoords(23.8103, 90.4125), true);
  assert.equal(isBangladeshCoords(51.5072, -0.1276), false);
  assert.equal(isBangladeshCoords(40.7128, -74.006), false);
  assert.equal(isBangladeshCoords(Number.NaN, 90), false);

  const sigA = buildNoticeSignature({
    locationPromptEnabled: true,
    noticeEnabled: true,
    noticeTitleBn: 'নোটিশ',
    noticeTitleEn: 'Notice',
    noticeBodyBn: 'বার্তা ১',
    noticeBodyEn: 'Msg 1',
    noticeCtaLabelBn: '',
    noticeCtaLabelEn: '',
    noticeCtaUrl: '',
  });
  const sigB = buildNoticeSignature({
    locationPromptEnabled: false,
    noticeEnabled: true,
    noticeTitleBn: 'নোটিশ',
    noticeTitleEn: 'Notice',
    noticeBodyBn: 'বার্তা ২',
    noticeBodyEn: 'Msg 2',
    noticeCtaLabelBn: '',
    noticeCtaLabelEn: '',
    noticeCtaUrl: '',
  });
  assert.notEqual(sigA, sigB);
});

test('buildTelHref converts Bangla and English numbers into safe tel: links and rejects invalid inputs', () => {
  assert.equal(buildTelHref('+880 1712-345678'), 'tel:+8801712345678');
  assert.equal(buildTelHref('01712 345 678'), 'tel:01712345678');
  assert.equal(buildTelHref('+৮৮০ ১৭১২-৩৪৫৬৭৮'), 'tel:+8801712345678');
  assert.equal(buildTelHref(''), null);
  assert.equal(buildTelHref('abc'), null);
  assert.equal(buildTelHref('123'), null);
});

test('parseUserAgentSummary and buildCompactDeviceInfo extract readable device details within 160 chars', () => {
  const ios = parseUserAgentSummary(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'
  );
  assert.equal(ios.os, 'iOS 18.1');
  assert.equal(ios.model, 'iPhone');
  assert.equal(ios.browser, 'Safari 18.1');

  const androidReduced = buildCompactDeviceInfo({
    userAgent:
      'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
    platform: 'Android',
    platformVersion: '14.0.0',
    model: 'SM-S918B',
    browser: 'Chrome 131',
    screenWidth: 412,
    screenHeight: 915,
    timezone: 'Asia/Dhaka',
    networkType: '4g',
    cpuCores: 8,
    deviceMemoryGb: 8,
  });
  assert.equal(
    androidReduced,
    'Android 14 · SM-S918B · Chrome 131 · 412x915 · Asia/Dhaka · 4g · 8c/8GB'
  );
  assert.ok(androidReduced.length <= 160);

  const longInfo = buildCompactDeviceInfo({
    userAgent: 'Mozilla/5.0',
    platform: 'Android',
    platformVersion: '15.0.0',
    model: 'A'.repeat(120),
    browser: 'Chrome 131',
    screenWidth: 412,
    screenHeight: 915,
    timezone: 'Asia/Dhaka',
    networkType: 'wifi',
  });
  assert.ok(longInfo.length <= 160);
});

test('Google Drive and Docs/Slides/Sheets links convert to direct download URLs while folders stay non-downloadable', () => {
  const fileId = '1AbCdEfGhIjKlMnOpQrStUvWxYz12345';
  const expected = `https://drive.usercontent.google.com/download?id=${fileId}&export=download&confirm=t`;

  assert.equal(
    extractGoogleDriveFileId(`https://drive.google.com/file/d/${fileId}/view?usp=sharing`),
    fileId
  );
  assert.equal(
    extractGoogleDriveFileId(`https://drive.google.com/file/u/0/d/${fileId}/view?usp=drive_link`),
    fileId
  );
  assert.equal(
    extractGoogleDriveFileId(`https://drive.google.com/open?id=${fileId}`),
    fileId
  );
  assert.equal(
    extractGoogleDriveFileId(`drive.google.com/file/d/${fileId}/view`),
    fileId
  );
  assert.equal(
    convertGoogleDriveToDirectDownloadUrl(`https://drive.google.com/file/d/${fileId}/view?usp=sharing`),
    expected
  );
  assert.equal(
    convertGoogleDriveToDirectDownloadUrl(`https://drive.google.com/uc?export=download&id=${fileId}`),
    expected
  );
  assert.equal(
    convertGoogleDriveToDirectDownloadUrl(`https://drive.usercontent.google.com/download?id=${fileId}&export=download`),
    expected
  );
  assert.equal(
    getResourceDownloadUrl(`https://drive.google.com/file/d/${fileId}/view?usp=sharing`),
    expected
  );
  assert.equal(
    convertGoogleDriveToDirectDownloadUrl(`https://docs.google.com/document/d/${fileId}/edit`),
    `https://docs.google.com/document/d/${fileId}/export?format=pdf`
  );
  assert.equal(
    convertGoogleDriveToDirectDownloadUrl(`https://docs.google.com/presentation/d/${fileId}/edit`),
    `https://docs.google.com/presentation/d/${fileId}/export/pdf`
  );
  assert.equal(
    convertGoogleDriveToDirectDownloadUrl(`https://docs.google.com/spreadsheets/d/${fileId}/edit`),
    `https://docs.google.com/spreadsheets/d/${fileId}/export?format=xlsx`
  );

  const folderUrl = `https://drive.google.com/drive/folders/${fileId}?usp=sharing`;
  assert.equal(isGoogleDriveFolderUrl(folderUrl), true);
  assert.equal(extractGoogleDriveFileId(folderUrl), null);
  assert.equal(convertGoogleDriveToDirectDownloadUrl(folderUrl), null);
});


