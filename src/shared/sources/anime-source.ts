export const ANIME_SOURCE_IDS = ["animekompi", "samehadaku"] as const;

export type AnimeSourceId = (typeof ANIME_SOURCE_IDS)[number];

export const DEFAULT_ANIME_SOURCE: AnimeSourceId = "animekompi";

/** Nilai tak dikenal dilempar agar salah ketik di env langsung ketahuan. */
export function animeSourceId(env: Record<string, string | undefined> = process.env): AnimeSourceId {
  const raw = env.ANIME_SOURCE?.trim().toLowerCase();
  if (!raw) return DEFAULT_ANIME_SOURCE;
  if ((ANIME_SOURCE_IDS as readonly string[]).includes(raw)) return raw as AnimeSourceId;
  throw new Error(`ANIME_SOURCE "${raw}" tidak dikenal (pilihan: ${ANIME_SOURCE_IDS.join(", ")})`);
}
