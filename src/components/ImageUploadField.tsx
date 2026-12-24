import { useEffect, useRef, useState, type DragEvent } from 'react';
import { Check, Code2, Copy, Crop, Trash2, Upload } from 'lucide-react';
import type { Language } from '../types/portfolio';
import {
  estimateDataUrlBytes,
  formatBytesLabel,
  isEncodedImageDataUrl,
} from '../utils/portfolioLogic';
import { SafeImage } from './SafeImage';
import { ImageResizeModal, type AspectPreset } from './ImageResizeModal';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  defaultAspect: AspectPreset;
  defaultWidth: number;
  lang: Language;
  previewShape?: 'circle' | 'rect';
  placeholder?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  defaultAspect,
  defaultWidth,
  lang,
  previewShape = 'rect',
  placeholder,
}: ImageUploadFieldProps) {
  const isEn = lang === 'en';
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [resizerOpen, setResizerOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingSrc, setPendingSrc] = useState<string | undefined>(undefined);
  const [copied, setCopied] = useState(false);

  const isEncoded = isEncodedImageDataUrl(value);
  const encodedSizeLabel = isEncoded ? formatBytesLabel(estimateDataUrlBytes(value)) : '';

  const openFileInResizer = (file: File | null | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    setPendingFile(file);
    setPendingSrc(undefined);
    setResizerOpen(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const openCurrentInResizer = () => {
    if (!value.trim()) return;
    setPendingFile(null);
    setPendingSrc(value.trim());
    setResizerOpen(true);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    openFileInResizer(e.dataTransfer.files?.[0]);
  };

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyCode = async () => {
    if (!value.trim()) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          {label}
        </label>
        {isEncoded && (
          <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            <Code2 className="h-3 w-3" aria-hidden="true" />
            {isEn ? `Encoded · ${encodedSizeLabel}` : `কোড সেভড · ${encodedSizeLabel}`}
          </span>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col gap-3 rounded-xl border border-dashed p-3 transition-colors sm:flex-row sm:items-center ${
          dragging
            ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30'
            : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-[#0A0D12]'
        }`}
      >
        <div
          className={`h-16 w-16 shrink-0 overflow-hidden border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-900 ${
            previewShape === 'circle' ? 'rounded-full' : 'rounded-lg'
          }`}
        >
          {value.trim() ? (
            <SafeImage
              src={value}
              alt={label}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[10px] text-slate-400">
              {isEn ? 'No Image' : 'ছবি নেই'}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => openFileInResizer(e.target.files?.[0])}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              {isEn ? 'Upload & Resize' : 'আপলোড ও রিসাইজ'}
            </button>
            {value.trim() && (
              <>
                <button
                  type="button"
                  onClick={openCurrentInResizer}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Crop className="h-3.5 w-3.5" aria-hidden="true" />
                  {isEn ? 'Crop' : 'ক্রপ'}
                </button>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? (isEn ? 'Copied' : 'কপি হয়েছে') : isEn ? 'Copy Code' : 'কোড কপি'}
                </button>
                <button
                  type="button"
                  onClick={() => onChange('')}
                  aria-label={isEn ? 'Clear image' : 'ছবি মুছুন'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 dark:border-slate-700 dark:hover:bg-red-950/40"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          <input
            type="text"
            value={isEncoded ? '' : value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              isEncoded
                ? isEn
                  ? `Stored as compact Base64 code (${encodedSizeLabel}). Paste a new URL to replace.`
                  : `কমপ্যাক্ট Base64 কোড হিসেবে সেভ আছে (${encodedSizeLabel})। নতুন লিংক দিলে পরিবর্তন হবে।`
                : placeholder || (isEn ? 'Or paste image URL / Base64 code...' : 'অথবা ছবির লিংক বা Base64 কোড পেস্ট করুন...')
            }
            className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#11161F] dark:text-slate-100"
          />
        </div>
      </div>

      <ImageResizeModal
        isOpen={resizerOpen}
        file={pendingFile}
        initialSrc={pendingSrc}
        defaultAspect={defaultAspect}
        defaultWidth={defaultWidth}
        lang={lang}
        onApply={(dataUrl) => onChange(dataUrl)}
        onClose={() => {
          setResizerOpen(false);
          setPendingFile(null);
          setPendingSrc(undefined);
        }}
      />
    </div>
  );
}
