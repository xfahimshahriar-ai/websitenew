interface SectionHeadingProps {
  title: string;
  className?: string;
}

export function SectionHeading({ title, className = '' }: SectionHeadingProps) {
  if (!title.trim()) return null;
  return (
    <div className={`flex w-full flex-col items-center text-center ${className}`}>
      <h2 className="w-full break-words px-1 text-[clamp(1.38rem,3.4vw,2.2rem)] font-semibold leading-[1.42] tracking-tight text-slate-900 dark:text-slate-50">
        {title}
      </h2>
      <div
        aria-hidden="true"
        className="mt-2.5 flex w-44 items-center justify-center gap-2 sm:w-52"
      >
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#CFC7B8] to-[#BFB5A3] dark:via-slate-700 dark:to-slate-600" />
        <span className="h-1.5 w-1.5 shrink-0 rotate-45 rounded-[1px] bg-slate-900/90 ring-2 ring-slate-900/15 dark:bg-slate-200 dark:ring-slate-200/20" />
        <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#CFC7B8] to-[#BFB5A3] dark:via-slate-700 dark:to-slate-600" />
      </div>
    </div>
  );
}
