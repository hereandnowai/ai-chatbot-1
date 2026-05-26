import { useEffect, useRef } from 'react';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { ROLES } from '../constants';

/**
 * Scrollable message list with "smart scroll" — auto-scrolls to the latest
 * message only when the user is already near the bottom, so reading older
 * messages is never interrupted by a streaming response.
 *
 * @param {{
 *   messages:    import('../hooks/useChat').Message[],
 *   isStreaming: boolean,
 * }} props
 */
export function MessageList({ messages, isStreaming }) {
  const containerRef = useRef(/** @type {HTMLDivElement|null} */ (null));
  const bottomRef = useRef(/** @type {HTMLDivElement|null} */ (null));

  /**
   * True when the user is within 120 px of the bottom.
   * Stored in a ref (not state) so scroll handler never causes re-renders.
   */
  const isNearBottomRef = useRef(true);

  // ── Track scroll position ────────────────────────────────────────────────
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      isNearBottomRef.current = scrollHeight - scrollTop - clientHeight < 120;
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  // ── Auto-scroll on new content ───────────────────────────────────────────
  useEffect(() => {
    if (isNearBottomRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Show the typing indicator only while the assistant placeholder is still empty.
  // Once the first token arrives, the bubble handles its own streaming cursor.
  const showTypingIndicator =
    isStreaming &&
    messages.length > 0 &&
    messages[messages.length - 1].role === ROLES.ASSISTANT &&
    messages[messages.length - 1].content === '';

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto px-3 sm:px-6 py-6 space-y-1"
      role="log"
      aria-label="Conversation"
      aria-live="polite"
      aria-atomic="false"
    >
      {messages.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {messages.map((message, index) => (
            <MessageBubble
              key={message.id}
              message={message}
              isStreaming={
                isStreaming &&
                index === messages.length - 1 &&
                message.role === ROLES.ASSISTANT
              }
            />
          ))}

          {showTypingIndicator && <TypingIndicator />}
        </>
      )}

      {/* Invisible anchor for smooth-scroll target */}
      <div ref={bottomRef} className="h-px" aria-hidden="true" />
    </div>
  );
}

/** Shown when the conversation has no messages yet. */
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[60vh] text-center select-none px-4">
      <div
        className="text-5xl mb-4 opacity-60"
        role="img"
        aria-label="Speech bubble"
      >
        💬
      </div>
      <h2 className="text-base font-semibold text-gray-300 mb-2">
        Start a conversation
      </h2>
      <p className="text-sm text-gray-500 max-w-xs leading-relaxed">
        Ask anything — responses stream in real time via{' '}
        <span className="text-gray-400 font-medium">Groq</span>.
      </p>
    </div>
  );
}
