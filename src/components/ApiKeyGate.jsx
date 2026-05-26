import { useState } from 'react';

/** Icon: chat bubble */
function ChatIcon() {
  return (
    <svg
      className="w-8 h-8 text-white"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
      />
    </svg>
  );
}

/** Icon: eye (show key) */
function EyeIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );
}

/** Icon: eye-off (hide key) */
function EyeOffIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  );
}

/**
 * Full-page API key gate shown before the chat UI loads.
 *
 * The key is passed up via `onApiKeySubmit` and lives in the parent's
 * state — it never touches localStorage, a server, or any log.
 *
 * @param {{ onApiKeySubmit: (key: string) => void }} props
 */
export function ApiKeyGate({ onApiKeySubmit }) {
  const [key, setKey] = useState('');
  const [showKey, setShowKey] = useState(false);

  const canSubmit = key.trim().length > 10;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (canSubmit) onApiKeySubmit(key.trim());
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* ── Brand block ── */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 mb-4 shadow-lg shadow-indigo-600/25">
            <ChatIcon />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Groq AI Chat
          </h1>
          <p className="mt-1.5 text-sm text-gray-400">
            Powered by{' '}
            <span className="font-medium text-indigo-400">llama-3.1-8b-instant</span>
          </p>
        </div>

        {/* ── Card ── */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Key input */}
            <div>
              <label
                htmlFor="groq-api-key"
                className="block text-sm font-medium text-gray-300 mb-1.5"
              >
                Groq API Key
              </label>
              <div className="relative">
                <input
                  id="groq-api-key"
                  type={showKey ? 'text' : 'password'}
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="gsk_••••••••••••••••••••"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 pr-11 text-gray-100 placeholder-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors p-1 rounded"
                  aria-label={showKey ? 'Hide API key' : 'Show API key'}
                >
                  {showKey ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={!canSubmit}
              className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900"
            >
              Start Chatting
            </button>
          </form>

          {/* ── Session disclaimer ── */}
          <div className="mt-4 flex gap-2.5 items-start p-3.5 bg-amber-950/30 border border-amber-900/40 rounded-xl">
            <svg
              className="w-4 h-4 mt-0.5 flex-none text-amber-400/80"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-xs text-amber-200/60 leading-relaxed">
              <span className="font-semibold text-amber-200/80">Session only.</span>{' '}
              Your key is held in browser memory for this tab only. It is sent exclusively
              to <code className="text-amber-200/70">api.groq.com</code> — never to any
              other server. Closing or refreshing the tab clears it completely.
            </p>
          </div>

          {/* ── Get-a-key link ── */}
          <p className="mt-4 text-center text-xs text-gray-500">
            {"Don't have a key? "}
            <a
              href="https://console.groq.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2 transition-colors"
            >
              Get one free at console.groq.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
