import { useState, useCallback, useRef } from 'react';
import { GROQ_API_URL, GROQ_MODEL, ROLES } from '../constants';

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Maps HTTP status codes and Groq error bodies to user-friendly messages.
 *
 * @param {number} status
 * @param {{ error?: { message?: string } }} body
 * @returns {string}
 */
function parseApiError(status, body) {
  const apiMessage = body?.error?.message;
  switch (status) {
    case 401:
      return 'Invalid API key. Please check your Groq API key and try again.';
    case 403:
      return 'Access denied. Your API key may not have permission to use this model.';
    case 429:
      return 'Rate limit reached. Please wait a moment before sending another message.';
    case 502:
    case 503:
      return 'Groq service is temporarily unavailable. Please try again shortly.';
    default:
      return apiMessage ?? `Request failed (HTTP ${status}). Please try again.`;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @typedef {{ id: string, role: string, content: string, timestamp: Date }} Message
 */

/**
 * Custom hook that manages the full chat lifecycle with the Groq API.
 *
 * All API logic, SSE streaming, and message state are encapsulated here.
 * Components only call the returned methods and render the returned data —
 * no fetch calls should ever appear inside JSX.
 *
 * @param {object}  options
 * @param {string}  options.apiKey        - Groq API key supplied by the user at runtime
 * @param {string}  [options.systemPrompt] - Optional system instruction prepended to every request
 *
 * @returns {{
 *   messages:     Message[],
 *   isStreaming:  boolean,
 *   error:        string | null,
 *   sendMessage:  (content: string) => Promise<void>,
 *   clearHistory: () => void,
 * }}
 */
export function useChat({ apiKey, systemPrompt = '' }) {
  const [messages, setMessages] = useState(/** @type {Message[]} */ ([]));
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(/** @type {string|null} */ (null));

  /** Holds the AbortController for the current in-flight fetch so it can be cancelled. */
  const abortControllerRef = useRef(/** @type {AbortController|null} */ (null));

  /**
   * Sends a user message to Groq and streams the assistant reply token-by-token.
   *
   * Flow:
   *  1. Guard against concurrent requests (isStreaming).
   *  2. Append user message + an empty assistant placeholder to state.
   *  3. POST to Groq with stream: true.
   *  4. Parse the SSE ReadableStream line-by-line, accumulating tokens into the
   *     placeholder via a functional state update (safe with concurrent renders).
   *  5. On error, surface a friendly message and remove the empty placeholder.
   *
   * @param {string} content - Raw text from the input bar
   */
  const sendMessage = useCallback(
    async (content) => {
      const trimmed = content.trim();
      if (!trimmed || isStreaming) return;

      setError(null);

      // ── 1. Build local message objects ───────────────────────────────────
      const userMessage = /** @type {Message} */ ({
        id: crypto.randomUUID(),
        role: ROLES.USER,
        content: trimmed,
        timestamp: new Date(),
      });

      const assistantId = crypto.randomUUID();
      const assistantPlaceholder = /** @type {Message} */ ({
        id: assistantId,
        role: ROLES.ASSISTANT,
        content: '',
        timestamp: new Date(),
      });

      setMessages((prev) => [...prev, userMessage, assistantPlaceholder]);
      setIsStreaming(true);

      // ── 2. Build the messages array for the API ──────────────────────────
      // `messages` is read from the closure at call-time (up-to-date via dep array).
      const apiMessages = [
        ...(systemPrompt
          ? [{ role: ROLES.SYSTEM, content: systemPrompt }]
          : []),
        ...messages.map(({ role, content: c }) => ({ role, content: c })),
        { role: ROLES.USER, content: trimmed },
      ];

      abortControllerRef.current = new AbortController();

      try {
        // ── 3. Fetch with streaming ────────────────────────────────────────
        const response = await fetch(GROQ_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: GROQ_MODEL,
            messages: apiMessages,
            stream: true,
            temperature: 0.7,
            max_tokens: 2048,
          }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          const errorBody = await response.json().catch(() => ({}));
          throw new Error(parseApiError(response.status, errorBody));
        }

        // ── 4. Parse SSE stream ────────────────────────────────────────────
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        // eslint-disable-next-line no-constant-condition
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          // Decode chunk and append to the line buffer.
          // { stream: true } lets TextDecoder handle multi-byte chars split across chunks.
          buffer += decoder.decode(value, { stream: true });

          // Split on newlines; keep the last (potentially incomplete) line in the buffer.
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine.startsWith('data: ')) continue;

            const data = trimmedLine.slice(6);
            if (data === '[DONE]') break;

            try {
              const parsed = JSON.parse(data);
              const delta = parsed.choices?.[0]?.delta?.content;
              if (delta) {
                // Functional update: safely accumulates tokens regardless of render batching.
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantId
                      ? { ...msg, content: msg.content + delta }
                      : msg,
                  ),
                );
              }
            } catch {
              // Skip any malformed JSON lines in the stream.
            }
          }
        }
      } catch (err) {
        // AbortError is intentional (clearHistory / unmount); suppress it silently.
        if (err.name === 'AbortError') return;

        setError(err.message ?? 'An unexpected error occurred. Please try again.');

        // Remove the empty placeholder so the UI does not show a blank assistant bubble.
        setMessages((prev) =>
          prev.filter(
            (msg) => !(msg.id === assistantId && msg.content === ''),
          ),
        );
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    // Re-create whenever messages, apiKey, systemPrompt, or isStreaming changes
    // so the closure always captures the latest conversation history.
    [apiKey, isStreaming, messages, systemPrompt],
  );

  /**
   * Clears all messages, cancels any in-flight request, and resets error state.
   * Safe to call at any time — including while streaming.
   */
  const clearHistory = useCallback(() => {
    abortControllerRef.current?.abort();
    setMessages([]);
    setError(null);
    setIsStreaming(false);
  }, []);

  return { messages, isStreaming, error, sendMessage, clearHistory };
}
