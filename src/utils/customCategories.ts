import type { SiteTextsDoc } from '../data/siteTexts';
import { CATEGORY_LABELS } from '../i18n/copy';
import type {
  ArticleCategoryKey,
  GalleryCategoryKey,
  Language,
  PostCategoryKey,
  VideoCategoryKey,
} from '../types/portfolio';

export type CustomizableSection = 'post' | 'gallery' | 'video' | 'article';

export type BaseCategoryKeyMap = {
  post: Exclude<PostCategoryKey, 'all'>;
  gallery: Exclude<GalleryCategoryKey, 'all'>;
  video: Exclude<VideoCategoryKey, 'all'>;
  article: Exclude<ArticleCategoryKey, 'all'>;
};

export interface CustomCategoryEntry {
  id: string;
  bn: string;
  en: string;
}

export interface CustomCategoriesConfig {
  renamed: Partial<Record<CustomizableSection, Record<string, { bn?: string; en?: string }>>>;
  custom: Partial<Record<CustomizableSection, CustomCategoryEntry[]>>;
  hidden: Partial<Record<CustomizableSection, string[]>>;
}

export type CustomTagAssignments = Partial<Record<CustomizableSection, Record<string, string>>>;

export interface ResolvedCategoryOption {
  id: string;
  label: string;
  labelBn: string;
  labelEn: string;
  isCustom: boolean;
  isHidden: boolean;
  isRenamed: boolean;
}

export const CUSTOMIZABLE_SECTIONS: CustomizableSection[] = [
  'post',
  'gallery',
  'video',
  'article',
];

export const DEFAULT_SECTION_CATEGORIES: {
  [K in CustomizableSection]: BaseCategoryKeyMap[K][];
} = {
  post: ['dental', 'tech', 'personal'],
  gallery: ['campus', 'clinical', 'city', 'design'],
  video: ['dental', 'tutorial', 'vlog'],
  article: ['dentistry', 'health', 'thoughts'],
};

const MAX_LABEL_LEN = 48;
const MAX_CUSTOM_PER_SECTION = 24;

function cleanLabel(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, MAX_LABEL_LEN);
}

function isValidSection(value: string): value is CustomizableSection {
  return (
    value === 'post' ||
    value === 'gallery' ||
    value === 'video' ||
    value === 'article'
  );
}

function getDefaultLabel(
  section: CustomizableSection,
  key: string
): { bn: string; en: string } {
  const table = CATEGORY_LABELS[section] as Record<string, { bn: string; en: string }>;
  return table[key] ?? { bn: key, en: key };
}

export function createEmptyCustomCategoriesConfig(): CustomCategoriesConfig {
  return {
    renamed: {},
    custom: {},
    hidden: {},
  };
}

export function parseCustomCategoriesConfig(siteTexts?: SiteTextsDoc): CustomCategoriesConfig {
  const raw = siteTexts?.bn?.customCategoriesJson ?? siteTexts?.en?.customCategoriesJson;
  if (!raw || typeof raw !== 'string') return createEmptyCustomCategoriesConfig();
  try {
    const parsed = JSON.parse(raw) as Partial<CustomCategoriesConfig>;
    const out = createEmptyCustomCategoriesConfig();
    if (parsed && typeof parsed === 'object') {
      if (parsed.renamed && typeof parsed.renamed === 'object') {
        for (const [sec, map] of Object.entries(parsed.renamed)) {
          if (!isValidSection(sec) || !map || typeof map !== 'object') continue;
          const validDefaults = new Set<string>(['all', ...DEFAULT_SECTION_CATEGORIES[sec]]);
          const sectionRenamed: Record<string, { bn?: string; en?: string }> = {};
          for (const [key, val] of Object.entries(map)) {
            if (!validDefaults.has(key) || !val || typeof val !== 'object') continue;
            const bn = cleanLabel((val as { bn?: unknown }).bn);
            const en = cleanLabel((val as { en?: unknown }).en);
            if (bn || en) {
              sectionRenamed[key] = {
                ...(bn ? { bn } : {}),
                ...(en ? { en } : {}),
              };
            }
          }
          if (Object.keys(sectionRenamed).length > 0) {
            out.renamed[sec] = sectionRenamed;
          }
        }
      }

      if (parsed.custom && typeof parsed.custom === 'object') {
        for (const [sec, list] of Object.entries(parsed.custom)) {
          if (!isValidSection(sec) || !Array.isArray(list)) continue;
          const validDefaults = new Set<string>(['all', ...DEFAULT_SECTION_CATEGORIES[sec]]);
          const seen = new Set<string>();
          const sectionCustom: CustomCategoryEntry[] = [];
          for (const entry of list) {
            if (!entry || typeof entry !== 'object') continue;
            const rawId = typeof entry.id === 'string' ? entry.id.trim() : '';
            if (
              !rawId ||
              !/^[a-z0-9_-]{2,40}$/i.test(rawId) ||
              validDefaults.has(rawId) ||
              seen.has(rawId)
            ) {
              continue;
            }
            const bn = cleanLabel(entry.bn) || cleanLabel(entry.en);
            const en = cleanLabel(entry.en) || cleanLabel(entry.bn);
            if (!bn && !en) continue;
            seen.add(rawId);
            sectionCustom.push({ id: rawId, bn, en });
            if (sectionCustom.length >= MAX_CUSTOM_PER_SECTION) break;
          }
          if (sectionCustom.length > 0) {
            out.custom[sec] = sectionCustom;
          }
        }
      }

      if (parsed.hidden && typeof parsed.hidden === 'object') {
        for (const [sec, list] of Object.entries(parsed.hidden)) {
          if (!isValidSection(sec) || !Array.isArray(list)) continue;
          const validDefaults = new Set<string>(DEFAULT_SECTION_CATEGORIES[sec]);
          const sectionHidden = list.filter(
            (key): key is string => typeof key === 'string' && validDefaults.has(key)
          );
          if (sectionHidden.length > 0) {
            out.hidden[sec] = Array.from(new Set(sectionHidden));
          }
        }
      }
    }
    return out;
  } catch {
    return createEmptyCustomCategoriesConfig();
  }
}

export function serializeCustomCategoriesConfig(config: CustomCategoriesConfig): string {
  const cleaned: CustomCategoriesConfig = createEmptyCustomCategoriesConfig();
  for (const sec of CUSTOMIZABLE_SECTIONS) {
    const ren = config.renamed[sec];
    if (ren && Object.keys(ren).length > 0) cleaned.renamed[sec] = ren;
    const cus = config.custom[sec];
    if (cus && cus.length > 0) cleaned.custom[sec] = cus;
    const hid = config.hidden[sec];
    if (hid && hid.length > 0) cleaned.hidden[sec] = hid;
  }
  const hasAny =
    Object.keys(cleaned.renamed).length > 0 ||
    Object.keys(cleaned.custom).length > 0 ||
    Object.keys(cleaned.hidden).length > 0;
  return hasAny ? JSON.stringify(cleaned) : '';
}

export function parseCustomTagMap(siteTexts?: SiteTextsDoc): CustomTagAssignments {
  const raw = siteTexts?.bn?.customTagMapJson ?? siteTexts?.en?.customTagMapJson;
  if (!raw || typeof raw !== 'string') return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: CustomTagAssignments = {};
    if (!parsed || typeof parsed !== 'object') return out;
    for (const [sec, map] of Object.entries(parsed)) {
      if (!isValidSection(sec) || !map || typeof map !== 'object') continue;
      const sectionMap: Record<string, string> = {};
      for (const [itemId, tagId] of Object.entries(map as Record<string, unknown>)) {
        if (
          typeof itemId === 'string' &&
          itemId.trim() &&
          typeof tagId === 'string' &&
          /^[a-z0-9_-]{2,40}$/i.test(tagId.trim())
        ) {
          sectionMap[itemId.trim()] = tagId.trim();
        }
      }
      if (Object.keys(sectionMap).length > 0) {
        out[sec] = sectionMap;
      }
    }
    return out;
  } catch {
    return {};
  }
}

let cachedConfigRaw: string | undefined;
let cachedConfigVal: CustomCategoriesConfig = createEmptyCustomCategoriesConfig();
let cachedTagMapRaw: string | undefined;
let cachedTagMapVal: CustomTagAssignments = {};

function getCachedConfig(siteTexts?: SiteTextsDoc): CustomCategoriesConfig {
  const raw = siteTexts?.bn?.customCategoriesJson ?? siteTexts?.en?.customCategoriesJson;
  if (raw === cachedConfigRaw) return cachedConfigVal;
  cachedConfigRaw = raw;
  cachedConfigVal = parseCustomCategoriesConfig(siteTexts);
  return cachedConfigVal;
}

function getCachedTagMap(siteTexts?: SiteTextsDoc): CustomTagAssignments {
  const raw = siteTexts?.bn?.customTagMapJson ?? siteTexts?.en?.customTagMapJson;
  if (raw === cachedTagMapRaw) return cachedTagMapVal;
  cachedTagMapRaw = raw;
  cachedTagMapVal = parseCustomTagMap(siteTexts);
  return cachedTagMapVal;
}

export function serializeCustomTagMap(map: CustomTagAssignments): string {
  const cleaned: CustomTagAssignments = {};
  for (const sec of CUSTOMIZABLE_SECTIONS) {
    const entry = map[sec];
    if (entry && Object.keys(entry).length > 0) {
      cleaned[sec] = entry;
    }
  }
  return Object.keys(cleaned).length > 0 ? JSON.stringify(cleaned) : '';
}

export function withUpdatedCategoriesConfig(
  siteTexts: SiteTextsDoc,
  config: CustomCategoriesConfig
): SiteTextsDoc {
  const json = serializeCustomCategoriesConfig(config);
  const nextBn = { ...siteTexts.bn };
  if (json) {
    nextBn.customCategoriesJson = json;
  } else {
    delete nextBn.customCategoriesJson;
  }
  return {
    bn: nextBn,
    en: { ...siteTexts.en },
  };
}

export function withUpdatedTagMap(
  siteTexts: SiteTextsDoc,
  map: CustomTagAssignments
): SiteTextsDoc {
  const json = serializeCustomTagMap(map);
  const nextBn = { ...siteTexts.bn };
  if (json) {
    nextBn.customTagMapJson = json;
  } else {
    delete nextBn.customTagMapJson;
  }
  return {
    bn: nextBn,
    en: { ...siteTexts.en },
  };
}

export function slugifyCustomTagId(
  rawLabel: string,
  existingIds?: Set<string>
): string {
  const ascii = rawLabel
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 22);

  let base = ascii ? `custom-${ascii}` : '';
  if (!base) {
    let hash = 0;
    for (let i = 0; i < rawLabel.length; i += 1) {
      hash = (hash * 31 + rawLabel.charCodeAt(i)) >>> 0;
    }
    base = `custom-${hash.toString(36).slice(0, 8) || 'tag'}`;
  }

  let candidate = base;
  let counter = 2;
  while (existingIds?.has(candidate)) {
    candidate = `${base.slice(0, 30)}-${counter}`;
    counter += 1;
  }
  return candidate;
}

export function getAllCategoryLabel(
  section: CustomizableSection,
  siteTexts: SiteTextsDoc | undefined,
  lang: Language
): string {
  const config = getCachedConfig(siteTexts);
  const renamed = config.renamed[section]?.all;
  const defaults = getDefaultLabel(section, 'all');
  if (lang === 'en') {
    return renamed?.en || renamed?.bn || defaults.en;
  }
  return renamed?.bn || renamed?.en || defaults.bn;
}

export function getAllCategoryLabelsRaw(
  section: CustomizableSection,
  siteTexts?: SiteTextsDoc
): { bn: string; en: string; isRenamed: boolean } {
  const config = getCachedConfig(siteTexts);
  const renamed = config.renamed[section]?.all;
  const defaults = getDefaultLabel(section, 'all');
  return {
    bn: renamed?.bn || defaults.bn,
    en: renamed?.en || defaults.en,
    isRenamed: Boolean(renamed?.bn || renamed?.en),
  };
}

export function getSectionCategoryOptions(
  section: CustomizableSection,
  siteTexts: SiteTextsDoc | undefined,
  lang: Language,
  options?: { includeHidden?: boolean }
): ResolvedCategoryOption[] {
  const config = getCachedConfig(siteTexts);
  const renamedMap = config.renamed[section] ?? {};
  const hiddenSet = new Set(config.hidden[section] ?? []);
  const customList = config.custom[section] ?? [];

  const result: ResolvedCategoryOption[] = [];

  for (const key of DEFAULT_SECTION_CATEGORIES[section]) {
    const isHidden = hiddenSet.has(key);
    if (isHidden && !options?.includeHidden) continue;
    const defaults = getDefaultLabel(section, key);
    const ren = renamedMap[key];
    const labelBn = ren?.bn || defaults.bn;
    const labelEn = ren?.en || defaults.en;
    result.push({
      id: key,
      label: lang === 'en' ? labelEn : labelBn,
      labelBn,
      labelEn,
      isCustom: false,
      isHidden,
      isRenamed: Boolean(ren?.bn || ren?.en),
    });
  }

  for (const entry of customList) {
    const labelBn = entry.bn || entry.en;
    const labelEn = entry.en || entry.bn;
    result.push({
      id: entry.id,
      label: lang === 'en' ? labelEn : labelBn,
      labelBn,
      labelEn,
      isCustom: true,
      isHidden: false,
      isRenamed: false,
    });
  }

  return result;
}

export function resolveItemCategoryId(
  section: CustomizableSection,
  itemId: string,
  fallbackCategory: string,
  siteTexts?: SiteTextsDoc
): string {
  const tagMap = getCachedTagMap(siteTexts);
  const assigned = tagMap[section]?.[itemId];
  if (!assigned) return fallbackCategory;
  const config = getCachedConfig(siteTexts);
  const defaultKeys = new Set<string>(DEFAULT_SECTION_CATEGORIES[section]);
  if (defaultKeys.has(assigned)) return assigned;
  const customMatch = (config.custom[section] ?? []).some((c) => c.id === assigned);
  return customMatch ? assigned : fallbackCategory;
}

export function resolveItemCategoryLabel(
  section: CustomizableSection,
  itemId: string,
  fallbackCategory: string,
  siteTexts: SiteTextsDoc | undefined,
  lang: Language
): string {
  const activeId = resolveItemCategoryId(section, itemId, fallbackCategory, siteTexts);
  const options = getSectionCategoryOptions(section, siteTexts, lang, { includeHidden: true });
  const matched = options.find((opt) => opt.id === activeId);
  if (matched) return matched.label;
  const defaults = getDefaultLabel(section, fallbackCategory);
  return lang === 'en' ? defaults.en : defaults.bn;
}

export function toSafeFirestoreCategory<K extends CustomizableSection>(
  section: K,
  tagId: string
): BaseCategoryKeyMap[K] {
  const validDefaults = DEFAULT_SECTION_CATEGORIES[section] as string[];
  if (validDefaults.includes(tagId)) {
    return tagId as BaseCategoryKeyMap[K];
  }
  return DEFAULT_SECTION_CATEGORIES[section][0];
}

export function applyCustomTagAssignment(
  siteTexts: SiteTextsDoc,
  section: CustomizableSection,
  itemId: string,
  tagId: string
): { nextSiteTexts: SiteTextsDoc; changed: boolean } {
  const tagMap = parseCustomTagMap(siteTexts);
  const sectionMap = { ...(tagMap[section] ?? {}) };
  const isDefault = (DEFAULT_SECTION_CATEGORIES[section] as string[]).includes(tagId);
  const previous = sectionMap[itemId];

  if (isDefault) {
    if (previous === undefined) {
      return { nextSiteTexts: siteTexts, changed: false };
    }
    delete sectionMap[itemId];
  } else {
    if (previous === tagId) {
      return { nextSiteTexts: siteTexts, changed: false };
    }
    sectionMap[itemId] = tagId;
  }

  const nextMap: CustomTagAssignments = {
    ...tagMap,
    [section]: sectionMap,
  };
  return {
    nextSiteTexts: withUpdatedTagMap(siteTexts, nextMap),
    changed: true,
  };
}

export function removeItemTagAssignment(
  siteTexts: SiteTextsDoc,
  section: CustomizableSection,
  itemId: string
): { nextSiteTexts: SiteTextsDoc; changed: boolean } {
  const tagMap = parseCustomTagMap(siteTexts);
  const sectionMap = tagMap[section];
  if (!sectionMap || !(itemId in sectionMap)) {
    return { nextSiteTexts: siteTexts, changed: false };
  }
  const nextSectionMap = { ...sectionMap };
  delete nextSectionMap[itemId];
  return {
    nextSiteTexts: withUpdatedTagMap(siteTexts, {
      ...tagMap,
      [section]: nextSectionMap,
    }),
    changed: true,
  };
}

export function addCustomCategory(
  siteTexts: SiteTextsDoc,
  section: CustomizableSection,
  rawLabelBn: string,
  rawLabelEn: string
): { nextSiteTexts: SiteTextsDoc; created: CustomCategoryEntry } | null {
  const bn = cleanLabel(rawLabelBn) || cleanLabel(rawLabelEn);
  const en = cleanLabel(rawLabelEn) || cleanLabel(rawLabelBn);
  if (!bn && !en) return null;

  const config = parseCustomCategoriesConfig(siteTexts);
  const existingCustom = [...(config.custom[section] ?? [])];
  if (existingCustom.length >= MAX_CUSTOM_PER_SECTION) return null;

  const existingIds = new Set<string>([
    'all',
    ...DEFAULT_SECTION_CATEGORIES[section],
    ...existingCustom.map((c) => c.id),
  ]);
  const id = slugifyCustomTagId(en || bn, existingIds);
  const created: CustomCategoryEntry = { id, bn, en };
  const nextConfig: CustomCategoriesConfig = {
    ...config,
    custom: {
      ...config.custom,
      [section]: [...existingCustom, created],
    },
  };
  return {
    nextSiteTexts: withUpdatedCategoriesConfig(siteTexts, nextConfig),
    created,
  };
}

export function updateCustomCategory(
  siteTexts: SiteTextsDoc,
  section: CustomizableSection,
  tagId: string,
  rawLabelBn: string,
  rawLabelEn: string
): SiteTextsDoc {
  const config = parseCustomCategoriesConfig(siteTexts);
  const existing = config.custom[section] ?? [];
  const nextList = existing.map((entry) => {
    if (entry.id !== tagId) return entry;
    const bn = cleanLabel(rawLabelBn);
    const en = cleanLabel(rawLabelEn);
    return {
      ...entry,
      bn: bn || entry.bn,
      en: en || entry.en,
    };
  });
  return withUpdatedCategoriesConfig(siteTexts, {
    ...config,
    custom: {
      ...config.custom,
      [section]: nextList,
    },
  });
}

export function deleteCustomCategory(
  siteTexts: SiteTextsDoc,
  section: CustomizableSection,
  tagId: string
): SiteTextsDoc {
  const config = parseCustomCategoriesConfig(siteTexts);
  const nextList = (config.custom[section] ?? []).filter((entry) => entry.id !== tagId);
  let nextSiteTexts = withUpdatedCategoriesConfig(siteTexts, {
    ...config,
    custom: {
      ...config.custom,
      [section]: nextList,
    },
  });

  const tagMap = parseCustomTagMap(nextSiteTexts);
  const sectionMap = tagMap[section];
  if (sectionMap) {
    let touched = false;
    const cleanedSectionMap: Record<string, string> = {};
    for (const [itemId, assignedTag] of Object.entries(sectionMap)) {
      if (assignedTag === tagId) {
        touched = true;
      } else {
        cleanedSectionMap[itemId] = assignedTag;
      }
    }
    if (touched) {
      nextSiteTexts = withUpdatedTagMap(nextSiteTexts, {
        ...tagMap,
        [section]: cleanedSectionMap,
      });
    }
  }
  return nextSiteTexts;
}

export function renameDefaultCategory(
  siteTexts: SiteTextsDoc,
  section: CustomizableSection,
  key: string,
  rawLabelBn: string,
  rawLabelEn: string
): SiteTextsDoc {
  const config = parseCustomCategoriesConfig(siteTexts);
  const defaults = getDefaultLabel(section, key);
  const bn = cleanLabel(rawLabelBn);
  const en = cleanLabel(rawLabelEn);
  const sectionRenamed = { ...(config.renamed[section] ?? {}) };

  const entry: { bn?: string; en?: string } = {};
  if (bn && bn !== defaults.bn) entry.bn = bn;
  if (en && en !== defaults.en) entry.en = en;

  if (entry.bn || entry.en) {
    sectionRenamed[key] = entry;
  } else {
    delete sectionRenamed[key];
  }

  return withUpdatedCategoriesConfig(siteTexts, {
    ...config,
    renamed: {
      ...config.renamed,
      [section]: sectionRenamed,
    },
  });
}

export function resetDefaultCategory(
  siteTexts: SiteTextsDoc,
  section: CustomizableSection,
  key: string
): SiteTextsDoc {
  const config = parseCustomCategoriesConfig(siteTexts);
  const sectionRenamed = { ...(config.renamed[section] ?? {}) };
  delete sectionRenamed[key];
  const sectionHidden = (config.hidden[section] ?? []).filter((k) => k !== key);
  return withUpdatedCategoriesConfig(siteTexts, {
    ...config,
    renamed: {
      ...config.renamed,
      [section]: sectionRenamed,
    },
    hidden: {
      ...config.hidden,
      [section]: sectionHidden,
    },
  });
}

export function toggleHideDefaultCategory(
  siteTexts: SiteTextsDoc,
  section: CustomizableSection,
  key: string
): SiteTextsDoc {
  const config = parseCustomCategoriesConfig(siteTexts);
  const currentHidden = new Set(config.hidden[section] ?? []);
  if (currentHidden.has(key)) {
    currentHidden.delete(key);
  } else {
    const totalVisibleDefaults = DEFAULT_SECTION_CATEGORIES[section].filter(
      (k) => !currentHidden.has(k)
    ).length;
    const customCount = (config.custom[section] ?? []).length;
    // Keep at least 1 visible category overall
    if (totalVisibleDefaults + customCount <= 1) {
      return siteTexts;
    }
    currentHidden.add(key);
  }
  return withUpdatedCategoriesConfig(siteTexts, {
    ...config,
    hidden: {
      ...config.hidden,
      [section]: Array.from(currentHidden),
    },
  });
}

export function preserveCustomCategoryKeys(
  previous: SiteTextsDoc,
  next: SiteTextsDoc
): SiteTextsDoc {
  const nextBn = { ...next.bn };
  if (previous.bn.customCategoriesJson) {
    nextBn.customCategoriesJson = previous.bn.customCategoriesJson;
  }
  if (previous.bn.customTagMapJson) {
    nextBn.customTagMapJson = previous.bn.customTagMapJson;
  }
  return {
    bn: nextBn,
    en: { ...next.en },
  };
}

export function materializeDefaultCategoriesInSiteTexts(
  siteTexts: SiteTextsDoc
): SiteTextsDoc {
  const config = parseCustomCategoriesConfig(siteTexts);
  const nextRenamed: CustomCategoriesConfig['renamed'] = { ...config.renamed };

  for (const sec of CUSTOMIZABLE_SECTIONS) {
    const existingSec = { ...(config.renamed[sec] ?? {}) };
    const keys = ['all', ...DEFAULT_SECTION_CATEGORIES[sec]];
    for (const key of keys) {
      const defaults = getDefaultLabel(sec, key);
      const current = existingSec[key];
      existingSec[key] = {
        bn: current?.bn?.trim() || defaults.bn,
        en: current?.en?.trim() || defaults.en,
      };
    }
    nextRenamed[sec] = existingSec;
  }

  return withUpdatedCategoriesConfig(siteTexts, {
    ...config,
    renamed: nextRenamed,
  });
}
