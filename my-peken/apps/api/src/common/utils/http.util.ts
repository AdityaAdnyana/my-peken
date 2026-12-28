export const DEFAULT_HTTP_TIMEOUT_MS = 8000;

export async function fetchWithTimeout(
  url: string,
  init: Omit<RequestInit, 'signal'> = {},
  timeoutMs = DEFAULT_HTTP_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}
