import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { ROLES } from '../constants';

// ─────────────────────────────────────────────────────────────────────────────
// Copy-to-clipboard button (used inside code blocks)
// ─────────────────────────────────────────────────────────────────────────────

/** @param {{ text: string }} props */
function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in some sandboxed contexts — fail silently.
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-gray-200 transition-colors"
      aria-label={copied ? 'Copied!' : 'Copy code'}
    >
      {copied ? (
        <>
          <svg className="w-3 h-3 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          <span className="text-green-400">Copied!</span>
        </>
      ) : (
        <>
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          <span>Copy</span>
        </>
      )}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Custom react-markdown renderers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Builds the react-markdown `components` map.
 *
 * Code block detection: if `className` matches `language-xxx`, it's a fenced
 * block and gets routed to SyntaxHighlighter + CopyButton. Otherwise it's
 * an inline backtick and gets styled minimally.
 *
 * The `pre` renderer is stripped to avoid double-wrapping, since
 * SyntaxHighlighter renders its own container.
 */
const markdownComponents = {
  // Fenced code blocks and inline code
  code({ node, className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || '');
    const language = match?.[1] ?? '';
    const codeText = String(children).replace(/\n$/, '');

    if (match) {
      return (
        <div className="my-3 rounded-xl overflow-hidden border border-gray-700/70 text-[0.8125rem]">
          {/* Code block header: language label + copy button */}
          <div className="flex items-center justify-between px-4 py-2 bg-[#16161e] border-b border-gray-700/70">
            <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wide">
              {language}
            </span>
            <CopyButton text={codeText} />
          </div>
          <SyntaxHighlighter
            language={language}
            style={oneDark}
            PreTag="div"
            customStyle={{
              margin: 0,
              borderRadius: 0,
              fontSize: 'inherit',
              background: '#13131a',
              padding: '1rem',
            }}
            codeTagProps={{ style: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace' } }}
          >
            {codeText}
          </SyntaxHighlighter>
        </div>
      );
    }

    // Inline code
    return (
      <code
        className="bg-gray-700/60 text-indigo-300 rounded px-1.5 py-0.5 text-[0.8em] font-mono"
        {...props}
      >
        {children}
      </code>
    );
  },

  // Strip the outer <pre> — SyntaxHighlighter renders its own wrapper.
  pre({ children }) {
    return <>{children}</>;
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// MessageBubble
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Renders a single chat message with role-appropriate styling.
 *
 * - User messages: right-aligned, indigo bubble, plain text
 * - Assistant messages: left-aligned, dark bubble, full markdown rendering
 *
 * The `isStreaming` flag adds a blinking cursor after the last character
 * while tokens are still arriving, giving clear visual feedback.
 *
 * @param {{
 *   message:     import('../hooks/useChat').Message,
 *   isStreaming: boolean,
 * }} props
 */
export function MessageBubble({ message, isStreaming }) {
  const isUser = message.role === ROLES.USER;

  return (
    <div
      className={`
        flex gap-2.5 py-1 animate-fade-in-up
        ${isUser ? 'justify-end' : 'justify-start'}
      `}
    >
      {/* ── Assistant avatar ─────────────────────────────────────────── */}
      {!isUser && (
        <div className="flex-none self-start mt-1.5">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-[11px] font-bold text-white shadow-md shadow-indigo-600/30 select-none">
            AI
          </div>
        </div>
      )}

      {/* ── Message bubble ───────────────────────────────────────────── */}
      <div
        className={`
          max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm shadow-sm
          ${isUser
            ? 'bg-indigo-600 text-white rounded-tr-sm'
            : 'bg-[#1c1c24] text-gray-100 rounded-tl-sm border border-gray-700/60'
          }
        `}
      >
        {isUser ? (
          // User messages: plain text, preserve whitespace/newlines
          <p className="whitespace-pre-wrap break-words leading-relaxed">
            {message.content}
          </p>
        ) : (
          // Assistant messages: full markdown + optional streaming cursor
          <div className="markdown-content">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
              {message.content}
            </ReactMarkdown>

            {/* Blinking cursor while tokens arrive */}
            {isStreaming && message.content.length > 0 && (
              <span
                className="inline-block w-[2px] h-[1em] bg-gray-300 ml-0.5 align-middle animate-cursor-blink"
                aria-hidden="true"
              />
            )}
          </div>
        )}
      </div>

      {/* ── User avatar ──────────────────────────────────────────────── */}
      {isUser && (
        <div className="flex-none self-start mt-1.5">
          <div className="w-7 h-7 rounded-lg bg-gray-700 flex items-center justify-center select-none">
            <svg className="w-4 h-4 text-gray-300" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
