import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { fetchApi, TTL, type ApiResult, type TtlClass } from "./core";

/**
 * GET ke backend dengan cache Next.js ('use cache').
 *
 * - Sukses dan 404 di-cache sesuai kelas TTL, sehingga request identik tidak
 *   membebani backend/upstream.
 * - Error lain dilempar dan tidak di-cache; data lama tetap disajikan selama
 *   revalidasi di latar gagal (hingga `expire`).
 */
export async function apiGet(path: string, ttl: TtlClass): Promise<ApiResult> {
  "use cache";
  const seconds = TTL[ttl];
  cacheLife({ stale: 300, revalidate: seconds, expire: Math.max(seconds * 24, 86_400) });
  cacheTag("anime-api", `anime-api:${ttl}`);
  return fetchApi(path);
}
