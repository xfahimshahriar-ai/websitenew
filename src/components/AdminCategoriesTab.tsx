import { useState, type FormEvent } from 'react';
import {
  Eye,
  EyeOff,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Tag,
  Trash2,
} from 'lucide-react';
import type { SiteTextsDoc } from '../data/siteTexts';
import type { Language } from '../types/portfolio';
import {
  addCustomCategory,
  deleteCustomCategory,
  getAllCategoryLabelsRaw,
  getSectionCategoryOptions,
  renameDefaultCategory,
  resetDefaultCategory,
  toggleHideDefaultCategory,
  updateCustomCategory,
  type CustomizableSection,
} from '../utils/customCategories';

interface AdminCategoriesTabProps {
  siteTextsDraft: SiteTextsDoc;
  lang: Language;
  busy: boolean;
  activeSection: CustomizableSection;
  onChangeSection: (section: CustomizableSection) => void;
  onUpdateSiteTexts: (next: SiteTextsDoc) => void;
  onSaveSiteTexts: (next: SiteTextsDoc) => Promise<void>;
}

const SECTION_TABS: { id: CustomizableSection; labelBn: string; labelEn: string }[] = [
  { id: 'post', labelBn: 'পোস্ট', labelEn: 'Posts' },
  { id: 'gallery', labelBn: 'গ্যালারি', labelEn: 'Gallery' },
  { id: 'video', labelBn: 'ভিডিও', labelEn: 'Videos' },
  { id: 'article', labelBn: 'আর্টিকেল', labelEn: 'Articles' },
];

export function AdminCategoriesTab({
  siteTextsDraft,
  lang,
  busy,
  activeSection,
  onChangeSection,
  onUpdateSiteTexts,
  onSaveSiteTexts,
}: AdminCategoriesTabProps) {
  const isEn = lang === 'en';
  const [newBn, setNewBn] = useState('');
  const [newEn, setNewEn] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const inputClass =
    'h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#0A0D12] dark:text-slate-100';

  const allTab = getAllCategoryLabelsRaw(activeSection, siteTextsDraft);
  const allOptions = getSectionCategoryOptions(activeSection, siteTextsDraft, lang, {
    includeHidden: true,
  });
  const defaultOptions = allOptions.filter((opt) => !opt.isCustom);
  const customOptions = allOptions.filter((opt) => opt.isCustom);

  const handleAddTag = (e: FormEvent) => {
    e.preventDefault();
    const res = addCustomCategory(siteTextsDraft, activeSection, newBn, newEn);
    if (!res) return;
    onUpdateSiteTexts(res.nextSiteTexts);
    setNewBn('');
    setNewEn('');
  };

  const handleDeleteCustom = (tagId: string) => {
    if (confirmDeleteId !== tagId) {
      setConfirmDeleteId(tagId);
      return;
    }
    setConfirmDeleteId(null);
    onUpdateSiteTexts(deleteCustomCategory(siteTextsDraft, activeSection, tagId));
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#11161F]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h3 className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
              <Tag className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span>
                {isEn ? 'Customize Categories & Tags' : 'ক্যাটাগরি ও ট্যাগ কাস্টমাইজ করুন'}
              </span>
            </h3>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {isEn
                ? 'Rename existing filter tags, hide unused defaults, or create new custom tags for Posts, Gallery, Videos, and Articles. Save to publish live immediately.'
                : 'পোস্ট, গ্যালারি, ভিডিও ও আর্টিকেলের উপরের ট্যাগগুলোর নাম পরিবর্তন করুন, অপ্রয়োজনীয় ট্যাগ লুকিয়ে রাখুন, অথবা নতুন কাস্টম ট্যাগ যোগ করুন। সংরক্ষণ করলেই সরাসরি ওয়েবসাইটে দেখাবে।'}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void onSaveSiteTexts(siteTextsDraft)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 dark:bg-blue-500 dark:text-slate-950"
          >
            {busy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isEn ? 'Save All Tags' : 'সব ট্যাগ সংরক্ষণ করুন'}</span>
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-4 dark:border-slate-800">
          {SECTION_TABS.map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onChangeSection(tab.id);
                  setConfirmDeleteId(null);
                }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-blue-600 text-white dark:bg-blue-500 dark:text-slate-950'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0A0D12] dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {isEn ? tab.labelEn : tab.labelBn}
              </button>
            );
          })}
        </div>
      </div>

      {/* Add new custom tag */}
      <form
        onSubmit={handleAddTag}
        className="space-y-3 rounded-2xl border border-blue-200 bg-blue-50/50 p-5 dark:border-blue-500/30 dark:bg-blue-500/10"
      >
        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
          {isEn ? 'Add New Custom Tag' : 'নতুন কাস্টম ট্যাগ যোগ করুন'}
        </h4>
        <div className="grid gap-2.5 sm:grid-cols-[1fr_1fr_auto]">
          <input
            type="text"
            placeholder="বাংলা নাম (যেমন: কেস স্টাডি)"
            value={newBn}
            onChange={(e) => setNewBn(e.target.value)}
            className={inputClass}
          />
          <input
            type="text"
            placeholder="English name (e.g. Case Study)"
            value={newEn}
            onChange={(e) => setNewEn(e.target.value)}
            className={inputClass}
          />
          <button
            type="submit"
            disabled={!newBn.trim() && !newEn.trim()}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:text-slate-950"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isEn ? 'Add' : 'যোগ করুন'}</span>
          </button>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {isEn
            ? 'After adding or renaming tags, click "Save All Tags" to publish changes.'
            : 'নতুন ট্যাগ যোগ বা নাম বদলানোর পর উপরের "সব ট্যাগ সংরক্ষণ করুন" বাটনে ক্লিক করুন।'}
        </p>
      </form>

      {/* Default tags + "All" tab */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#11161F]">
        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
          {isEn ? 'Default Filter Tabs' : 'ডিফল্ট ট্যাগসমূহ (নাম পরিবর্তন বা লুকান)'}
        </h4>

        <div className="space-y-2.5">
          {/* Special "all" tab label */}
          <div className="grid items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 sm:grid-cols-[1fr_1fr_auto] dark:border-slate-800 dark:bg-[#0A0D12]/60">
            <div>
              <span className="mb-1 block text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                {isEn ? '"All" tab (Bangla)' : '"সব" ট্যাব (বাংলা)'}
              </span>
              <input
                type="text"
                value={allTab.bn}
                onChange={(e) =>
                  onUpdateSiteTexts(
                    renameDefaultCategory(siteTextsDraft, activeSection, 'all', e.target.value, allTab.en)
                  )
                }
                className={inputClass}
              />
            </div>
            <div>
              <span className="mb-1 block text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                {isEn ? '"All" tab (English)' : '"সব" ট্যাব (English)'}
              </span>
              <input
                type="text"
                value={allTab.en}
                onChange={(e) =>
                  onUpdateSiteTexts(
                    renameDefaultCategory(siteTextsDraft, activeSection, 'all', allTab.bn, e.target.value)
                  )
                }
                className={inputClass}
              />
            </div>
            <div className="flex items-end justify-end pt-3 sm:pt-4">
              <button
                type="button"
                disabled={!allTab.isRenamed}
                onClick={() =>
                  onUpdateSiteTexts(resetDefaultCategory(siteTextsDraft, activeSection, 'all'))
                }
                title={isEn ? 'Reset to default' : 'ডিফল্টে ফেরান'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-35 dark:border-slate-700 dark:bg-[#11161F] dark:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {defaultOptions.map((opt) => (
            <div
              key={opt.id}
              className={`grid items-center gap-2.5 rounded-xl border p-3 sm:grid-cols-[1fr_1fr_auto] ${
                opt.isHidden
                  ? 'border-dashed border-slate-300 bg-slate-100/70 opacity-75 dark:border-slate-700 dark:bg-slate-900/50'
                  : 'border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-[#0A0D12]/60'
              }`}
            >
              <div>
                <span className="mb-1 block text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  {isEn ? `${opt.id} (Bangla)` : `${opt.id} (বাংলা)`}
                </span>
                <input
                  type="text"
                  value={opt.labelBn}
                  onChange={(e) =>
                    onUpdateSiteTexts(
                      renameDefaultCategory(
                        siteTextsDraft,
                        activeSection,
                        opt.id,
                        e.target.value,
                        opt.labelEn
                      )
                    )
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <span className="mb-1 block text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  {isEn ? `${opt.id} (English)` : `${opt.id} (English)`}
                </span>
                <input
                  type="text"
                  value={opt.labelEn}
                  onChange={(e) =>
                    onUpdateSiteTexts(
                      renameDefaultCategory(
                        siteTextsDraft,
                        activeSection,
                        opt.id,
                        opt.labelBn,
                        e.target.value
                      )
                    )
                  }
                  className={inputClass}
                />
              </div>
              <div className="flex items-end justify-end gap-1.5 pt-3 sm:pt-4">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSiteTexts(
                      toggleHideDefaultCategory(siteTextsDraft, activeSection, opt.id)
                    )
                  }
                  title={
                    opt.isHidden
                      ? isEn ? 'Show tab' : 'দেখান'
                      : isEn ? 'Hide tab' : 'লুকান'
                  }
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#11161F] dark:text-slate-300"
                >
                  {opt.isHidden ? (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  disabled={!opt.isRenamed && !opt.isHidden}
                  onClick={() =>
                    onUpdateSiteTexts(resetDefaultCategory(siteTextsDraft, activeSection, opt.id))
                  }
                  title={isEn ? 'Reset to default' : 'ডিফল্টে ফেরান'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-35 dark:border-slate-700 dark:bg-[#11161F] dark:text-slate-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Custom added tags */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#11161F]">
        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
          {isEn
            ? `Your Custom Tags (${customOptions.length})`
            : `আপনার কাস্টম ট্যাগসমূহ (${customOptions.length})`}
        </h4>
        {customOptions.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
            {isEn
              ? 'No custom tags yet for this section. Add one above or directly while posting.'
              : 'এই সেকশনে এখনো কোনো কাস্টম ট্যাগ নেই। উপর থেকে অথবা পোস্ট করার সময় সরাসরি যোগ করতে পারবেন।'}
          </p>
        ) : (
          <div className="space-y-2.5">
            {customOptions.map((opt) => (
              <div
                key={opt.id}
                className="grid items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 sm:grid-cols-[1fr_1fr_auto] dark:border-slate-800 dark:bg-[#0A0D12]/60"
              >
                <div>
                  <span className="mb-1 block text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                    {isEn ? 'Custom (Bangla)' : 'কাস্টম (বাংলা)'}
                  </span>
                  <input
                    type="text"
                    value={opt.labelBn}
                    onChange={(e) =>
                      onUpdateSiteTexts(
                        updateCustomCategory(
                          siteTextsDraft,
                          activeSection,
                          opt.id,
                          e.target.value,
                          opt.labelEn
                        )
                      )
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <span className="mb-1 block text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                    {isEn ? 'Custom (English)' : 'কাস্টম (English)'}
                  </span>
                  <input
                    type="text"
                    value={opt.labelEn}
                    onChange={(e) =>
                      onUpdateSiteTexts(
                        updateCustomCategory(
                          siteTextsDraft,
                          activeSection,
                          opt.id,
                          opt.labelBn,
                          e.target.value
                        )
                      )
                    }
                    className={inputClass}
                  />
                </div>
                <div className="flex items-end justify-end pt-3 sm:pt-4">
                  <button
                    type="button"
                    onClick={() => handleDeleteCustom(opt.id)}
                    title={isEn ? 'Delete tag' : 'ট্যাগ মুছুন'}
                    className={`inline-flex h-9 items-center justify-center rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
                      confirmDeleteId === opt.id
                        ? 'border-red-500 bg-red-600 text-white hover:bg-red-700'
                        : 'border-slate-200 bg-white text-red-600 hover:bg-red-50 dark:border-slate-700 dark:bg-[#11161F] dark:text-red-400 dark:hover:bg-red-950/30'
                    }`}
                  >
                    {confirmDeleteId === opt.id ? (
                      <span>{isEn ? 'Confirm?' : 'নিশ্চিত?'}</span>
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
