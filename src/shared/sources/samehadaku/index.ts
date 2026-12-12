import "server-only";

import { apiGet } from "@/shared/api/client";
import { seg, withQuery } from "@/shared/api/core";
import type { Card, ListTab, Paginated, SourceAdapter } from "../types";
import {
  episodeCard,
  normalizeDetail,
  normalizeEpisode,
  normalizeGenres,
  normalizeHome,
  normalizeList,
  normalizePagination,
  normalizeSchedule,
  normalizeServerUrl,
} from "./normalize";
import { asArray, asRecord } from "../text";

const EMPTY = { items: [], pagination: { page: 1, hasNext: false } };

const LIST_PATH: Record<Exclude<ListTab, "latest">, string> = {
  ongoing: "/samehadaku/ongoing",
  completed: "/samehadaku/completed",
  popular: "/samehadaku/popular",
  movie: "/samehadaku/movies",
};

export const samehadaku: SourceAdapter = {
  catalog: "anime",
  label: "Anime",
  tabs: ["latest", "ongoing", "completed", "popular", "movie"],

  async home() {
    const res = await apiGet("/samehadaku/home", "live");
    return normalizeHome(res.ok ? res.data : {});
  },

  async list(tab, page): Promise<Paginated<Card>> {
    if (tab === "latest") {
      const res = await apiGet(withQuery("/samehadaku/recent", { page }), "live");
      if (!res.ok) return EMPTY;
      const items = asArray(asRecord(res.data).animeList)
        .map(episodeCard)
        .filter((c) => c !== null);
      return { items, pagination: normalizePagination(res.meta, page) };
    }
    const res = await apiGet(withQuery(LIST_PATH[tab], { page }), tab === "ongoing" ? "live" : "list");
    return res.ok ? normalizeList(res.data, res.meta, page) : EMPTY;
  },

  async detail(slug) {
    const res = await apiGet(seg`/samehadaku/anime/${slug}`, "detail");
    return res.ok ? normalizeDetail(res.data, slug) : null;
  },

  async episode(slug) {
    const res = await apiGet(seg`/samehadaku/episode/${slug}`, "episode");
    return res.ok ? normalizeEpisode(res.data, slug) : null;
  },

  async search(query, page) {
    const res = await apiGet(withQuery("/samehadaku/search", { q: query, page }), "search");
    return res.ok ? normalizeList(res.data, res.meta, page) : EMPTY;
  },

  async schedule() {
    const res = await apiGet("/samehadaku/schedule", "live");
    return res.ok ? normalizeSchedule(res.data) : [];
  },

  async genres() {
    const res = await apiGet("/samehadaku/genres", "meta");
    return res.ok ? normalizeGenres(asRecord(res.data).genreList) : [];
  },

  async genre(slug, page) {
    const res = await apiGet(withQuery(seg`/samehadaku/genres/${slug}`, { page }), "list");
    return res.ok ? normalizeList(res.data, res.meta, page) : EMPTY;
  },
};

export async function resolveSamehadakuServer(serverId: string): Promise<string | undefined> {
  const res = await apiGet(seg`/samehadaku/server/${serverId}`, "server");
  return res.ok ? normalizeServerUrl(res.data) : undefined;
}
