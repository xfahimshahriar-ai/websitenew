import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMessagingLinks,
  buildNoticeSignature,
  buildSocialLinks,
  computeCropRect,
  estimateDataUrlBytes,
  estimateReadingMinutes,
  extractYouTubeId,
  filterByCategoryAndQuery,
  formatBytesLabel,
  formatNumberForLang,
  isBangladeshCoords,
  isEncodedImageDataUrl,
  isSafeHttpUrl,
  isValidImageSource,
  parseInlineBold,
  parseInlineRichText,
  parseRichBlocks,
  pickLocalized,
  sanitizeLinkUrl,
  searchDatabaseRecords,
  splitParagraphs,
  toggleIdInList,
  validateContactForm,
} from './portfolioLogic';
import {
  DEFAULT_PROFILE,
  INITIAL_ARTICLES,
  INITIAL_CARE_GUIDES,
  INITIAL_FAQS,
  INITIAL_GALLERY,
  INITIAL_MILESTONES,
  INITIAL_POSTS,
  INITIAL_RESOURCES,
  INITIAL_VIDEOS,
} from '../data/seedData';
import {
  buildFullSiteTextsDoc,
  EMPTY_SITE_TEXTS,
  resolveSiteText,
  sanitizeSiteTextMap,
} from '../data/siteTexts';
import { getUiCopy } from '../i18n/copy';
import {
  addCustomCategory,
  applyCustomTagAssignment,
  deleteCustomCategory,
  getAllCategoryLabel,
  getSectionCategoryOptions,
  materializeDefaultCategoriesInSiteTexts,
  parseCustomCategoriesConfig,
  preserveCustomCategoryKeys,
  renameDefaultCategory,
  resolveItemCategoryId,
  resolveItemCategoryLabel,
  toSafeFirestoreCategory,
  toggleHideDefaultCategory,
} from './customCategories';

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

test('buildSocialLinks returns exactly the 6 user-requested platforms in order', () => {
  const links = buildSocialLinks(DEFAULT_PROFILE);
  assert.deepEqual(
    links.map((l) => l.platform),
    ['facebook', 'instagram', 'linkedin', 'tiktok', 'youtube', 'x']
  );
  assert.equal(links[0].url, 'https://www.facebook.com/fahim.shahriar.cumilla/');
  assert.equal(links[1].url, 'https://www.instagram.com/fahim.shahriar.bd/');
  assert.equal(links[2].url, 'https://www.linkedin.com/in/drfahimshahriar/');
  assert.equal(links[3].url, 'https://www.tiktok.com/@fahim.shahriar.bd');
  assert.equal(links[4].url, 'https://www.youtube.com/@fahim-shahriar-bd');
  assert.equal(links[5].url, 'https://x.com/fahimshahriarbd');
});

test('buildMessagingLinks returns Messenger, WhatsApp, and Telegram options with live links', () => {
  const messaging = buildMessagingLinks(DEFAULT_PROFILE);
  assert.deepEqual(
    messaging.map((m) => m.platform),
    ['messenger', 'whatsapp', 'telegram']
  );
  assert.equal(messaging[0].url, 'https://m.me/fahim.shahriar.cumilla');
  assert.equal(messaging[1].url, 'https://wa.me/8801316831199');
  assert.equal(messaging[2].url, 'https://t.me/fahimshahriarbd');
});

test('DEFAULT_PROFILE uses 1:1 Cloudinary portrait URL', () => {
  assert.equal(
    DEFAULT_PROFILE.avatarUrl,
    'https://res.cloudinary.com/ltd7gw9d/image/upload/v1798022103/Professional_Doctor_Portrait_Cutout.png'
  );
});

test('searchDatabaseRecords matches bilingual text across posts, gallery, videos, and articles', () => {
  const bnMatch = searchDatabaseRecords('চট্টগ্রাম', 'bn', {
    posts: INITIAL_POSTS,
    gallery: INITIAL_GALLERY,
    videos: INITIAL_VIDEOS,
    articles: INITIAL_ARTICLES,
  });
  assert.ok(bnMatch.length > 0);

  const enMatch = searchDatabaseRecords('dental', 'en', {
    posts: INITIAL_POSTS,
    gallery: INITIAL_GALLERY,
    videos: INITIAL_VIDEOS,
    articles: INITIAL_ARTICLES,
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
    filterByCategoryAndQuery(INITIAL_POSTS, 'dental', '', (p) => p.titleEn).length >= 1,
    true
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
    posts: INITIAL_POSTS,
    gallery: INITIAL_GALLERY,
    videos: INITIAL_VIDEOS,
    articles: INITIAL_ARTICLES,
    milestones: INITIAL_MILESTONES,
    faqs: INITIAL_FAQS,
  });
  assert.ok(results.some((r) => r.type === 'milestone'));

  const faqResults = searchDatabaseRecords('ফ্লস', 'bn', {
    posts: INITIAL_POSTS,
    gallery: INITIAL_GALLERY,
    videos: INITIAL_VIDEOS,
    articles: INITIAL_ARTICLES,
    milestones: INITIAL_MILESTONES,
    faqs: INITIAL_FAQS,
  });
  assert.ok(faqResults.some((r) => r.type === 'faq'));

  const hidden = searchDatabaseRecords('BDS', 'en', {
    posts: [],
    gallery: [],
    videos: [],
    articles: [],
    milestones: [{ ...INITIAL_MILESTONES[0], published: false }],
    faqs: [],
  });
  assert.equal(hidden.length, 0);
});

test('resolveSiteText and sanitizeSiteTextMap handle overrides and defaults safely', () => {
  const defaultNav = resolveSiteText('navPosts', 'en', EMPTY_SITE_TEXTS);
  assert.equal(defaultNav, 'Posts');

  const custom = {
    bn: sanitizeSiteTextMap({ navPosts: '  আমার পোস্ট  ', unknownKey: 'ignored', emptyKey: '   ' }),
    en: sanitizeSiteTextMap({ navPosts: 'Notes' }),
  };
  assert.equal(resolveSiteText('navPosts', 'bn', custom), 'আমার পোস্ট');
  assert.equal(resolveSiteText('navPosts', 'en', custom), 'Notes');
  assert.equal(Object.keys(custom.bn).includes('unknownKey'), false);
  assert.equal(resolveSiteText('navGallery', 'en', custom), 'Gallery');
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
    guides: INITIAL_CARE_GUIDES,
    resources: INITIAL_RESOURCES,
  });
  assert.ok(results.some((r) => r.type === 'guide'));

  const resResults = searchDatabaseRecords('anatomy', 'en', {
    posts: [],
    gallery: [],
    videos: [],
    articles: [],
    guides: INITIAL_CARE_GUIDES,
    resources: INITIAL_RESOURCES,
  });
  assert.ok(resResults.some((r) => r.type === 'resource'));
});

test('siteTitle default matches exact English browser title and accepts overrides', () => {
  assert.equal(
    resolveSiteText('siteTitle', 'bn', EMPTY_SITE_TEXTS),
    'Fahim Shahriar | Dental Student | Chattogram Medical College'
  );
  assert.equal(
    resolveSiteText('siteTitle', 'en', EMPTY_SITE_TEXTS),
    'Fahim Shahriar | Dental Student | Chattogram Medical College'
  );
  const custom = {
    bn: sanitizeSiteTextMap({ siteTitle: 'Custom Title', searchSuggestionsList: 'A, B, C' }),
    en: sanitizeSiteTextMap({ contactNameLabel: 'Full Name' }),
  };
  assert.equal(resolveSiteText('siteTitle', 'bn', custom), 'Custom Title');
  assert.equal(resolveSiteText('searchSuggestionsList', 'bn', custom), 'A, B, C');
  assert.equal(resolveSiteText('contactNameLabel', 'en', custom), 'Full Name');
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
});

test('customCategories supports renaming defaults, adding/deleting custom tags, hiding, safe Firestore fallback, and sanitization', () => {
  let state = EMPTY_SITE_TEXTS;

  // Rename default 'dental' and 'all' tabs for posts
  state = renameDefaultCategory(state, 'post', 'dental', 'ক্লিনিক্যাল টিপস', 'Clinical Tips');
  state = renameDefaultCategory(state, 'post', 'all', 'সব পোস্ট', 'All Posts');
  assert.equal(getAllCategoryLabel('post', state, 'bn'), 'সব পোস্ট');
  assert.equal(getAllCategoryLabel('post', state, 'en'), 'All Posts');
  assert.equal(resolveItemCategoryLabel('post', 'p1', 'dental', state, 'bn'), 'ক্লিনিক্যাল টিপস');
  assert.equal(resolveItemCategoryLabel('post', 'p1', 'dental', state, 'en'), 'Clinical Tips');

  // Add a custom tag (including Bangla-only label)
  const added = addCustomCategory(state, 'post', 'কেস স্টাডি', 'Case Study');
  assert.ok(added);
  state = added.nextSiteTexts;
  const tagId = added.created.id;
  assert.ok(tagId.startsWith('custom-'));

  // Assign custom tag to post p2 and verify safe Firestore base category
  const assigned = applyCustomTagAssignment(state, 'post', 'p2', tagId);
  assert.equal(assigned.changed, true);
  state = assigned.nextSiteTexts;
  assert.equal(toSafeFirestoreCategory('post', tagId), 'dental');
  assert.equal(toSafeFirestoreCategory('post', 'personal'), 'personal');
  assert.equal(resolveItemCategoryId('post', 'p2', 'dental', state), tagId);
  assert.equal(resolveItemCategoryLabel('post', 'p2', 'dental', state, 'bn'), 'কেস স্টাডি');

  // Hide a default category and confirm it's excluded unless includeHidden is true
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

  // Resetting plain site texts preserves custom category config & assignments
  const preserved = preserveCustomCategoryKeys(sanitized, EMPTY_SITE_TEXTS);
  assert.equal(resolveItemCategoryLabel('post', 'p2', 'dental', preserved, 'bn'), 'কেস স্টাডি');

  // Deleting custom tag cleans up item assignment and falls back to base category
  state = deleteCustomCategory(state, 'post', tagId);
  assert.equal(resolveItemCategoryId('post', 'p2', 'dental', state), 'dental');
  assert.equal(resolveItemCategoryLabel('post', 'p2', 'dental', state, 'bn'), 'ক্লিনিক্যাল টিপস');
});

test('isBangladeshCoords and buildNoticeSignature handle Bangladesh vs abroad and notice versioning', () => {
  // Chattogram, Bangladesh
  assert.equal(isBangladeshCoords(22.3569, 91.7832), true);
  // Dhaka, Bangladesh
  assert.equal(isBangladeshCoords(23.8103, 90.4125), true);
  // London, UK
  assert.equal(isBangladeshCoords(51.5072, -0.1276), false);
  // New York, USA
  assert.equal(isBangladeshCoords(40.7128, -74.006), false);
  // Invalid coords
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

test('materializeDefaultCategoriesInSiteTexts persists all default section tags and searchSuggestions come strictly from siteTexts', () => {
  // Before Firebase loads/provides searchSuggestionsList, no hardcoded search tags are returned
  assert.deepEqual(getUiCopy('en', EMPTY_SITE_TEXTS).searchModal.suggestions, []);
  assert.deepEqual(getUiCopy('bn', EMPTY_SITE_TEXTS).searchModal.suggestions, []);

  let state = renameDefaultCategory(EMPTY_SITE_TEXTS, 'article', 'dentistry', 'দন্তচিকিৎসা', 'Dental Science');
  const added = addCustomCategory(state, 'post', 'কেস নোট', 'Case Note');
  assert.ok(added);
  state = toggleHideDefaultCategory(added.nextSiteTexts, 'gallery', 'design');

  const full = materializeDefaultCategoriesInSiteTexts(buildFullSiteTextsDoc(state));
  const parsed = parseCustomCategoriesConfig(full);

  // All 4 sections have explicit default + 'all' tags stored in JSON for Firebase
  assert.equal(parsed.renamed.post?.dental?.bn, 'ডেন্টাল');
  assert.equal(parsed.renamed.post?.dental?.en, 'Dental');
  assert.equal(parsed.renamed.gallery?.campus?.en, 'Campus');
  assert.equal(parsed.renamed.video?.tutorial?.en, 'Tutorial');
  assert.equal(parsed.renamed.article?.all?.bn, 'সব');
  // Existing rename, custom tag, and hidden flag are preserved
  assert.equal(parsed.renamed.article?.dentistry?.bn, 'দন্তচিকিৎসা');
  assert.equal(parsed.renamed.article?.dentistry?.en, 'Dental Science');
  assert.equal(parsed.custom.post?.some((c) => c.en === 'Case Note'), true);
  assert.equal(parsed.hidden.gallery?.includes('design'), true);
  // Synced doc includes search suggestion tags in both languages
  assert.ok(getUiCopy('bn', full).searchModal.suggestions.length >= 3);
  assert.ok(getUiCopy('en', full).searchModal.suggestions.length >= 3);
});

