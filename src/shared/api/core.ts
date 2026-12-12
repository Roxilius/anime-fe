/** Kelas TTL, mengikuti kelas cache di backend (internal/catalog/routes.go). */
export const TTL = {
  live: 300,
  search: 600,
  server: 600,
  list: 900,
  episode: 900,
  detail: 1800,
  index: 21_600,
  meta: 86_400,
} as const;

export type TtlClass = keyof typeof TTL;

export interface ApiMeta {
  source?: string;
  cached?: boolean;
  stale?: boolean;
  pagination?: unknown;
  page?: unknown;
}

export type ApiResult = { ok: true; data: unknown; meta: ApiMeta } | { ok: false; status: 404 };

export class ApiError extends Error {
  readonly status: number;
  readonly retryAfter?: number;

  constructor(status: number, message: string, retryAfter?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.retryAfter = retryAfter;
  }

  get busy(): boolean {
    return this.status === 429 || this.status === 503;
  }
}

const TIMEOUT_MS = 45_000;
const API_PREFIX = "/api/v1/anime";

export function apiBaseUrl(env: Record<string, string | undefined> = process.env): string {
  const raw = env.ANIME_API_URL?.trim();
  if (!raw) throw new Error("ANIME_API_URL belum di-set (lihat .env.example)");
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("ANIME_API_URL bukan URL yang valid");
  }
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) {
    throw new Error("ANIME_API_URL wajib https");
  }
  return url.origin + url.pathname.replace(/\/+$/, "");
}

interface FetchOptions {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

/**
 * GET ke `/api/v1/anime{path}`. 404 dikembalikan sebagai nilai (boleh di-cache);
 * kegagalan lain dilempar sebagai ApiError (tidak di-cache).
 */
export async function fetchApi(path: string, opts: FetchOptions = {}): Promise<ApiResult> {
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("..")) {
    throw new ApiError(400, "path tidak valid");
  }
  const base = opts.baseUrl ?? apiBaseUrl();
  const doFetch = opts.fetchImpl ?? fetch;

  let res: Response;
  try {
    res = await doFetch(`${base}${API_PREFIX}${path}`, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    const timeout = err instanceof DOMException && err.name === "TimeoutError";
    throw new ApiError(504, timeout ? "backend timeout" : "backend tidak bisa dihubungi");
  }

  if (res.status === 404) return { ok: false, status: 404 };

  let body: { success?: boolean; data?: unknown; meta?: ApiMeta; message?: string } | null = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }

  if (!res.ok || !body || body.success !== true) {
    const retry = Number(res.headers.get("retry-after"));
    const message = body?.message ?? `backend membalas HTTP ${res.status}`;
    throw new ApiError(res.ok ? 502 : res.status, message, Number.isFinite(retry) && retry > 0 ? retry : undefined);
  }

  return { ok: true, data: body.data, meta: body.meta ?? {} };
}

/** Gabungkan path dengan segmen yang di-escape, mis. seg`/samehadaku/anime/${slug}`. */
export function seg(strings: TemplateStringsArray, ...values: (string | number)[]): string {
  return strings.reduce(
    (out, s, i) => out + s + (i < values.length ? encodeURIComponent(String(values[i])) : ""),
    "",
  );
}

export function withQuery(path: string, query: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== "") params.set(k, String(v));
  }
  const qs = params.toString().replace(/\+/g, "%20");
  return qs ? `${path}?${qs}` : path;
}
