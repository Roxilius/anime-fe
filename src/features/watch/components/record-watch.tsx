"use client";

import { useEffect } from "react";

import type { HistoryEntry } from "@/shared/history/model";
import { recordWatch } from "@/shared/history/store";

/** Catat episode yang dibuka ke riwayat lokal. Tidak merender apa pun. */
export function RecordWatch({ catalog, episodeSlug, seriesSlug, seriesTitle, poster, episode }: Omit<HistoryEntry, "at">) {
  useEffect(() => {
    recordWatch({ catalog, episodeSlug, seriesSlug, seriesTitle, poster, episode });
  }, [catalog, episodeSlug, seriesSlug, seriesTitle, poster, episode]);
  return null;
}
