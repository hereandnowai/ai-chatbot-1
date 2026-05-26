import { useChat } from '../hooks/useChat';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';

/** Icon: chat bubble */
function ChatBubbleIcon() {
  return (
    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
    </svg>
  );
}

/**
 * Root chat layout component.
 *
 * Owns the `useChat` hook so `messages`, `isStreaming`, `error`, and all
 * mutating methods are derived from one place, then fanned out to children.
 *
 * @param {{
 *   apiKey:       string,
 *   systemPrompt: string,
 *   onLogout:     () => void,
 * }} props
 */
export function ChatWindow({ apiKey, systemPrompt, onLogout }) {
  const { messages, isStreaming, error, sendMessage, clearHistory } =
    useChat({ apiKey, systemPrompt });

  const handleClear = () => {
    if (messages.length === 0) return;
    // Confirmation guard before destroying history
    if (window.confirm('Clear the entire conversation? This cannot be undone.')) {
      clearHistory();
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#0a0a0c] overflow-hidden">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header className="flex-none flex items-center justify-between px-4 py-3 bg-gray-900/80 backdrop-blur border-b border-gray-800/70 shadow-sm z-10">

        {/* Left: brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 shadow-md shadow-indigo-600/25 flex-none">
            <ChatBubbleIcon />
          </div>
          <div className="leading-tight">
            <h1 className="text-sm font-semibold text-white">Groq AI</h1>
            <p className="text-[11px] text-gray-500 font-mono">llama-3.1-8b-instant</p>
          </div>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleClear}
            disabled={messages.length === 0 || isStreaming}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-400 hover:text-gray-200 disabled:text-gray-700 disabled:cursor-not-allowed rounded-lg hover:bg-gray-800/70 active:bg-gray-700 transition-colors"
            title="Clear conversation"
            aria-label="Clear conversation"
          >
            {/* Trash icon */}
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span className="hidden sm:inline">Clear</span>
          </button>

          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-400 hover:text-gray-200 rounded-lg hover:bg-gray-800/70 active:bg-gray-700 transition-colors"
            title="Change API key"
            aria-label="Change API key"
          >
            {/* Key icon */}
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
            <span className="hidden sm:inline">Change Key</span>
          </button>
        </div>
      </header>

      {/* ── Message list ───────────────────────────────────────────────── */}
      <MessageList messages={messages} isStreaming={isStreaming} />

      {/* ── Input bar ──────────────────────────────────────────────────── */}
      <ChatInput onSend={sendMessage} isStreaming={isStreaming} error={error} />
    </div>
  );
}
