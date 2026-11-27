'use client';

import { useChat } from '@ai-sdk/react';
import { useEffect, useState } from 'react';

type ModelOption = { id: string; label: string };

export default function Chat() {
  const [input, setInput] = useState('');
  const [models, setModels] = useState<ModelOption[]>([]);
  const [model, setModel] = useState('');
  const [modelsError, setModelsError] = useState<string>();
  const { messages, sendMessage } = useChat();

  useEffect(() => {
    fetch('/api/models')
      .then(res => res.json())
      .then(data => {
        setModels(data.models);
        setModel(data.defaultModel);
        setModelsError(data.error);
      })
      .catch(() => setModelsError('Could not load models'));
  }, []);

  return (
    <div className="flex flex-col w-full max-w-md pt-24 pb-72 mx-auto stretch">
      {messages.map(message => (
        <div key={message.id} className="whitespace-pre-wrap">
          {message.role === 'user' ? 'User: ' : 'AI: '}
          {message.parts.map((part, i) => {
            switch (part.type) {
              case 'text':
                return <div key={`${message.id}-${i}`}>{part.text}</div>;
            }
          })}
        </div>
      ))}

      <form
        className="fixed bottom-0 w-full max-w-md mb-8 border border-zinc-300 dark:bg-zinc-900 dark:border-zinc-800 rounded-xl shadow-xl"
        onSubmit={e => {
          e.preventDefault();
          if (!input.trim()) return;
          sendMessage({ text: input }, { body: { model } });
          setInput('');
        }}
      >
        <div className="flex items-end gap-2 p-2">
          <textarea
            className="flex-1 resize-none bg-transparent outline-none max-h-64"
            rows={4}
            value={input}
            placeholder="Say something..."
            onChange={e => setInput(e.currentTarget.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <button
            type="submit"
            disabled={!input.trim()}
            aria-label="Send message"
            className="flex items-center justify-center w-8 h-8 text-white bg-black dark:ring-1 dark:ring-zinc-600 rounded-lg disabled:opacity-40"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
        <div className="flex items-center gap-2 px-2 pb-2">
          <select
            className="max-w-full text-sm bg-transparent outline-none cursor-pointer"
            value={model}
            onChange={e => setModel(e.target.value)}
            aria-label="Model"
          >
            {models.map(m => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
          {modelsError && (
            <span className="text-xs text-red-500">{modelsError}</span>
          )}
        </div>
      </form>
    </div>
  );
}