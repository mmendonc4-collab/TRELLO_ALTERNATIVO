import React from 'react';

interface SimpleMarkdownProps {
  content: string;
  className?: string;
}

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-slate-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-slate-800/90 text-cobalt-300 font-mono text-[0.85em] border border-slate-700/70"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-slate-300">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const SimpleMarkdown: React.FC<SimpleMarkdownProps> = ({ content, className = '' }) => {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let listBuffer: string[] = [];
  let quoteBuffer: string[] = [];

  const flushList = (keyPrefix: number) => {
    if (listBuffer.length === 0) return;
    elements.push(
      <ul key={`ul-${keyPrefix}`} className="list-disc pl-5 space-y-1 my-2 text-slate-300">
        {listBuffer.map((item, i) => (
          <li key={i} className="leading-relaxed">
            {renderInline(item)}
          </li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  const flushQuote = (keyPrefix: number) => {
    if (quoteBuffer.length === 0) return;
    elements.push(
      <blockquote
        key={`bq-${keyPrefix}`}
        className="border-l-2 border-cobalt-500/70 bg-slate-900/70 pl-3 pr-2 py-2 my-2 rounded-r-md text-slate-300 text-xs leading-relaxed space-y-1"
      >
        {quoteBuffer.map((qLine, i) => (
          <p key={i}>{renderInline(qLine)}</p>
        ))}
      </blockquote>
    );
    quoteBuffer = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();

    if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
      flushQuote(idx);
      listBuffer.push(trimmed.slice(2));
      return;
    }

    if (trimmed.startsWith('> ')) {
      flushList(idx);
      quoteBuffer.push(trimmed.slice(2));
      return;
    }

    flushList(idx);
    flushQuote(idx);

    if (!trimmed) {
      elements.push(<div key={`sp-${idx}`} className="h-1.5" />);
      return;
    }

    if (trimmed === '---') {
      elements.push(<hr key={`hr-${idx}`} className="my-3 border-slate-700/70" />);
      return;
    }

    if (trimmed.startsWith('### ')) {
      elements.push(
        <h4 key={`h3-${idx}`} className="text-sm font-semibold text-slate-100 mt-3 mb-1">
          {renderInline(trimmed.slice(4))}
        </h4>
      );
      return;
    }

    if (trimmed.startsWith('## ')) {
      elements.push(
        <h3 key={`h2-${idx}`} className="text-[15px] font-semibold text-white mt-3 mb-1.5">
          {renderInline(trimmed.slice(3))}
        </h3>
      );
      return;
    }

    elements.push(
      <p key={`p-${idx}`} className="leading-relaxed text-slate-300 my-1">
        {renderInline(trimmed)}
      </p>
    );
  });

  flushList(lines.length + 1);
  flushQuote(lines.length + 2);

  return <div className={`text-sm ${className}`}>{elements}</div>;
};
