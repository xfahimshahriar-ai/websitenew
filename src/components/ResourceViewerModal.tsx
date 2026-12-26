import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Download,
  FileText,
  Link2,
  Loader2,
  Package,
  Presentation,
  Search,
  Share2,
  X,
} from 'lucide-react';
import type {
  Language,
  ResourceAttachment,
  ResourceTypeKey,
  StudyResourceItem,
} from '../types/portfolio';
import {
  buildShareUrl,
  convertGoogleDriveToDirectDownloadUrl,
  getResourceDownloadUrl,
  isGoogleDriveFolderUrl,
  isLikelyPdfUrl,
  isPdfDataUrl,
  isSafeResourceUrl,
  pickLocalized,
  shareOrCopyUrl,
} from '../utils/portfolioLogic';
import { CATEGORY_LABELS } from '../i18n/copy';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { RichText } from './RichText';

interface ResourceViewerModalProps {
  resource: StudyResourceItem | null;
  lang: Language;
  bookmarked?: boolean;
  loading?: boolean;
  onToggleBookmark?: () => void;
  onClose: () => void;
  onToast?: (message: string) => void;
}

function ResourceKindIcon({ kind, className = 'h-4 w-4' }: { kind: ResourceTypeKey; className?: string }) {
  switch (kind) {
    case 'pdf':
      return <FileText className={className} aria-hidden="true" />;
    case 'software':
      return <Package className={className} aria-hidden="true" />;
    case 'slides':
      return <Presentation className={className} aria-hidden="true" />;
    case 'notes':
      return <BookOpen className={className} aria-hidden="true" />;
    default:
      return <Link2 className={className} aria-hidden="true" />;
  }
}

function dataUrlToBlobUrl(dataUrl: string): string | null {
  try {
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx === -1) return null;
    const base64 = dataUrl.slice(commaIdx + 1);
    const binary = window.atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: 'application/pdf' });
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

function ensureDownloadFilename(rawName: string, kind: ResourceTypeKey): string {
  const cleaned = rawName.trim().replace(/[\\/:*?"<>|]+/g, '-').slice(0, 120) || 'resource';
  if (kind === 'pdf' && !cleaned.toLowerCase().endsWith('.pdf')) {
    return `${cleaned}.pdf`;
  }
  return cleaned;
}

export function buildResourceFileList(resource: StudyResourceItem): ResourceAttachment[] {
  const list: ResourceAttachment[] = [];

  if (resource.url && isSafeResourceUrl(resource.url)) {
    const displayNameBn =
      resource.fileName?.trim() || resource.titleBn.trim() || resource.titleEn.trim();
    const displayNameEn =
      resource.fileName?.trim() || resource.titleEn.trim() || resource.titleBn.trim();
    list.push({
      id: `primary-${resource.id}`,
      nameBn: displayNameBn,
      nameEn: displayNameEn,
      kind: resource.resourceType,
      url: resource.url.trim(),
      downloadUrl: resource.downloadUrl?.trim() || undefined,
      sizeLabel: resource.fileSizeLabel?.trim() || undefined,
    });
  } else if (resource.downloadUrl && isSafeResourceUrl(resource.downloadUrl)) {
    const displayNameBn =
      resource.fileName?.trim() || resource.titleBn.trim() || resource.titleEn.trim();
    const displayNameEn =
      resource.fileName?.trim() || resource.titleEn.trim() || resource.titleBn.trim();
    list.push({
      id: `primary-dl-${resource.id}`,
      nameBn: displayNameBn,
      nameEn: displayNameEn,
      kind: resource.resourceType,
      url: '',
      downloadUrl: resource.downloadUrl.trim(),
      sizeLabel: resource.fileSizeLabel?.trim() || undefined,
    });
  }

  if (Array.isArray(resource.attachments)) {
    for (const att of resource.attachments) {
      if (!att) continue;
      const hasUrl = Boolean(att.url && isSafeResourceUrl(att.url));
      const hasDl = Boolean(att.downloadUrl && isSafeResourceUrl(att.downloadUrl));
      if (!hasUrl && !hasDl) continue;
      list.push({
        ...att,
        url: hasUrl ? att.url.trim() : '',
        downloadUrl: hasDl ? att.downloadUrl!.trim() : undefined,
      });
    }
  }

  return list;
}

export function isDownloadableResourceItem(item: ResourceAttachment): boolean {
  if (item.downloadUrl && isSafeResourceUrl(item.downloadUrl)) {
    if (isGoogleDriveFolderUrl(item.downloadUrl)) return false;
    return true;
  }
  if (!item.url || !isSafeResourceUrl(item.url)) return false;
  if (isGoogleDriveFolderUrl(item.url)) return false;
  if (convertGoogleDriveToDirectDownloadUrl(item.url)) return true;
  if (
    item.kind === 'pdf' ||
    item.kind === 'software' ||
    item.kind === 'slides' ||
    item.kind === 'notes'
  ) {
    return true;
  }
  return isPdfDataUrl(item.url) || isLikelyPdfUrl(item.url);
}

export function downloadResourceItem(item: ResourceAttachment, lang: Language): void {
  const rawDl = getResourceDownloadUrl(item.url, item.downloadUrl);
  if (!rawDl) return;
  const filename = ensureDownloadFilename(
    pickLocalized(item.nameBn, item.nameEn, lang),
    item.kind
  );

  if (isPdfDataUrl(rawDl)) {
    const tempBlob = dataUrlToBlobUrl(rawDl);
    if (!tempBlob) return;
    const a = document.createElement('a');
    a.href = tempBlob;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(tempBlob), 4000);
    return;
  }

  let isSameOriginOrLocal = rawDl.startsWith('blob:') || rawDl.startsWith('data:');
  if (!isSameOriginOrLocal) {
    try {
      const parsed = new URL(rawDl, window.location.origin);
      isSameOriginOrLocal = parsed.origin === window.location.origin;
    } catch {
      isSameOriginOrLocal = false;
    }
  }

  const a = document.createElement('a');
  a.href = rawDl;
  if (isSameOriginOrLocal) {
    a.download = filename;
  } else {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function ResourceViewerModal({
  resource,
  lang,
  bookmarked = false,
  loading = false,
  onToggleBookmark,
  onClose,
  onToast,
}: ResourceViewerModalProps) {
  const isEn = lang === 'en';
  const [filterQuery, setFilterQuery] = useState('');

  useBodyScrollLock(Boolean(resource));

  // Reset filter when changing or closing resource
  useEffect(() => {
    setFilterQuery('');
  }, [resource?.id]);

  // Esc closes modal cleanly
  useEffect(() => {
    if (!resource) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [resource, onClose]);

  const items = useMemo<ResourceAttachment[]>(() => {
    if (!resource) return [];
    return buildResourceFileList(resource);
  }, [resource]);

  if (!resource) return null;

  const title = pickLocalized(resource.titleBn, resource.titleEn, lang);
  const description = pickLocalized(resource.descriptionBn, resource.descriptionEn, lang);

  const normalizedFilter = filterQuery.trim().toLowerCase();
  const visibleItems = normalizedFilter
    ? items.filter((item) =>
        `${item.nameBn} ${item.nameEn} ${CATEGORY_LABELS.resourceType[item.kind].bn} ${CATEGORY_LABELS.resourceType[item.kind].en}`
          .toLowerCase()
          .includes(normalizedFilter)
      )
    : items;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/68 p-2.5 sm:p-5 md:bg-slate-950/58 md:backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-modal animate-modal-in flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl"
      >
        {/* Header */}
        <header className="flex shrink-0 items-start justify-between gap-2.5 border-b border-white/60 px-3.5 py-3 sm:gap-3 sm:px-6 sm:py-4 dark:border-white/10">
          <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
            <span className="glass-row mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-900 dark:text-slate-100">
              <ResourceKindIcon kind={resource.resourceType} className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-900 dark:text-slate-100">
                  {CATEGORY_LABELS.resourceType[resource.resourceType][lang]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{CATEGORY_LABELS.resourceSubject[resource.subject][lang]}</span>
              </div>
              <h3 className="mt-0.5 w-full break-words text-base font-semibold leading-snug text-slate-900 sm:text-lg dark:text-slate-100">
                {title}
              </h3>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {onToggleBookmark && (
              <button
                type="button"
                onClick={onToggleBookmark}
                aria-pressed={bookmarked}
                aria-label={
                  bookmarked
                    ? isEn
                      ? 'Remove bookmark'
                      : 'সংরক্ষণ সরান'
                    : isEn
                      ? 'Save resource'
                      : 'রিসোর্স সংরক্ষণ করুন'
                }
                title={
                  bookmarked
                    ? isEn
                      ? 'Saved'
                      : 'সংরক্ষিত'
                    : isEn
                      ? 'Save'
                      : 'সংরক্ষণ'
                }
                className={`${
                  bookmarked
                    ? 'btn-glass-tab-active'
                    : 'btn-glass text-slate-700 hover:text-black dark:text-slate-300 dark:hover:text-white'
                } flex h-9 w-9 shrink-0 items-center justify-center rounded-xl`}
              >
                <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`} aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                // Always share the resource page link so recipients see all files inside this resource
                const shareTargetUrl = buildShareUrl('resource', resource.id);
                const outcome = await shareOrCopyUrl(title, shareTargetUrl);
                if (outcome === 'copied') {
                  onToast?.(isEn ? 'Link copied' : 'লিংক কপি হয়েছে');
                }
              }}
              aria-label={isEn ? 'Share resource' : 'রিসোর্স শেয়ার করুন'}
              title={isEn ? 'Share resource' : 'রিসোর্স শেয়ার করুন'}
              className="btn-glass flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:text-black dark:text-slate-300 dark:hover:text-white"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? 'Close popup' : 'পপ-আপ বন্ধ করুন'}
              className="btn-glass flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:text-black dark:text-slate-300 dark:hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Body: Complete File List with Direct Download */}
        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3.5 sm:px-6 sm:py-5">
          {description && (
            <p className="mb-3.5 text-sm leading-[1.72] text-slate-700 dark:text-slate-300">
              <RichText text={description} preserveNewlines />
            </p>
          )}

          {items.length > 6 && (
            <div className="relative mb-3">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder={isEn ? 'Search files...' : 'ফাইল খুঁজুন...'}
                className="glass-input h-9 w-full rounded-xl pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none sm:text-sm dark:text-slate-100 dark:placeholder:text-slate-400 [&::-webkit-search-cancel-button]:hidden"
              />
            </div>
          )}

          {items.length === 0 && loading ? (
            <div className="glass-row flex items-center justify-center gap-2 rounded-xl border-dashed p-6 text-center text-sm text-slate-600 dark:text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{isEn ? 'Loading files...' : 'ফাইল লোড হচ্ছে...'}</span>
            </div>
          ) : items.length === 0 ? (
            <div className="glass-row rounded-xl border-dashed p-6 text-center text-sm text-slate-600 dark:text-slate-400">
              {isEn
                ? 'No file or download link has been attached yet.'
                : 'এই রিসোর্সে এখনো কোনো ফাইল বা ডাউনলোড লিংক যুক্ত করা হয়নি।'}
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="glass-row rounded-xl border-dashed p-5 text-center text-xs text-slate-600 sm:text-sm dark:text-slate-400">
              {isEn ? 'No matching file found.' : 'মিলে এমন কোনো ফাইল পাওয়া যায়নি।'}
            </div>
          ) : (
            <div className="space-y-2">
              {visibleItems.map((item) => {
                const name = pickLocalized(item.nameBn, item.nameEn, lang);
                const canDownload = isDownloadableResourceItem(item);

                return (
                  <div
                    key={item.id}
                    className="glass-row flex flex-row items-center justify-between gap-2 rounded-xl px-2.5 py-2.5 sm:gap-3 sm:px-3.5 sm:py-3"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                      <span className="glass-row flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-900 sm:h-9 sm:w-9 sm:rounded-xl dark:text-slate-100">
                        <ResourceKindIcon kind={item.kind} className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          title={name}
                          className="line-clamp-2 break-words text-[13px] font-semibold leading-snug text-slate-900 sm:truncate sm:text-[14.5px] dark:text-slate-100"
                        >
                          {name}
                        </p>
                        <div className="mt-0.5 flex items-center gap-1.5 overflow-hidden text-[10.5px] text-slate-600 sm:text-xs dark:text-slate-400">
                          <span className="shrink-0">{CATEGORY_LABELS.resourceType[item.kind][lang]}</span>
                          {isPdfDataUrl(item.url) && (
                            <>
                              <span aria-hidden="true" className="shrink-0">·</span>
                              <span className="truncate">{isEn ? 'Uploaded' : 'আপলোডকৃত'}</span>
                            </>
                          )}
                          {item.sizeLabel && (
                            <>
                              <span aria-hidden="true" className="shrink-0">·</span>
                              <span className="shrink-0 tabular-nums">{item.sizeLabel}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                      {canDownload ? (
                        <button
                          type="button"
                          onClick={() => downloadResourceItem(item, lang)}
                          className="btn-glass-primary inline-flex h-8 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-[11px] font-medium sm:h-9 sm:gap-1.5 sm:rounded-xl sm:px-3.5 sm:text-xs"
                        >
                          <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{isEn ? 'Download' : 'ডাউনলোড'}</span>
                        </button>
                      ) : item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-glass-primary inline-flex h-8 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-[11px] font-medium sm:h-9 sm:gap-1.5 sm:rounded-xl sm:px-3.5 sm:text-xs"
                        >
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{isEn ? 'Open' : 'খুলুন'}</span>
                        </a>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
