import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import {
  Check,
  Code2,
  Copy,
  Crop,
  Loader2,
  Minimize2,
  RotateCcw,
  X,
  ZoomIn,
} from 'lucide-react';
import type { Language } from '../types/portfolio';
import {
  MAX_ENCODED_IMAGE_CHARS,
  computeCropRect,
  estimateDataUrlBytes,
  formatBytesLabel,
} from '../utils/portfolioLogic';

export type AspectPreset = '1:1' | '16:9' | '4:3' | '3:2' | 'free';
type OutputFormat = 'image/webp' | 'image/jpeg';

interface ImageResizeModalProps {
  isOpen: boolean;
  file: File | null;
  initialSrc?: string;
  defaultAspect: AspectPreset;
  defaultWidth: number;
  lang: Language;
  onApply: (dataUrl: string) => void;
  onClose: () => void;
}

const ASPECT_OPTIONS: { id: AspectPreset; label: string; ratio: number | null }[] = [
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '3:2', label: '3:2', ratio: 3 / 2 },
  { id: 'free', label: 'Free', ratio: null },
];

export function ImageResizeModal({
  isOpen,
  file,
  initialSrc,
  defaultAspect,
  defaultWidth,
  lang,
  onApply,
  onClose,
}: ImageResizeModalProps) {
  const isEn = lang === 'en';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStateRef = useRef<{ startX: number; startY: number; ox: number; oy: number } | null>(null);

  const [sourceUrl, setSourceUrl] = useState<string>('');
  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [aspect, setAspect] = useState<AspectPreset>(defaultAspect);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [outputWidth, setOutputWidth] = useState(defaultWidth);
  const [quality, setQuality] = useState(82);
  const [format, setFormat] = useState<OutputFormat>('image/webp');

  const [encodedUrl, setEncodedUrl] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [outDims, setOutDims] = useState({ w: 0, h: 0 });

  useEffect(() => {
    if (!isOpen) return;
    setAspect(defaultAspect);
    setOutputWidth(defaultWidth);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setQuality(82);
    setFormat('image/webp');
    setShowCode(false);
    setCopiedCode(false);
    setLoadError('');
    setEncodedUrl('');
    setLoadedImage(null);

    if (file) {
      setLoading(true);
      const reader = new FileReader();
      reader.onload = () => {
        setSourceUrl(typeof reader.result === 'string' ? reader.result : '');
      };
      reader.onerror = () => {
        setLoading(false);
        setLoadError(
          isEn ? 'Could not read the selected image file.' : 'নির্বাচিত ইমেজ ফাইলটি পড়া যায়নি।'
        );
      };
      reader.readAsDataURL(file);
    } else if (initialSrc) {
      setLoading(true);
      setSourceUrl(initialSrc);
    } else {
      setSourceUrl('');
    }
  }, [isOpen, file, initialSrc, defaultAspect, defaultWidth, isEn]);

  useEffect(() => {
    if (!isOpen || !sourceUrl) return;
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      setLoadedImage(img);
      setLoading(false);
      setLoadError('');
    };
    img.onerror = () => {
      if (cancelled) return;
      setLoadedImage(null);
      setLoading(false);
      setLoadError(
        isEn
          ? 'Unable to load this image for editing. Try uploading directly from your device.'
          : 'এই ছবিটি এডিটের জন্য লোড করা যায়নি। সরাসরি ডিভাইস থেকে আপলোড করে চেষ্টা করুন।'
      );
    };
    img.src = sourceUrl;
    return () => {
      cancelled = true;
    };
  }, [isOpen, sourceUrl, isEn]);

  const activeRatio = useMemo(() => {
    const found = ASPECT_OPTIONS.find((o) => o.id === aspect);
    return found ? found.ratio : null;
  }, [aspect]);

  const renderOutput = useCallback(() => {
    if (!loadedImage || !canvasRef.current) return;
    const crop = computeCropRect(
      loadedImage.naturalWidth,
      loadedImage.naturalHeight,
      activeRatio,
      zoom,
      offsetX,
      offsetY
    );
    const ratio = crop.sw / Math.max(1, crop.sh);
    const outW = Math.max(128, Math.min(1200, Math.round(outputWidth)));
    const outH = Math.max(128, Math.round(outW / ratio));

    const canvas = canvasRef.current;
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outW, outH);
    } else {
      ctx.clearRect(0, 0, outW, outH);
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(loadedImage, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, outW, outH);

    setOutDims({ w: outW, h: outH });

    try {
      const q = Math.max(0.35, Math.min(0.95, quality / 100));
      let dataUrl = canvas.toDataURL(format, q);
      if (format === 'image/webp' && !dataUrl.startsWith('data:image/webp')) {
        dataUrl = canvas.toDataURL('image/jpeg', q);
      }
      setEncodedUrl(dataUrl);
    } catch {
      setLoadError(
        isEn
          ? 'Browser blocked exporting this cross-origin image. Upload a local file instead.'
          : 'নিরাপত্তার কারণে বাহ্যিক লিংকের ছবি রিসাইজ করা যায়নি। ফাইলটি ডিভাইস থেকে আপলোড করুন।'
      );
    }
  }, [loadedImage, activeRatio, zoom, offsetX, offsetY, outputWidth, quality, format, isEn]);

  useEffect(() => {
    if (!isOpen || !loadedImage) return;
    renderOutput();
  }, [isOpen, loadedImage, renderOutput]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const encodedBytes = estimateDataUrlBytes(encodedUrl);
  const charCount = encodedUrl.length;
  const isOverLimit = charCount > MAX_ENCODED_IMAGE_CHARS;
  const isLargeWarning = charCount > 180000;

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!loadedImage) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      ox: offsetX,
      oy: offsetY,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const start = dragStateRef.current;
    if (!start) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - start.startX) / Math.max(100, rect.width);
    const dy = (e.clientY - start.startY) / Math.max(100, rect.height);
    const sensitivity = zoom > 1 ? 2 : 1.4;
    setOffsetX(Math.max(-1, Math.min(1, start.ox - dx * sensitivity)));
    setOffsetY(Math.max(-1, Math.min(1, start.oy - dy * sensitivity)));
  };

  const handlePointerUp = () => {
    dragStateRef.current = null;
  };

  const handleAutoCompress = () => {
    if (!loadedImage || !canvasRef.current) return;
    let nextWidth = Math.min(outputWidth, 720);
    let nextQuality = Math.min(quality, 72);
    const crop = computeCropRect(
      loadedImage.naturalWidth,
      loadedImage.naturalHeight,
      activeRatio,
      zoom,
      offsetX,
      offsetY
    );
    const ratio = crop.sw / Math.max(1, crop.sh);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    for (let attempt = 0; attempt < 6; attempt += 1) {
      const w = Math.max(256, Math.round(nextWidth));
      const h = Math.max(160, Math.round(w / ratio));
      canvas.width = w;
      canvas.height = h;
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
      ctx.drawImage(loadedImage, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, w, h);
      const dataUrl = canvas.toDataURL(format, Math.max(0.4, nextQuality / 100));
      if (dataUrl.length <= 165000) {
        setOutputWidth(w);
        setQuality(nextQuality);
        setOutDims({ w, h });
        setEncodedUrl(dataUrl);
        return;
      }
      nextWidth = Math.round(nextWidth * 0.84);
      nextQuality = Math.max(42, nextQuality - 8);
    }

    setOutputWidth(Math.max(256, nextWidth));
    setQuality(nextQuality);
  };

  const handleCopyCode = async () => {
    if (!encodedUrl) return;
    try {
      await navigator.clipboard.writeText(encodedUrl);
      setCopiedCode(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Resize & Crop Image' : 'ইমেজ রিসাইজ ও ক্রপ'}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/86 p-3 sm:p-5 md:bg-black/80 md:backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-modal-in flex max-h-[95vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-[#11161F] dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Crop className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <div>
              <h3 className="text-base font-bold">
                {isEn ? 'Resize, Crop & Encode Image' : 'ইমেজ রিসাইজ, ক্রপ ও কোড এনকোড'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isEn
                  ? 'Drag the preview to reposition. Saved as compact Base64 code in Firestore.'
                  : 'ছবিটি ড্র্যাগ করে পজিশন ঠিক করুন। কমপ্যাক্ট Base64 কোড হিসেবে ডাটাবেসে সেভ হবে।'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close image resizer' : 'রিসাইজ পপআপ বন্ধ করুন'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid flex-1 gap-5 overflow-y-auto p-5 lg:grid-cols-[1.25fr_1fr]">
          <div className="flex flex-col gap-3">
            <div className="relative flex min-h-[260px] flex-1 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100 p-3 dark:border-slate-800 dark:bg-[#0A0D12]">
              {loading ? (
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" aria-hidden="true" />
                  {isEn ? 'Loading image...' : 'ছবি লোড হচ্ছে...'}
                </div>
              ) : loadError ? (
                <p className="max-w-sm text-center text-xs text-red-600 dark:text-red-400">
                  {loadError}
                </p>
              ) : (
                <canvas
                  ref={canvasRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="max-h-[400px] w-auto max-w-full cursor-grab touch-none rounded-lg shadow-md active:cursor-grabbing"
                />
              )}
            </div>

            {encodedUrl && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-[#0D1117]">
                <span className="tabular-nums text-slate-700 dark:text-slate-300">
                  {outDims.w}×{outDims.h} px ·{' '}
                  <strong
                    className={
                      isOverLimit
                        ? 'text-red-600 dark:text-red-400'
                        : isLargeWarning
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }
                  >
                    {formatBytesLabel(encodedBytes)}
                  </strong>{' '}
                  ({format === 'image/webp' ? 'WebP' : 'JPEG'})
                </span>
                <div className="flex items-center gap-2">
                  {(isLargeWarning || isOverLimit) && (
                    <button
                      type="button"
                      onClick={handleAutoCompress}
                      className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-200 dark:bg-amber-900/40 dark:text-amber-300"
                    >
                      <Minimize2 className="h-3 w-3" aria-hidden="true" />
                      {isEn ? 'Auto-compress' : 'অটো কমপ্রেস'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowCode((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Code2 className="h-3 w-3" aria-hidden="true" />
                    {showCode ? (isEn ? 'Hide Code' : 'কোড লুকান') : isEn ? 'View Code' : 'কোড দেখুন'}
                  </button>
                </div>
              </div>
            )}

            {showCode && encodedUrl && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>
                    {isEn ? 'Encoded Base64 Data URL' : 'এনকোডেড Base64 কোড'} ({charCount.toLocaleString()} chars)
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {copiedCode ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copiedCode ? (isEn ? 'Copied' : 'কপি হয়েছে') : isEn ? 'Copy Code' : 'কপি করুন'}
                  </button>
                </div>
                <textarea
                  readOnly
                  rows={3}
                  value={encodedUrl}
                  className="w-full resize-none rounded-lg border border-slate-200 bg-slate-950 p-2.5 font-mono text-[11px] text-emerald-300 dark:border-slate-700"
                />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold">
                  {isEn ? 'Aspect Ratio' : 'অনুপাত (Aspect Ratio)'}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setOffsetX(0);
                    setOffsetY(0);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  {isEn ? 'Reset' : 'রিসেট'}
                </button>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {ASPECT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setAspect(opt.id);
                      setOffsetX(0);
                      setOffsetY(0);
                    }}
                    className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                      aspect === opt.id
                        ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500 dark:text-slate-950'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0A0D12] dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-1 font-semibold">
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                  {isEn ? 'Zoom' : 'জুম'}
                </label>
                <span className="tabular-nums text-slate-500">{zoom.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold">
                  {isEn ? 'Output Width' : 'প্রস্থ (Width)'}
                </label>
                <span className="tabular-nums text-slate-500">{outputWidth} px</span>
              </div>
              <input
                type="range"
                min={256}
                max={1200}
                step={16}
                value={outputWidth}
                onChange={(e) => setOutputWidth(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold">
                  {isEn ? 'Compression Quality' : 'কোয়ালিটি (কম্প্রেশন)'}
                </label>
                <span className="tabular-nums text-slate-500">{quality}%</span>
              </div>
              <input
                type="range"
                min={40}
                max={92}
                step={2}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold">
                {isEn ? 'Saved Format' : 'সেভ ফরম্যাট'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'image/webp', label: 'WebP (Compact)' },
                    { id: 'image/jpeg', label: 'JPEG' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFormat(f.id)}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                      format === f.id
                        ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-[#0A0D12] dark:text-slate-300'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {isOverLimit && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                {isEn
                  ? 'Image code exceeds the 250 KB Firestore safety limit. Click Auto-compress or lower width/quality.'
                  : 'ছবির কোড সাইজ সীমার (২৫০ KB) বেশি হয়ে গেছে। "অটো কমপ্রেস" চাপুন বা সাইজ/কোয়ালিটি কমান।'}
              </p>
            )}

            <div className="mt-auto flex items-center justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {isEn ? 'Cancel' : 'বাতিল'}
              </button>
              <button
                type="button"
                disabled={!encodedUrl || isOverLimit || loading}
                onClick={() => {
                  onApply(encodedUrl);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:text-slate-950"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {isEn ? 'Apply Encoded Image' : 'ছবি ব্যবহার করুন'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
