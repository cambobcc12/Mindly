import ReactMarkdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';

interface RichContentProps {
  content: string;
  className?: string;
}

/**
 * Normalizes common AI-copied math delimiters (\[ ... \] and \( ... \))
 * into remark-math delimiters ($$ ... $$ and $ ... $) without modifying
 * code fences or inline code snippets.
 */
function normalizeRichText(raw: string): string {
  const parts = raw.split(/(```[\s\S]*?```|`[^`\n]+`)/g);
  return parts
    .map((segment, idx) => {
      // Odd indices are fenced/inline code blocks — leave untouched
      if (idx % 2 === 1) return segment;
      return segment
        .replace(/\\\[([\s\S]*?)\\\]/g, (_, expr: string) => `\n$$\n${expr.trim()}\n$$\n`)
        .replace(/\\\(([\s\S]*?)\\\)/g, (_, expr: string) => `$${expr.trim()}$`);
    })
    .join('');
}

/**
 * Safely renders rich academic/article text pasted from anywhere (including
 * AI tools, Markdown, styled Unicode fonts, tables, code blocks, and LaTeX
 * math & physics formulas). Raw HTML injection is disabled (no rehype-raw).
 */
export function RichContent({ content, className = '' }: RichContentProps) {
  const normalized = normalizeRichText(content || '');

  return (
    <div className={`rich-content reading-prose ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        skipHtml
        components={{
          a: ({ href, children }) => {
            const safeHref =
              href && /^https:\/\//i.test(href.trim()) ? href.trim() : undefined;
            if (!safeHref) return <span>{children}</span>;
            return (
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--color-lapis)] underline underline-offset-4 hover:text-[var(--color-lapis-hover)] break-words"
              >
                {children}
              </a>
            );
          },
          img: ({ src, alt }) => {
            const safeSrc =
              src &&
              /^(https:\/\/[^\s]+|\/src\/assets\/images\/[a-zA-Z0-9_\-]+\.(jpg|jpeg|png|webp))$/i.test(
                src.trim(),
              )
                ? src.trim()
                : undefined;
            if (!safeSrc) return null;
            return (
              <img
                src={safeSrc}
                alt={alt || ''}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="my-5 rounded-2xl max-w-full h-auto border border-[var(--color-line)]"
              />
            );
          },
          table: ({ children }) => (
            <div className="my-5 overflow-x-auto rounded-2xl border border-[var(--color-line)] bg-white/80">
              <table className="w-full text-left border-collapse text-sm">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="py-2.5 px-3.5 border-b border-[var(--color-line)] bg-slate-50/90 font-semibold text-[var(--color-ink)]">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="py-2.5 px-3.5 border-b border-[var(--color-line)] text-[var(--color-ink-secondary)]">
              {children}
            </td>
          ),
          pre: ({ children }) => (
            <pre className="my-5 p-4 rounded-2xl bg-slate-900 text-slate-100 text-xs sm:text-sm overflow-x-auto leading-relaxed">
              {children}
            </pre>
          ),
          code: ({ className: codeClass, children }) => {
            const isBlock = Boolean(codeClass);
            if (isBlock) {
              return <code className={codeClass}>{children}</code>;
            }
            return (
              <code className="px-1.5 py-0.5 rounded-lg bg-slate-100 text-slate-800 text-[0.9em] font-mono">
                {children}
              </code>
            );
          },
          h1: ({ children }) => (
            <h2 className="editorial-display text-2xl sm:text-3xl font-bold text-[var(--color-ink)] mt-8 mb-3.5">
              {children}
            </h2>
          ),
          h2: ({ children }) => (
            <h2 className="editorial-display text-xl sm:text-2xl font-bold text-[var(--color-ink)] mt-8 mb-3">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="editorial-display text-lg sm:text-xl font-bold text-[var(--color-ink)] mt-6 mb-2.5">
              {children}
            </h3>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-5 pl-4 py-1 border-l-4 border-blue-400 bg-blue-50/60 rounded-r-2xl text-[var(--color-ink-secondary)] italic">
              {children}
            </blockquote>
          ),
          ul: ({ children }) => (
            <ul className="my-4 pl-5 space-y-1.5 list-disc text-[var(--color-ink)]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-4 pl-5 space-y-1.5 list-decimal text-[var(--color-ink)]">
              {children}
            </ol>
          ),
          p: ({ children }) => <p className="my-3.5 leading-relaxed">{children}</p>,
          hr: () => <hr className="my-7 border-[var(--color-line)]" />,
        }}
      >
        {normalized}
      </ReactMarkdown>
    </div>
  );
}
