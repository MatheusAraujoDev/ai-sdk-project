import { createOpenAI } from '@ai-sdk/openai';
import {
  createProviderRegistry,
  customProvider,
  defaultSettingsMiddleware,
  wrapLanguageModel,
} from 'ai';

/**
 * Base LiteLLM client. `.chat(...)` targets the OpenAI-compatible
 * /chat/completions endpoint, which LiteLLM supports for every backend.
 */
const litellmClient = createOpenAI({
  baseURL: process.env.LITELLM_BASE_URL,
  apiKey: process.env.LITELLM_API_KEY,
});

/**
 * Custom provider with friendly aliases. Keys are the names the app uses;
 * values are LiteLLM "public model names". Any other ID is resolved through
 * the fallback, so every model exposed by the LiteLLM proxy is usable as
 * `litellm:<public-model-name>`.
 */
export const litellm = customProvider({
  languageModels: {
    // bedrock/claude-sonnet-latest -> global.anthropic.claude-sonnet-5-5
    sonnet: litellmClient.chat('bedrock/claude-sonnet-latest'),

    // Same model with different default settings (via middleware).
    'sonnet-precise': wrapLanguageModel({
      model: litellmClient.chat('bedrock/claude-sonnet-latest'),
      middleware: defaultSettingsMiddleware({
        settings: { temperature: 0 },
      }),
    }),
  },
  fallbackProvider: {
    ...litellmClient,
    languageModel: (modelId: string) => litellmClient.chat(modelId),
  },
});

/**
 * Registry of all providers. Address models as `provider:model`,
 * e.g. `registry.languageModel('litellm:sonnet')`.
 * Add more providers here as the app grows.
 */
export const registry = createProviderRegistry({ litellm });

export const PROVIDER_PREFIX = 'litellm:';

export const DEFAULT_MODEL = `${PROVIDER_PREFIX}sonnet`;

/** Aliases defined above, shown first in the UI. */
export const ALIAS_MODELS = [
  { id: `${PROVIDER_PREFIX}sonnet`, label: 'sonnet (alias)' },
  { id: `${PROVIDER_PREFIX}sonnet-precise`, label: 'sonnet-precise (alias, temp 0)' },
];

/** Resolve a (possibly untrusted) model ID to a language model. */
export function getLanguageModel(modelId?: unknown) {
  const id =
    typeof modelId === 'string' &&
    modelId.startsWith(PROVIDER_PREFIX) &&
    modelId.length > PROVIDER_PREFIX.length
      ? modelId
      : DEFAULT_MODEL;
  return registry.languageModel(id as `litellm:${string}`);
}
