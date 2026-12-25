import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { Language } from '../types/portfolio';

interface OfflineIndicatorProps {
  lang: Language;
}

export function OfflineIndicator({ lang }: OfflineIndicatorProps) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="glass-modal fixed bottom-5 left-5 z-40 flex max-w-[calc(100vw-5.5rem)] items-center gap-2 rounded-xl border-amber-400/50 px-3.5 py-2 text-xs font-medium text-amber-900 dark:border-amber-500/40 dark:text-amber-200"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>
        {lang === 'en'
          ? 'Offline — showing cached content'
          : 'অফলাইন — সংরক্ষিত কনটেন্ট দেখানো হচ্ছে'}
      </span>
    </div>
  );
}
