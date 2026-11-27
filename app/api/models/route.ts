import {
  ALIAS_MODELS,
  DEFAULT_MODEL,
  PROVIDER_PREFIX,
} from '@/lib/ai/providers';

/** Lists the models available on the LiteLLM proxy (key stays server-side). */
export async function GET() {
  const baseURL = process.env.LITELLM_BASE_URL?.replace(/\/+$/, '');
  const models = [...ALIAS_MODELS];
  let error: string | undefined;

  if (!baseURL || !process.env.LITELLM_API_KEY) {
    error = 'LITELLM_BASE_URL / LITELLM_API_KEY not configured';
  } else {
    try {
      const res = await fetch(`${baseURL}/models`, {
        headers: { Authorization: `Bearer ${process.env.LITELLM_API_KEY}` },
        cache: 'no-store',
      });
      if (!res.ok) {
        error = `LiteLLM responded with ${res.status}`;
      } else {
        const json = (await res.json()) as { data?: { id: string }[] };
        for (const { id } of json.data ?? []) {
          models.push({ id: `${PROVIDER_PREFIX}${id}`, label: id });
        }
      }
    } catch {
      error = 'Could not reach LiteLLM';
    }
  }

  return Response.json({ models, defaultModel: DEFAULT_MODEL, error });
}
