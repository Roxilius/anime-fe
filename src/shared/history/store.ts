"use client";

import { useMemo } from "react";

import type { CatalogId } from "@/shared/sources/types";
import { createLocalStore } from "@/shared/storage/local-store";
import {
  addEntry,
  addSearch,
  parseHistory,
  parseSearches,
  removeEntry,
  type HistoryEntry,
} from "./model";

// Riwayat dan pencarian terakhir hanya disimpan di perangkat ini; tidak ada akun.
const history = createLocalStore<HistoryEntry[]>("roxilius:history:v1", parseHistory, []);
const searches = createLocalStore<string[]>("roxilius:searches:v1", parseSearches, []);

export const useHistory = history.useValue;
export const useRecentSearches = searches.useValue;

export interface SeriesProgress {
  /** Episode yang pernah dibuka. */
  watched: ReadonlySet<string>;
  /** Episode terakhir yang dibuka untuk seri ini. */
  last: HistoryEntry | null;
}

const EMPTY_PROGRESS: SeriesProgress = { watched: new Set(), last: null };

/** Riwayat untuk satu seri; kosong saat render server dan sebelum hydrate. */
export function useSeriesProgress(catalog: CatalogId, seriesSlug: string | undefined): SeriesProgress {
  const list = useHistory();
  return useMemo(() => {
    if (!list || !seriesSlug) return EMPTY_PROGRESS;
    const mine = list.filter((e) => e.catalog === catalog && e.seriesSlug === seriesSlug);
    return mine.length ? { watched: new Set(mine.map((e) => e.episodeSlug)), last: mine[0] } : EMPTY_PROGRESS;
  }, [list, catalog, seriesSlug]);
}

export function recordWatch(entry: Omit<HistoryEntry, "at">) {
  history.update((list) => addEntry(list, { ...entry, at: Date.now() }));
}

export function forgetWatch(target: Pick<HistoryEntry, "catalog" | "episodeSlug">) {
  history.update((list) => removeEntry(list, target));
}

export function clearHistory() {
  history.write([]);
}

export function recordSearch(q: string) {
  searches.update((list) => addSearch(list, q));
}

export function clearSearches() {
  searches.write([]);
}
