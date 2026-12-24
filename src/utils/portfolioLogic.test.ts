import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMessagingLinks,
  buildSocialLinks,
  computeCropRect,
  estimateDataUrlBytes,
  estimateReadingMinutes,
  extractYouTubeId,
  filterByCategoryAndQuery,
  formatBytesLabel,
  formatNumberForLang,
  isEncodedImageDataUrl,
  isSafeHttpUrl,
  isValidImageSource,
  pickLocalized,
  searchDatabaseRecords,
  splitParagraphs,
  toggleIdInList,
  validateContactForm,
} from './portfolioLogic';
import { DEFAULT_PROFILE, INITIAL_ARTICLES, INITIAL_GALLERY, INITIAL_POSTS, INITIAL_VIDEOS } from '../data/seedData';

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

