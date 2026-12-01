export interface SafeJsonResult<T = unknown> {
  ok: boolean;
  status: number;
  isJson: boolean;
  data: T | null;
}

/**
 * Safely parses JSON only when the response Content-Type is JSON.
 * Prevents `Unexpected token 'T', "The page c"... is not valid JSON` crashes
 * when deployed on static hosting (e.g., Vercel) without Express `/api/*` routes.
 */
export async function safeFetchJson<T = Record<string, unknown>>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<SafeJsonResult<T>> {
  try {
    const res = await fetch(input, init);
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const isJson = contentType.includes('application/json') || contentType.includes('+json');
    if (!isJson) {
      return {
        ok: false,
        status: res.status,
        isJson: false,
        data: null,
      };
    }
    const data = (await res.json()) as T;
    return {
      ok: res.ok,
      status: res.status,
      isJson: true,
      data,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      isJson: false,
      data: null,
    };
  }
}
