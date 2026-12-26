import { useState, type FormEvent } from 'react';
import {
  Bell,
  ExternalLink,
  Eye,
  Globe,
  Loader2,
  MapPin,
  RefreshCw,
  Save,
  Smartphone,
  Monitor,
  Trash2,
} from 'lucide-react';
import type { Language, SiteSettingsDoc, VisitorLocationItem } from '../types/portfolio';
import { formatNumberForLang, sanitizeLinkUrl } from '../utils/portfolioLogic';
import { VisitorNoticeModal } from './VisitorNoticeModal';

interface AdminVisitorsTabProps {
  lang: Language;
  busy: boolean;
  settingsDraft: SiteSettingsDoc;
  visitorLocations: VisitorLocationItem[];
  onChangeSettings: (next: SiteSettingsDoc) => void;
  onSaveSettings: (next: SiteSettingsDoc) => Promise<void>;
  onRefreshLocations: () => Promise<void>;
  onDeleteLocation: (id: string) => Promise<void>;
  onClearAllLocations: () => Promise<void>;
  onError: (msg: string) => void;
}

export function AdminVisitorsTab({
  lang,
  busy,
  settingsDraft,
  visitorLocations,
  onChangeSettings,
  onSaveSettings,
  onRefreshLocations,
  onDeleteLocation,
  onClearAllLocations,
  onError,
}: AdminVisitorsTabProps) {
  const isEn = lang === 'en';
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [regionFilter, setRegionFilter] = useState<'all' | 'BD' | 'INTL'>('all');

  const inputClass =
    'glass-input h-10 w-full rounded-lg px-3 text-sm text-slate-900 focus:outline-none dark:text-slate-100';
  const textareaClass =
    'glass-input w-full rounded-lg p-3 text-sm text-slate-900 focus:outline-none dark:text-slate-100';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const rawUrl = settingsDraft.noticeCtaUrl.trim();
    if (rawUrl && !sanitizeLinkUrl(rawUrl)) {
      onError(
        isEn
          ? 'Please enter a valid notice button URL (starting with https:// or /).'
          : 'নোটিশ বাটনের লিংকটি সঠিক নয় (https:// অথবা / দিয়ে শুরু করুন)।'
      );
      return;
    }
    await onSaveSettings(settingsDraft);
  };

  const handleQuickToggleLocation = async () => {
    const next: SiteSettingsDoc = {
      ...settingsDraft,
      locationPromptEnabled: !settingsDraft.locationPromptEnabled,
    };
    onChangeSettings(next);
    await onSaveSettings(next);
  };

  const handleDeleteClick = async (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    setConfirmDeleteId(null);
    await onDeleteLocation(id);
  };

  const handleClearAllClick = async () => {
    if (!confirmClearAll) {
      setConfirmClearAll(true);
      return;
    }
    setConfirmClearAll(false);
    await onClearAllLocations();
  };

  const filteredLocations = visitorLocations.filter((loc) =>
    regionFilter === 'all' ? true : loc.regionCode === regionFilter
  );

  const bdCount = visitorLocations.filter((l) => l.regionCode === 'BD').length;
  const intlCount = visitorLocations.filter((l) => l.regionCode === 'INTL').length;

  return (
    <div className="space-y-6">
      {/* Location Prompt Control */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              {isEn ? 'Visitor Location Permission Prompt' : 'ভিজিটর লোকেশন পারমিশন'}
            </h3>
            <p className="max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {isEn
                ? 'When enabled, visitors see the browser location prompt on arrival. If they allow it, their live location and device info (OS, model, browser, screen, timezone, network) are saved to Firestore (visible only to you). Turn off anytime.'
                : 'চালু থাকলে ভিজিটর ওয়েবসাইটে ঢুকলেই ব্রাউজার থেকে লোকেশন পারমিশন চাইবে। অনুমতি দিলে সেই মুহূর্তের লাইভ লোকেশন এবং ডিভাইসের তথ্য (OS, মডেল, ব্রাউজার, স্ক্রিন, টাইমজোন ও নেটওয়ার্ক) Firestore-এ সেভ হবে (শুধু আপনিই দেখতে পারবেন)। চাইলে যেকোনো সময় বন্ধ করতে পারেন।'}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            aria-pressed={settingsDraft.locationPromptEnabled}
            onClick={() => void handleQuickToggleLocation()}
            className={`${
              settingsDraft.locationPromptEnabled
                ? 'btn-glass-primary'
                : 'btn-glass text-slate-800 dark:text-slate-200'
            } inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-60`}
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {settingsDraft.locationPromptEnabled
                ? isEn
                  ? 'Prompt ON'
                  : 'লোকেশন পারমিশন চালু'
                : isEn
                  ? 'Prompt OFF'
                  : 'লোকেশন পারমিশন বন্ধ'}
            </span>
          </button>
        </div>
      </div>

      {/* Centered Notice Popup Settings */}
      <form onSubmit={(e) => void handleSubmit(e)} className="glass-panel space-y-4 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
              <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
              {isEn ? 'Centered Visitor Notice Popup' : 'ভিজিটর নোটিশ পপ-আপ (স্ক্রিনের মাঝখানে)'}
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {isEn
                ? 'Show a centered announcement popup to visitors on both mobile and desktop. Each edited notice displays once per browser session.'
                : 'মোবাইল ও ল্যাপটপ উভয় স্ক্রিনের মাঝখানে ভিজিটরদের জন্য একটি নোটিশ পপ-আপ দেখান। নোটিশ পরিবর্তন করলে প্রতি সেশনে একবার দেখাবে।'}
            </p>
          </div>
          <label className="glass-row inline-flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
            <input
              type="checkbox"
              checked={settingsDraft.noticeEnabled}
              onChange={(e) =>
                onChangeSettings({
                  ...settingsDraft,
                  noticeEnabled: e.target.checked,
                })
              }
              className="h-4 w-4 accent-slate-900 dark:accent-slate-100"
            />
            <span>
              {settingsDraft.noticeEnabled
                ? isEn
                  ? 'Notice ON'
                  : 'নোটিশ চালু'
                : isEn
                  ? 'Notice OFF'
                  : 'নোটিশ বন্ধ'}
            </span>
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isEn ? 'Title (Bangla)' : 'শিরোনাম (বাংলা)'}
            </label>
            <input
              type="text"
              maxLength={160}
              value={settingsDraft.noticeTitleBn}
              onChange={(e) =>
                onChangeSettings({ ...settingsDraft, noticeTitleBn: e.target.value })
              }
              placeholder="যেমন: জরুরি নোটিশ"
              className={inputClass}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isEn ? 'Title (English)' : 'শিরোনাম (ইংরেজি)'}
            </label>
            <input
              type="text"
              maxLength={160}
              value={settingsDraft.noticeTitleEn}
              onChange={(e) =>
                onChangeSettings({ ...settingsDraft, noticeTitleEn: e.target.value })
              }
              placeholder="e.g., Important Notice"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isEn ? 'Message (Bangla)' : 'নোটিশ বার্তা (বাংলা)'}
            </label>
            <textarea
              rows={4}
              maxLength={1500}
              value={settingsDraft.noticeBodyBn}
              onChange={(e) =>
                onChangeSettings({ ...settingsDraft, noticeBodyBn: e.target.value })
              }
              placeholder="ভিজিটরদের জন্য আপনার বার্তা লিখুন..."
              className={textareaClass}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isEn ? 'Message (English)' : 'নোটিশ বার্তা (ইংরেজি)'}
            </label>
            <textarea
              rows={4}
              maxLength={1500}
              value={settingsDraft.noticeBodyEn}
              onChange={(e) =>
                onChangeSettings({ ...settingsDraft, noticeBodyEn: e.target.value })
              }
              placeholder="Write your announcement message for visitors..."
              className={textareaClass}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isEn ? 'Button Label (BN, optional)' : 'বাটন লেখা (বাংলা, ঐচ্ছিক)'}
            </label>
            <input
              type="text"
              maxLength={80}
              value={settingsDraft.noticeCtaLabelBn}
              onChange={(e) =>
                onChangeSettings({ ...settingsDraft, noticeCtaLabelBn: e.target.value })
              }
              placeholder="বিস্তারিত দেখুন"
              className={inputClass}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isEn ? 'Button Label (EN, optional)' : 'বাটন লেখা (ইংরেজি, ঐচ্ছিক)'}
            </label>
            <input
              type="text"
              maxLength={80}
              value={settingsDraft.noticeCtaLabelEn}
              onChange={(e) =>
                onChangeSettings({ ...settingsDraft, noticeCtaLabelEn: e.target.value })
              }
              placeholder="Learn more"
              className={inputClass}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isEn ? 'Button Link URL (optional)' : 'বাটন লিংক (ঐচ্ছিক)'}
            </label>
            <input
              type="text"
              maxLength={400}
              value={settingsDraft.noticeCtaUrl}
              onChange={(e) =>
                onChangeSettings({ ...settingsDraft, noticeCtaUrl: e.target.value })
              }
              placeholder="https://... বা #contact"
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="btn-glass inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isEn ? 'Preview Popup' : 'প্রিভিউ দেখুন'}</span>
          </button>
          <button
            type="submit"
            disabled={busy}
            className="btn-glass-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isEn ? 'Save Settings' : 'সেটিংস সংরক্ষণ করুন'}</span>
          </button>
        </div>
      </form>

      {/* Saved Visitor Locations */}
      <div className="glass-panel space-y-4 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
              <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {isEn ? 'Visitor Locations' : 'ভিজিটর লোকেশন তালিকা'} (
                {formatNumberForLang(visitorLocations.length, lang)})
              </span>
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {isEn
                ? `Bangladesh: ${bdCount} · Outside BD: ${intlCount} (showing latest 200 entries)`
                : `বাংলাদেশ: ${formatNumberForLang(bdCount, lang)} · বিদেশ: ${formatNumberForLang(intlCount, lang)} (সর্বশেষ ২০০টি রেকর্ড)`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void onRefreshLocations()}
              className="btn-glass inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-slate-900 disabled:opacity-60 dark:text-slate-100"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{isEn ? 'Refresh' : 'রিফ্রেশ'}</span>
            </button>
            {visitorLocations.length > 0 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleClearAllClick()}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold disabled:opacity-60 ${
                  confirmClearAll
                    ? 'border border-red-600 bg-red-600 text-white'
                    : 'btn-glass text-red-600 dark:text-red-400'
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {confirmClearAll
                    ? isEn
                      ? 'Confirm Clear All'
                      : 'সব মুছে ফেলা নিশ্চিত?'
                    : isEn
                      ? 'Clear All'
                      : 'সব মুছুন'}
                </span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: isEn ? 'All' : 'সব' },
              { id: 'BD', label: isEn ? 'Bangladesh' : 'বাংলাদেশ' },
              { id: 'INTL', label: isEn ? 'Outside BD' : 'বিদেশ' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setRegionFilter(f.id)}
              className={`inline-flex h-8 items-center rounded-lg px-3 text-xs font-semibold ${
                regionFilter === f.id
                  ? 'btn-glass-tab-active'
                  : 'btn-glass text-slate-700 dark:text-slate-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filteredLocations.length === 0 ? (
          <div className="glass-row rounded-xl border-dashed p-8 text-center text-sm text-slate-600 dark:text-slate-400">
            {isEn
              ? 'No visitor locations saved yet. Records appear here when visitors allow location access.'
              : 'এখনো কোনো ভিজিটরের লোকেশন সেভ হয়নি। ভিজিটররা লোকেশন পারমিশন Allow করলে এখানে তালিকা দেখা যাবে।'}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredLocations.map((loc) => {
              const mapsUrl = `https://www.google.com/maps?q=${encodeURIComponent(`${loc.lat},${loc.lng}`)}`;
              const confirming = confirmDeleteId === loc.id;
              return (
                <div
                  key={loc.id}
                  className="glass-row flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {loc.regionCode === 'BD'
                          ? isEn
                            ? 'Bangladesh'
                            : 'বাংলাদেশ'
                          : isEn
                            ? 'Outside Bangladesh'
                            : 'বাংলাদেশের বাইরে'}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="tabular-nums text-slate-600 dark:text-slate-400">
                        {loc.createdAtLabel}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400">
                        {loc.deviceType === 'mobile' ? (
                          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {loc.deviceType === 'mobile'
                          ? isEn
                            ? 'Mobile'
                            : 'মোবাইল'
                          : isEn
                            ? 'Desktop'
                            : 'ডেস্কটপ'}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="uppercase text-slate-600 dark:text-slate-400">
                        {loc.language}
                      </span>
                    </div>

                    <p className="font-mono text-xs text-slate-800 tabular-nums dark:text-slate-200">
                      {loc.lat.toFixed(6)}, {loc.lng.toFixed(6)}{' '}
                      <span className="text-slate-500 dark:text-slate-400">
                        (±{Math.round(loc.accuracy)}m)
                      </span>
                    </p>

                    {loc.userAgentShort && (
                      <p className="break-words text-xs font-medium text-slate-700 dark:text-slate-300">
                        {isEn ? 'Device: ' : 'ডিভাইস: '}
                        <span className="font-normal text-slate-600 dark:text-slate-400">
                          {loc.userAgentShort}
                        </span>
                      </p>
                    )}

                    <p className="break-all text-[11px] text-slate-500 dark:text-slate-400">
                      {isEn ? 'Page: ' : 'পেইজ: '}
                      {loc.pagePath}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-glass-primary inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isEn ? 'Google Maps' : 'ম্যাপে দেখুন'}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleDeleteClick(loc.id)}
                      aria-label={
                        confirming
                          ? isEn
                            ? 'Confirm delete location'
                            : 'মুছে ফেলা নিশ্চিত করুন'
                          : isEn
                            ? 'Delete location'
                            : 'মুছুন'
                      }
                      className={`inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold ${
                        confirming
                          ? 'border border-red-600 bg-red-600 text-white'
                          : 'btn-glass text-red-600 dark:text-red-400'
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {confirming && <span>{isEn ? 'Confirm' : 'নিশ্চিত?'}</span>}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {previewOpen && (
        <VisitorNoticeModal
          settings={settingsDraft}
          lang={lang}
          isPreview
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </div>
  );
}
