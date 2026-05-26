import { useState } from 'react';
import { ApiKeyGate } from './components/ApiKeyGate';
import { ChatWindow } from './components/ChatWindow';

const SYSTEM_PROMPT = `You are a helpful, knowledgeable, and concise AI assistant powered by Groq.

Guidelines:
- Be clear, accurate, and direct. Prefer short answers unless depth is requested.
- When writing code, always specify the programming language for syntax highlighting.
- Format lists, tables, and headings using Markdown when it improves readability.
- If you are unsure about something, say so rather than guessing.
- Be friendly but professional.`;

export default function App() {
  const [apiKey, setApiKey] = useState('');

  return !apiKey ? (
    <ApiKeyGate onApiKeySubmit={setApiKey} />
  ) : (
    <ChatWindow
      apiKey={apiKey}
      systemPrompt={SYSTEM_PROMPT}
      onLogout={() => setApiKey('')}
    />
  );
}
