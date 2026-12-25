import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Download,
  Eye,
  FileText,
  Link2,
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
  getResourceDownloadUrl,
  getResourcePreviewUrl,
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

export function ResourceViewerModal({
  resource,
  lang,
  bookmarked = false,
  onToggleBookmark,
  onClose,
  onToast,
}: ResourceViewerModalProps) {
  const isEn = lang === 'en';
  const [previewItem, setPreviewItem] = useState<ResourceAttachment | null>(null);
  const [blobPreviewUrl, setBlobPreviewUrl] = useState<string | null>(null);
  const [filterQuery, setFilterQuery] = useState('');

  useBodyScrollLock(Boolean(resource));

  // Reset preview page and filter when changing or closing resource
  useEffect(() => {
    setPreviewItem(null);
    setFilterQuery('');
  }, [resource?.id]);

  // Convert PDF data URLs to temporary Blob URLs for smooth inline viewing on desktop & mobile
  useEffect(() => {
    if (!previewItem || !isPdfDataUrl(previewItem.url)) {
      setBlobPreviewUrl(null);
      return;
    }
    const url = dataUrlToBlobUrl(previewItem.url);
    setBlobPreviewUrl(url);
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [previewItem]);

  // Esc returns from preview page to list view first, then closes modal
  useEffect(() => {
    if (!resource) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (previewItem) {
          setPreviewItem(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [resource, previewItem, onClose]);

  const items = useMemo<ResourceAttachment[]>(() => {
    if (!resource) return [];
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
  }, [resource]);

  if (!resource) return null;

  const title = pickLocalized(resource.titleBn, resource.titleEn, lang);
  const description = pickLocalized(resource.descriptionBn, resource.descriptionEn, lang);

  const handleDownload = (item: ResourceAttachment) => {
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
  };

  const previewMeta = previewItem ? getResourcePreviewUrl(previewItem.url) : null;
  const activeIframeSrc =
    previewItem && isPdfDataUrl(previewItem.url)
      ? blobPreviewUrl || ''
      : previewMeta?.previewUrl || '';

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
        className={`glass-modal animate-modal-in flex w-full flex-col overflow-hidden rounded-2xl ${
          previewItem ? 'h-[88vh] max-w-5xl' : 'max-h-[86vh] max-w-2xl'
        }`}
      >
        {/* Header */}
        <header className="flex shrink-0 items-start justify-between gap-2.5 border-b border-white/60 px-3.5 py-3 sm:gap-3 sm:px-6 sm:py-4 dark:border-white/10">
          <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
            {previewItem ? (
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label={isEn ? 'Back to resource list' : 'তালিকায় ফিরে যান'}
                className="btn-glass mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-800 dark:text-slate-100"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <span className="glass-row mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-900 dark:text-slate-100">
                <ResourceKindIcon kind={resource.resourceType} className="h-4 w-4" />
              </span>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-900 dark:text-slate-100">
                  {CATEGORY_LABELS.resourceType[previewItem ? previewItem.kind : resource.resourceType][lang]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{CATEGORY_LABELS.resourceSubject[resource.subject][lang]}</span>
                {previewItem?.sizeLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{previewItem.sizeLabel}</span>
                  </>
                )}
              </div>
              <h3 className="mt-0.5 w-full break-words text-base font-semibold leading-snug text-slate-900 sm:text-lg dark:text-slate-100">
                {previewItem ? pickLocalized(previewItem.nameBn, previewItem.nameEn, lang) : title}
              </h3>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {previewItem && (getResourceDownloadUrl(previewItem.url, previewItem.downloadUrl)) && (
              <button
                type="button"
                onClick={() => handleDownload(previewItem)}
                className="btn-glass-primary inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium sm:px-3.5"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{isEn ? 'Download' : 'ডাউনলোড'}</span>
              </button>
            )}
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
                const shareTargetUrl =
                  previewItem?.url && !isPdfDataUrl(previewItem.url)
                    ? previewItem.url
                    : buildShareUrl('resource', resource.id);
                const shareTitle = previewItem
                  ? pickLocalized(previewItem.nameBn, previewItem.nameEn, lang)
                  : title;
                const outcome = await shareOrCopyUrl(shareTitle, shareTargetUrl);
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

        {/* Body: List View vs In-Popup Preview Page */}
        {previewItem ? (
          <div className="flex min-h-0 flex-1 flex-col bg-white/30 dark:bg-black/30">
            {previewMeta?.embeddable && activeIframeSrc ? (
              <iframe
                src={activeIframeSrc}
                title={pickLocalized(previewItem.nameBn, previewItem.nameEn, lang)}
                className="min-h-0 w-full flex-1 border-0 bg-white dark:bg-[#0D1117]"
              />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
                <div className="glass-row flex h-12 w-12 items-center justify-center rounded-2xl text-slate-900 dark:text-slate-100">
                  <ResourceKindIcon kind={previewItem.kind} className="h-5 w-5" />
                </div>
                <div className="max-w-md space-y-1">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {pickLocalized(previewItem.nameBn, previewItem.nameEn, lang)}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {isEn
                      ? 'This link cannot be previewed inline inside the popup. Open it in a new tab or download it directly.'
                      : 'এই লিংকটি পপ-আপের ভেতরে সরাসরি প্রিভিউ করা যাচ্ছে না। নতুন ট্যাবে খুলুন অথবা সরাসরি ডাউনলোড করুন।'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {previewItem.url && !isPdfDataUrl(previewItem.url) && (
                    <a
                      href={previewItem.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-glass-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium sm:text-sm"
                    >
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      <span>{isEn ? 'Open Link' : 'নতুন ট্যাবে খুলুন'}</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDownload(previewItem)}
                    className="btn-glass inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium text-slate-900 sm:text-sm dark:text-slate-100"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{isEn ? 'Download' : 'ডাউনলোড'}</span>
                  </button>
                </div>
              </div>
            )}

            <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-white/60 bg-[#f4efe4]/55 px-4 py-2.5 text-xs text-slate-700 sm:px-6 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
              <span>
                {isEn
                  ? 'Mobile browsers may only show page 1 inline—open in a new tab or download for the full PDF.'
                  : 'মোবাইল ব্রাউজারে অনেক সময় শুধু প্রথম পৃষ্ঠা দেখায়—সম্পূর্ণ পিডিএফ দেখতে নতুন ট্যাবে খুলুন অথবা ডাউনলোড করুন।'}
              </span>
              {previewItem.url && !isPdfDataUrl(previewItem.url) && (
                <a
                  href={previewItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold no-underline text-slate-900 hover:text-black hover:no-underline dark:text-slate-100 dark:hover:text-white"
                >
                  <span>{isEn ? 'Open in new tab' : 'নতুন ট্যাবে খুলুন'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </footer>
          </div>
        ) : (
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
                  placeholder={isEn ? 'Search sub-resources...' : 'সাব-রিসোর্স খুঁজুন...'}
                  className="glass-input h-9 w-full rounded-xl pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none sm:text-sm dark:text-slate-100 dark:placeholder:text-slate-400 [&::-webkit-search-cancel-button]:hidden"
                />
              </div>
            )}

            {items.length === 0 ? (
              <div className="glass-row rounded-xl border-dashed p-6 text-center text-sm text-slate-600 dark:text-slate-400">
                {isEn
                  ? 'No file or download link has been attached yet.'
                  : 'এই রিসোর্সে এখনো কোনো ফাইল বা ডাউনলোড লিংক যুক্ত করা হয়নি।'}
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="glass-row rounded-xl border-dashed p-5 text-center text-xs text-slate-600 sm:text-sm dark:text-slate-400">
                {isEn ? 'No matching sub-resource found.' : 'মিলে এমন কোনো সাব-রিসোর্স পাওয়া যায়নি।'}
              </div>
            ) : (
              <div className="space-y-2">
                {visibleItems.map((item) => {
                  const name = pickLocalized(item.nameBn, item.nameEn, lang);
                  const canView = Boolean(item.url && item.kind !== 'software');
                  const canDownload =
                    Boolean(item.downloadUrl) ||
                    item.kind === 'software' ||
                    item.kind === 'pdf' ||
                    isPdfDataUrl(item.url) ||
                    isLikelyPdfUrl(item.url);

                  return (
                    <div
                      key={item.id}
                      className="glass-row flex flex-row items-center justify-between gap-2 rounded-xl px-2.5 py-2.5 sm:gap-3 sm:px-3.5 sm:py-3"
                    >
                      {/* Left side: Icon + Name & compact meta (same row) */}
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

                      {/* Right side: View & Download strictly on the SAME row */}
                      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                        {canView && (
                          <button
                            type="button"
                            onClick={() => setPreviewItem(item)}
                            className="btn-glass inline-flex h-8 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 text-[11px] font-medium text-slate-900 sm:h-9 sm:gap-1.5 sm:rounded-xl sm:px-3 sm:text-xs dark:text-slate-100"
                          >
                            <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{isEn ? 'View' : 'ভিউ'}</span>
                          </button>
                        )}
                        {canDownload && (
                          <button
                            type="button"
                            onClick={() => handleDownload(item)}
                            className="btn-glass-primary inline-flex h-8 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-[11px] font-medium sm:h-9 sm:gap-1.5 sm:rounded-xl sm:px-3.5 sm:text-xs"
                          >
                            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{isEn ? 'Download' : 'ডাউনলোড'}</span>
                          </button>
                        )}
                        {!canView && !canDownload && item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-glass-primary inline-flex h-8 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-[11px] font-medium sm:h-9 sm:gap-1.5 sm:rounded-xl sm:px-3.5 sm:text-xs"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{isEn ? 'Open' : 'খুলুন'}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
