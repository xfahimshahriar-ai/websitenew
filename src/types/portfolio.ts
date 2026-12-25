export type ThemeMode = 'light' | 'dark';
export type Language = 'bn' | 'en';

export type SocialPlatform =
  | 'facebook'
  | 'instagram'
  | 'linkedin'
  | 'tiktok'
  | 'youtube'
  | 'x';

export interface SocialLink {
  id: SocialPlatform;
  platform: SocialPlatform;
  label: string;
  url: string;
}

export type MessagingPlatform = 'messenger' | 'whatsapp' | 'telegram';

export interface MessagingLink {
  id: MessagingPlatform;
  platform: MessagingPlatform;
  label: string;
  url: string;
}

export interface SiteProfile {
  nameBn: string;
  nameEn: string;
  roleBn: string;
  roleEn: string;
  shortBioBn: string;
  shortBioEn: string;
  fullBioBn: string;
  fullBioEn: string;
  locationBn: string;
  locationEn: string;
  availabilityBn: string;
  availabilityEn: string;
  email: string;
  avatarUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
  xUrl: string;
  messengerUrl: string;
  whatsappUrl: string;
  telegramUrl: string;
}

export type PostCategoryKey = 'all' | 'dental' | 'tech' | 'personal';

export interface PostItem {
  id: string;
  category: Exclude<PostCategoryKey, 'all'>;
  titleBn: string;
  titleEn: string;
  contentBn: string;
  contentEn: string;
  dateLabelBn: string;
  dateLabelEn: string;
  imageUrl?: string;
  likes?: number;
  published: boolean;
  authorUid?: string;
  createdAt?: unknown;
}

export type GalleryCategoryKey = 'all' | 'campus' | 'clinical' | 'city' | 'design';

export interface GalleryItem {
  id: string;
  category: Exclude<GalleryCategoryKey, 'all'>;
  titleBn: string;
  titleEn: string;
  locationBn: string;
  locationEn: string;
  captionBn: string;
  captionEn: string;
  dateLabelBn: string;
  dateLabelEn: string;
  exif: string;
  imageUrl?: string;
  featured?: boolean;
  published: boolean;
  artworkVariant?: 'grid' | 'waves' | 'horizon' | 'monolith';
  authorUid?: string;
  createdAt?: unknown;
}

export type VideoCategoryKey = 'all' | 'dental' | 'tutorial' | 'vlog';

export interface VideoItem {
  id: string;
  category: Exclude<VideoCategoryKey, 'all'>;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  duration: string;
  dateLabelBn: string;
  dateLabelEn: string;
  viewsLabelBn?: string;
  viewsLabelEn?: string;
  thumbnailUrl?: string;
  youtubeUrl?: string;
  published: boolean;
  artworkVariant?: 'studio' | 'code' | 'lens' | 'motion';
  authorUid?: string;
  createdAt?: unknown;
}

export type ArticleCategoryKey = 'all' | 'dentistry' | 'health' | 'thoughts';

export interface ArticleItem {
  id: string;
  category: Exclude<ArticleCategoryKey, 'all'>;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  bodyBn: string;
  bodyEn: string;
  takeawaysBn: string;
  takeawaysEn: string;
  dateLabelBn: string;
  dateLabelEn: string;
  readMinutes: number;
  coverUrl?: string;
  published: boolean;
  artworkVariant?: 'editorial' | 'blueprint' | 'type' | 'system';
  authorUid?: string;
  createdAt?: unknown;
}

export type MilestoneCategory = 'education' | 'clinical' | 'achievement' | 'community';

export interface MilestoneItem {
  id: string;
  category: MilestoneCategory;
  periodBn: string;
  periodEn: string;
  titleBn: string;
  titleEn: string;
  institutionBn: string;
  institutionEn: string;
  descriptionBn: string;
  descriptionEn: string;
  sortOrder: number;
  published: boolean;
  authorUid?: string;
  createdAt?: unknown;
}

export interface FaqItem {
  id: string;
  questionBn: string;
  questionEn: string;
  answerBn: string;
  answerEn: string;
  sortOrder: number;
  published: boolean;
  authorUid?: string;
  createdAt?: unknown;
}

export type GuideUrgency = 'routine' | 'soon' | 'urgent';

export interface CareGuideItem {
  id: string;
  urgency: GuideUrgency;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  homeStepsBn: string;
  homeStepsEn: string;
  seeDentistBn: string;
  seeDentistEn: string;
  sortOrder: number;
  published: boolean;
  authorUid?: string;
  createdAt?: unknown;
}

export type ResourceSubjectKey =
  | 'all'
  | 'anatomy'
  | 'pathology'
  | 'pharmacology'
  | 'clinical'
  | 'general';

export type ResourceTypeKey = 'pdf' | 'slides' | 'notes' | 'link' | 'software';

export interface ResourceAttachment {
  id: string;
  nameBn: string;
  nameEn: string;
  kind: ResourceTypeKey;
  url: string;
  downloadUrl?: string;
  sizeLabel?: string;
}

export interface StudyResourceItem {
  id: string;
  subject: Exclude<ResourceSubjectKey, 'all'>;
  resourceType: ResourceTypeKey;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  url: string;
  downloadUrl?: string;
  fileName?: string;
  fileSizeLabel?: string;
  attachments?: ResourceAttachment[];
  sortOrder: number;
  published: boolean;
  authorUid?: string;
  createdAt?: unknown;
}

export type ContactTopicKey = 'general' | 'student' | 'collaboration' | 'other';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  topic?: ContactTopicKey;
  subject: string;
  message: string;
  read: boolean;
  createdAtLabel: string;
}

export interface ContactFormInput {
  name: string;
  email: string;
  topic?: ContactTopicKey;
  subject: string;
  message: string;
}

export interface ContactValidationErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export interface SearchResultItem {
  id: string;
  type: 'post' | 'gallery' | 'video' | 'article' | 'milestone' | 'faq' | 'guide' | 'resource';
  title: string;
  snippet: string;
  categoryLabel: string;
  dateLabel: string;
}

export type LikeTargetType = 'post' | 'gallery' | 'video' | 'article';

export interface SiteSettingsDoc {
  locationPromptEnabled: boolean;
  noticeEnabled: boolean;
  noticeTitleBn: string;
  noticeTitleEn: string;
  noticeBodyBn: string;
  noticeBodyEn: string;
  noticeCtaLabelBn: string;
  noticeCtaLabelEn: string;
  noticeCtaUrl: string;
  updatedAt?: unknown;
}

export interface VisitorLocationItem {
  id: string;
  lat: number;
  lng: number;
  accuracy: number;
  regionCode: 'BD' | 'INTL';
  deviceType: 'mobile' | 'desktop';
  language: Language;
  userAgentShort: string;
  pagePath: string;
  createdAtLabel: string;
  createdAtMs?: number;
}
