/** Groq OpenAI-compatible chat completions endpoint */
export const GROQ_API_URL =
  'https://api.groq.com/openai/v1/chat/completions';

/** Model to use for all requests */
export const GROQ_MODEL = 'llama-3.1-8b-instant';

/** Message role constants — avoids magic strings throughout the codebase */
export const ROLES = Object.freeze({
  USER: 'user',
  ASSISTANT: 'assistant',
  SYSTEM: 'system',
});
