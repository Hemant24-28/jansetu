import React from 'react';
import {ExternalLink} from 'lucide-react';
import type {CitationSource} from '../types';

function renderInline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)]+\)|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={match.index} className="font-semibold text-[#0F1D33]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={match.index}
          className="font-mono text-[13px] bg-[#EEF2F6] text-[#1B3B73] px-1.5 py-0.5 rounded"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/.exec(token);
      if (linkMatch) {
        parts.push(
          <a
            key={match.index}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1B3B73] underline underline-offset-2 decoration-[#1B3B73]/40 hover:decoration-[#1B3B73]"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

interface MarkdownViewProps {
  content: string;
  sources?: CitationSource[];
}

export function MarkdownView({content, sources = []}: MarkdownViewProps) {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let orderedItems: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`${keyPrefix}-ul`} className="space-y-2 my-3 pl-5 list-disc marker:text-[#1B3B73]">
          {listItems.map((item, idx) => (
            <li key={idx} className="text-[15px] leading-relaxed text-[#334155]">
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
      listItems = [];
    }
    if (orderedItems.length > 0) {
      blocks.push(
        <ol
          key={`${keyPrefix}-ol`}
          className="space-y-2 my-3 pl-5 list-decimal marker:text-[#1B3B73] marker:font-mono marker:text-sm"
        >
          {orderedItems.map((item, idx) => (
            <li key={idx} className="text-[15px] leading-relaxed text-[#334155]">
              {renderInline(item)}
            </li>
          ))}
        </ol>
      );
      orderedItems = [];
    }
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${idx}`);
      return;
    }

    if (line.startsWith('### ')) {
      flushList(`h3-${idx}`);
      blocks.push(
        <h3
          key={`h3-${idx}`}
          className="font-serif text-[20px] font-medium text-[#0F1D33] mt-6 mb-2 pt-4 border-t border-[#E2E8F0] first:border-t-0 first:pt-0 first:mt-2"
        >
          {renderInline(line.slice(4))}
        </h3>
      );
    } else if (line.startsWith('## ')) {
      flushList(`h2-${idx}`);
      blocks.push(
        <h2
          key={`h2-${idx}`}
          className="font-serif text-[24px] font-medium text-[#0F1D33] mt-7 mb-3 pb-2 border-b border-[#CBD5E1] first:mt-0"
        >
          {renderInline(line.slice(3))}
        </h2>
      );
    } else if (line.startsWith('# ')) {
      flushList(`h1-${idx}`);
      blocks.push(
        <h2 key={`h1-${idx}`} className="font-serif text-[26px] font-medium text-[#0F1D33] mt-6 mb-3">
          {renderInline(line.slice(2))}
        </h2>
      );
    } else if (/^[-*•]\s+/.test(line)) {
      if (orderedItems.length > 0) flushList(`switch-ul-${idx}`);
      listItems.push(line.replace(/^[-*•]\s+/, ''));
    } else if (/^\d+\.\s+/.test(line)) {
      if (listItems.length > 0) flushList(`switch-ol-${idx}`);
      orderedItems.push(line.replace(/^\d+\.\s+/, ''));
    } else if (line === '---' || line === '***') {
      flushList(`hr-${idx}`);
      blocks.push(<hr key={`hr-${idx}`} className="my-5 border-[#E2E8F0]" />);
    } else {
      flushList(`p-${idx}`);
      blocks.push(
        <p key={`p-${idx}`} className="text-[15px] leading-[1.7] text-[#334155] my-2.5 max-w-[70ch]">
          {renderInline(line)}
        </p>
      );
    }
  });

  flushList('final');

  return (
    <div className="text-[#0F1D33]">
      <div>{blocks}</div>
      {sources.length > 0 && (
        <div className="mt-8 pt-5 border-t border-[#E2E8F0]">
          <p className="text-xs font-medium text-[#64748B] mb-3">Verified Sources</p>
          <ul className="space-y-2">
            {sources.slice(0, 8).map((source, idx) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-[#1B3B73] hover:underline underline-offset-2"
                >
                  <span className="font-mono text-xs text-[#64748B] tabular-nums">{idx + 1}.</span>
                  <span className="truncate max-w-[46ch]">{source.title || source.url}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-70" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
