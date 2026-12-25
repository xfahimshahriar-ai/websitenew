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
          <Tag className="h-3.5 w-3.5 text-slate-900 dark:text-slate-100" aria-hidden="true" />
          <span>{isEn ? 'Category / Tag' : 'ক্যাটাগরি / ট্যাগ'}</span>
        </label>
        <div className="flex items-center gap-2">
          {onManageTags && (
            <button
              type="button"
              onClick={() => onManageTags(section)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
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
            className="btn-glass inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold disabled:opacity-60"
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
        className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none dark:border-slate-700 dark:bg-[#0A0D12] dark:text-slate-100 dark:focus:border-slate-200"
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
        <div className="rounded-xl border border-slate-300 bg-slate-100/70 p-3 dark:border-slate-700 dark:bg-slate-800/40">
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
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-slate-900 focus:outline-none dark:border-slate-700 dark:bg-[#0A0D12] dark:text-slate-100 dark:focus:border-slate-200"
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
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-slate-900 focus:outline-none dark:border-slate-700 dark:bg-[#0A0D12] dark:text-slate-100 dark:focus:border-slate-200"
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
              className="btn-glass-primary inline-flex items-center gap-1 rounded-lg px-3.5 py-1.5 text-[11px] font-semibold disabled:opacity-60"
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
