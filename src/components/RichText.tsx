import { Fragment } from 'react';
import { parseInlineRichText } from '../utils/portfolioLogic';

interface RichTextProps {
  text: string;
  preserveNewlines?: boolean;
  className?: string;
}

const LINK_CLASSES =
  'font-medium text-[#1D5ED7] underline decoration-[#1D5ED7]/40 underline-offset-[3px] transition-colors hover:text-[#1245A8] hover:decoration-[#1D5ED7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5ED7]/50 focus-visible:rounded-sm dark:text-[#60A5FA] dark:decoration-[#60A5FA]/45 dark:hover:text-[#93C5FD] dark:hover:decoration-[#93C5FD]';

export function RichText({ text, preserveNewlines = false }: RichTextProps) {
  if (!text) return null;

  const renderLine = (line: string, lineKey: string) => {
    const tokens = parseInlineRichText(line);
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
  };

  if (!preserveNewlines || !text.includes('\n')) {
    return <>{renderLine(text, 'l0')}</>;
  }

  const lines = text.split('\n');
  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {renderLine(line, `l${i}`)}
          {i < lines.length - 1 && <br />}
        </Fragment>
      ))}
    </>
  );
}
