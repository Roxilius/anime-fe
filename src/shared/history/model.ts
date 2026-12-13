import { isCatalog, type CatalogId } from "@/shared/sources/types";
import { isSafeHttpsUrl, isValidSlug } from "@/shared/lib/validation";
import { dayLabel } from "@/shared/lib/time";

export const HISTORY_LIMIT = 200;
export const SEARCH_LIMIT = 6;

export interface HistoryEntry {
  catalog: CatalogId;
  episodeSlug: string;
  seriesSlug?: string;
  seriesTitle: string;
  poster?: string;
  episode?: string;
  /** Epoch ms saat episode dibuka. */
  at: number;
}

const str = (v: unknown, max = 300) => (typeof v === "string" && v.length <= max ? v : undefined);

function parseEntry(raw: unknown): HistoryEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const catalog = str(r.catalog);
  const episodeSlug = str(r.episodeSlug);
  const seriesTitle = str(r.seriesTitle);
  const at = typeof r.at === "number" && Number.isFinite(r.at) ? r.at : NaN;
  if (!catalog || !isCatalog(catalog) || !isValidSlug(episodeSlug) || !seriesTitle || Number.isNaN(at)) return null;
  const seriesSlug = str(r.seriesSlug);
  const poster = str(r.poster, 2048);
  const episode = str(r.episode, 12);
  return {
    catalog,
    episodeSlug,
    seriesSlug: isValidSlug(seriesSlug) ? seriesSlug : undefined,
    seriesTitle,
    poster: isSafeHttpsUrl(poster) ? poster : undefined,
    episode,
    at,
  };
}

/** Isi localStorage bisa rusak atau diubah manual: buang entri yang tidak valid. */
export function parseHistory(raw: unknown): HistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(parseEntry).filter((e): e is HistoryEntry => e !== null).slice(0, HISTORY_LIMIT);
}

const sameEpisode = (a: HistoryEntry, b: Pick<HistoryEntry, "catalog" | "episodeSlug">) =>
  a.catalog === b.catalog && a.episodeSlug === b.episodeSlug;

/** Entri terbaru di depan; episode yang sama dipindah ke depan, bukan digandakan. */
export function addEntry(list: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  return [entry, ...list.filter((e) => !sameEpisode(e, entry))].slice(0, HISTORY_LIMIT);
}

export function removeEntry(list: HistoryEntry[], target: Pick<HistoryEntry, "catalog" | "episodeSlug">): HistoryEntry[] {
  return list.filter((e) => !sameEpisode(e, target));
}

export const seriesKey = (e: Pick<HistoryEntry, "catalog" | "seriesSlug" | "seriesTitle">) =>
  `${e.catalog}:${e.seriesSlug ?? e.seriesTitle}`;

/** Episode terakhir yang dibuka untuk tiap seri, urut dari yang paling baru. */
export function latestPerSeries(list: HistoryEntry[]): HistoryEntry[] {
  const seen = new Set<string>();
  return list.filter((e) => {
    const k = seriesKey(e);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function groupByDay(list: HistoryEntry[], now: number): { label: string; entries: HistoryEntry[] }[] {
  const groups: { label: string; entries: HistoryEntry[] }[] = [];
  for (const e of list) {
    const label = dayLabel(e.at, now);
    const last = groups.at(-1);
    if (last?.label === label) last.entries.push(e);
    else groups.push({ label, entries: [e] });
  }
  return groups;
}

export function parseSearches(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((q): q is string => typeof q === "string" && q.trim().length >= 2 && q.length <= 100)
    .slice(0, SEARCH_LIMIT);
}

export function addSearch(list: string[], q: string): string[] {
  const query = q.trim().toLowerCase();
  if (query.length < 2) return list;
  return [query, ...list.filter((x) => x !== query)].slice(0, SEARCH_LIMIT);
}
