import { useState, useRef, useEffect } from 'react';

/**
 * Input bar at the bottom of the chat window.
 *
 * Features:
 * - Auto-resizing textarea (up to 200 px tall)
 * - Enter to send, Shift+Enter to insert a newline
 * - Disabled + spinner while the assistant is streaming
 * - Error banner surfaced from the useChat hook
 *
 * @param {{
 *   onSend:      (content: string) => void,
 *   isStreaming: boolean,
 *   error:       string | null,
 * }} props
 */
export function ChatInput({ onSend, isStreaming, error }) {
  const [value, setValue] = useState('');
  const textareaRef = useRef(/** @type {HTMLTextAreaElement|null} */ (null));

  const canSend = value.trim().length > 0 && !isStreaming;

  // ── Auto-resize ──────────────────────────────────────────────────────────
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    // Reset to 'auto' first so the element can shrink, then grow to fit content.
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value]);

  // ── Actions ──────────────────────────────────────────────────────────────
  const handleSubmit = () => {
    if (!canSend) return;
    onSend(value);
    setValue('');
    // Reset height immediately so the textarea snaps back to one row.
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex-none bg-gray-900/80 backdrop-blur border-t border-gray-800/70 px-3 sm:px-6 py-3 sm:py-4">

      {/* ── Error banner ──────────────────────────────────────────────── */}
      {error && (
        <div
          role="alert"
          className="mb-3 flex items-start gap-2 text-xs text-red-300 bg-red-950/50 border border-red-900/50 rounded-xl px-3 py-2.5 animate-fade-in-up"
        >
          <svg
            className="w-4 h-4 mt-0.5 flex-none text-red-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span className="leading-relaxed">{error}</span>
        </div>
      )}

      {/* ── Textarea + send button ────────────────────────────────────── */}
      <div className="flex items-end gap-2.5">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isStreaming}
          placeholder="Send a message…"
          rows={1}
          aria-label="Message input"
          aria-multiline="true"
          className="flex-1 bg-gray-800/80 border border-gray-700/70 rounded-xl px-4 py-3 text-sm text-gray-100 placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow disabled:opacity-50 disabled:cursor-not-allowed leading-relaxed"
          style={{ maxHeight: '200px', minHeight: '44px' }}
        />

        <button
          onClick={handleSubmit}
          disabled={!canSend}
          aria-label={isStreaming ? 'Sending…' : 'Send message'}
          className="flex-none w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-gray-700/80 disabled:cursor-not-allowed flex items-center justify-center transition-colors shadow-sm shadow-indigo-600/20"
        >
          {isStreaming ? (
            /* Spinner while waiting for the first token */
            <svg
              className="w-4 h-4 text-gray-400 animate-spin"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          ) : (
            /* Paper-plane send icon */
            <svg
              className="w-4 h-4 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          )}
        </button>
      </div>

      {/* ── Keyboard hint ─────────────────────────────────────────────── */}
      <p className="mt-2 text-center text-[11px] text-gray-600 select-none">
        <kbd className="font-sans">Enter</kbd> to send
        {' · '}
        <kbd className="font-sans">Shift+Enter</kbd> for new line
      </p>
    </div>
  );
}
