/**
 * Bridge AI client — the ONLY outbound AI path used by agent command handlers.
 *
 * Every request goes to the same-origin Slate Career Engine backend routes
 * (server/services/career-engine-ai-routes.js), which own provider routing and
 * credentials. The standalone Career Docs server.ts is NOT used inside Slate,
 * and no provider keys or auth state pass through this client.
 */

export class BridgeAiHttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'BridgeAiHttpError';
    this.status = status;
  }
}

const MAX_ATTEMPTS = 1; // The bridge never auto-retries: callers need one deterministic outcome.

/**
 * Bridge AI routing: agent commands always go to the local-first Ollama
 * engine THROUGH the Slate backend provider router (never from the shell or
 * XELIME directly, never with external keys). Override per call if needed.
 */
export const BRIDGE_AI_PROVIDER = 'ollama';
export const BRIDGE_AI_MODEL = 'bonsai-2:latest';

export async function postAiJson<T>(route: string, body: unknown, timeoutMs = 120000): Promise<T> {
  const merged = {
    ...(body as Record<string, unknown> ?? {}),
    aiProvider: (body as { aiProvider?: string })?.aiProvider ?? BRIDGE_AI_PROVIDER,
    aiModel: (body as { aiModel?: string })?.aiModel ?? BRIDGE_AI_MODEL,
  };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(route, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(merged),
      signal: controller.signal,
      credentials: 'same-origin',
    });
    if (!res.ok) {
      let message = `HTTP ${res.status}`;
      try {
        const data = await res.json();
        if (data && typeof data.error === 'string') message = data.error;
      } catch {
        // non-JSON error body
      }
      throw new BridgeAiHttpError(res.status, message);
    }
    return (await res.json()) as T;
  } catch (error) {
    if (error instanceof BridgeAiHttpError) throw error;
    if ((error as Error)?.name === 'AbortError') {
      throw new BridgeAiHttpError(0, 'AI request timed out.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
