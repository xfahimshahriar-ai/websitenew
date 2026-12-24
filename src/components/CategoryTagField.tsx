import { useMemo, useState } from 'react';
import { Loader2, Plus, Settings2, Tag, X } from 'lucide-react';
import type { SiteTextsDoc } from '../data/siteTexts';
import type { Language } from '../types/portfolio';
import {
  getSectionCategoryOptions,
  type CustomizableSection,
} from '../utils/customCategories';

interface CategoryTagFieldProps {
  section: CustomizableSection;
  value: string;
  onChange: (nextTagId: string) => void;
  siteTexts: SiteTextsDoc;
  lang: Language;
  disabled?: boolean;
  onQuickAddTag: (
    section: CustomizableSection,
    labelBn: string,
    labelEn: string
  ) => Promise<string | null>;
  onManageTags?: (section: CustomizableSection) => void;
}

export function CategoryTagField({
  section,
  value,
  onChange,
  siteTexts,
  lang,
  disabled,
  onQuickAddTag,
  onManageTags,
}: CategoryTagFieldProps) {
  const isEn = lang === 'en';
  const [adding, setAdding] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newBn, setNewBn] = useState('');
  const [newEn, setNewEn] = useState('');
  const [inlineError, setInlineError] = useState('');

  const options = useMemo(() => {
    const all = getSectionCategoryOptions(section, siteTexts, lang, { includeHidden: true });
    // Keep visible options plus the currently selected value even if hidden
    return all.filter((opt) => !opt.isHidden || opt.id === value);
  }, [section, siteTexts, lang, value]);

  const handleAdd = async () => {
    const bn = newBn.trim();
    const en = newEn.trim();
    if (!bn && !en) {
      setInlineError(isEn ? 'Enter a tag name.' : 'ট্যাগের নাম লিখুন।');
      return;
    }
    setInlineError('');
    setCreating(true);
    try {
      const createdId = await onQuickAddTag(section, bn, en);
      if (createdId) {
        onChange(createdId);
        setNewBn('');
        setNewEn('');
        setAdding(false);
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-2 sm:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <Tag className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>{isEn ? 'Category / Tag' : 'ক্যাটাগরি / ট্যাগ'}</span>
        </label>
        <div className="flex items-center gap-2">
          {onManageTags && (
            <button
              type="button"
              onClick={() => onManageTags(section)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
            >
              <Settings2 className="h-3 w-3" aria-hidden="true" />
              <span>{isEn ? 'Manage all tags' : 'সব ট্যাগ এডিট'}</span>
            </button>
          )}
          <button
            type="button"
            disabled={disabled || creating}
            onClick={() => {
              setAdding((prev) => !prev);
              setInlineError('');
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 transition-colors hover:bg-blue-100 disabled:opacity-60 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25"
          >
            {adding ? (
              <>
                <X className="h-3 w-3" aria-hidden="true" />
                <span>{isEn ? 'Close' : 'বন্ধ করুন'}</span>
              </>
            ) : (
              <>
                <Plus className="h-3 w-3" aria-hidden="true" />
                <span>{isEn ? 'New tag' : 'নতুন ট্যাগ'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#0A0D12] dark:text-slate-100"
      >
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.labelBn === opt.labelEn
              ? opt.labelBn
              : `${opt.labelBn} / ${opt.labelEn}`}
            {opt.isHidden ? (isEn ? ' (hidden)' : ' (লুকানো)') : ''}
          </option>
        ))}
      </select>

      {adding && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3 dark:border-blue-500/30 dark:bg-blue-500/10">
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              type="text"
              placeholder="নতুন ট্যাগের নাম (বাংলা)"
              value={newBn}
              onChange={(e) => setNewBn(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleAdd();
                }
              }}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#0A0D12] dark:text-slate-100"
            />
            <input
              type="text"
              placeholder="English name (optional)"
              value={newEn}
              onChange={(e) => setNewEn(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleAdd();
                }
              }}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#0A0D12] dark:text-slate-100"
            />
          </div>
          {inlineError && (
            <p className="mt-1.5 text-[11px] font-medium text-red-600 dark:text-red-400">
              {inlineError}
            </p>
          )}
          <div className="mt-2.5 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setAdding(false);
                setInlineError('');
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#11161F] dark:text-slate-300"
            >
              {isEn ? 'Cancel' : 'বাতিল'}
            </button>
            <button
              type="button"
              disabled={creating}
              onClick={() => void handleAdd()}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700 disabled:opacity-60 dark:bg-blue-500 dark:text-slate-950"
            >
              {creating ? (
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="h-3 w-3" aria-hidden="true" />
              )}
              <span>{isEn ? 'Add & Select' : 'যোগ ও নির্বাচন করুন'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
