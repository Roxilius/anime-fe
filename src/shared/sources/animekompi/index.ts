import "server-only";

import { apiGet } from "@/shared/api/client";
import { seg, withQuery } from "@/shared/api/core";
import type { Card, ListTab, Paginated, SourceAdapter } from "../types";
import {
  normalizeDetail,
  normalizeEpisode,
  normalizeEpisodeList,
  normalizeGenres,
  normalizeHome,
  normalizeList,
  normalizeSchedule,
} from "./normalize";

const EMPTY = { items: [], pagination: { page: 1, hasNext: false } };

const LIST_PATH: Record<Exclude<ListTab, "latest">, string> = {
  ongoing: "/animekompi/status/ongoing",
  completed: "/animekompi/status/completed",
  popular: "/animekompi/order/popular",
  movie: "/animekompi/movie",
};

export const animekompi: SourceAdapter = {
  catalog: "anime",
  label: "Anime",
  tabs: ["latest", "ongoing", "completed", "popular", "movie"],

  async home() {
    const res = await apiGet("/animekompi/home", "live");
    return normalizeHome(res.ok ? res.data : {});
  },

  async list(tab, page): Promise<Paginated<Card>> {
    if (tab === "latest") {
      const res = await apiGet(withQuery("/animekompi/terbaru", { page }), "live");
      return res.ok ? normalizeEpisodeList(res.data, res.meta, page) : EMPTY;
    }
    const res = await apiGet(withQuery(LIST_PATH[tab], { page }), tab === "ongoing" ? "live" : "list");
    return res.ok ? normalizeList(res.data, res.meta, page) : EMPTY;
  },

  async detail(slug) {
    const res = await apiGet(seg`/animekompi/detail/${slug}`, "detail");
    return res.ok ? normalizeDetail(res.data, slug) : null;
  },

  async episode(slug) {
    const res = await apiGet(seg`/animekompi/episode/${slug}`, "episode");
    return res.ok ? normalizeEpisode(res.data, slug) : null;
  },

  async search(query, page) {
    const res = await apiGet(withQuery("/animekompi/search", { q: query, page }), "search");
    return res.ok ? normalizeList(res.data, res.meta, page) : EMPTY;
  },

  async schedule() {
    const res = await apiGet("/animekompi/schedule", "live");
    return res.ok ? normalizeSchedule(res.data) : [];
  },

  async genres() {
    const res = await apiGet("/animekompi/genres", "meta");
    return res.ok ? normalizeGenres(res.data) : [];
  },

  async genre(slug, page) {
    const res = await apiGet(withQuery(seg`/animekompi/genre/${slug}`, { page }), "list");
    return res.ok ? normalizeList(res.data, res.meta, page) : EMPTY;
  },
};
