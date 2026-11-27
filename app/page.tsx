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
    <div className="flex flex-col w-full max-w-md py-24 mx-auto stretch">
      <div className="mb-6">
        <select
          className="w-full p-2 border border-zinc-300 dark:bg-zinc-900 dark:border-zinc-800 rounded"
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
          <p className="mt-1 text-sm text-red-500">{modelsError}</p>
        )}
      </div>

      {messages.map(message => (
        <div key={message.id} className="whitespace-pre-wrap">
          {message.role === 'user' ? 'User: ' : 'AI: '}
          {message.parts.map((part, i) => {
            switch (part.type) {
              case 'text':
                return <div key={`${message.id}-${i}`}>{part.text}</div>;
              case 'tool-weather':
              case 'tool-convertFahrenheitToCelsius':
                return (
                  <pre key={`${message.id}-${i}`}>
                    {JSON.stringify(part, null, 2)}
                  </pre>
                );
            }
          })}
        </div>
      ))}

      <form
        onSubmit={e => {
          e.preventDefault();
          sendMessage({ text: input }, { body: { model } });
          setInput('');
        }}
      >
        <input
          className="fixed dark:bg-zinc-900 bottom-0 w-full max-w-md p-2 mb-8 border border-zinc-300 dark:border-zinc-800 rounded shadow-xl"
          value={input}
          placeholder="Say something..."
          onChange={e => setInput(e.currentTarget.value)}
        />
      </form>
    </div>
  );
}