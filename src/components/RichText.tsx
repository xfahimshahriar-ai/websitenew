import { Fragment, memo, useMemo } from 'react';
import { parseInlineRichText } from '../utils/portfolioLogic';

interface RichTextProps {
  text: string;
  preserveNewlines?: boolean;
  className?: string;
}

const LINK_CLASSES =
  'font-medium text-slate-950 underline decoration-slate-900/45 underline-offset-[3px] transition-colors hover:text-black hover:decoration-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/45 focus-visible:rounded-sm dark:text-slate-100 dark:decoration-slate-100/45 dark:hover:text-white dark:hover:decoration-white';

function renderTokens(tokens: ReturnType<typeof parseInlineRichText>, lineKey: string) {
  return tokens.map((token, idx) => {
    const key = `${lineKey}-${idx}`;
    if (token.type === 'link' && token.url) {
      const isExternal = /^https?:\/\//i.test(token.url);
      return (
        <a
          key={key}
          href={token.url}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          onClick={(e) => e.stopPropagation()}
          className={`${LINK_CLASSES}${token.bold ? ' font-semibold' : ''}`}
        >
          {token.text}
        </a>
      );
    }
    if (token.bold) {
      return (
        <strong key={key} className="font-semibold text-slate-900 dark:text-slate-100">
          {token.text}
        </strong>
      );
    }
    return <Fragment key={key}>{token.text}</Fragment>;
  });
}

export const RichText = memo(function RichText({
  text,
  preserveNewlines = false,
}: RichTextProps) {
  const parsedLines = useMemo(() => {
    if (!text) return [];
    if (!preserveNewlines || !text.includes('\n')) {
      return [parseInlineRichText(text)];
    }
    return text.split('\n').map((line) => parseInlineRichText(line));
  }, [text, preserveNewlines]);

  if (!text || parsedLines.length === 0) return null;

  if (parsedLines.length === 1) {
    return <>{renderTokens(parsedLines[0], 'l0')}</>;
  }

  return (
    <>
      {parsedLines.map((tokens, i) => (
        <Fragment key={i}>
          {renderTokens(tokens, `l${i}`)}
          {i < parsedLines.length - 1 && <br />}
        </Fragment>
      ))}
    </>
  );
});
