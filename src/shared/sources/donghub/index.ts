import "server-only";

import { apiGet } from "@/shared/api/client";
import { seg, withQuery } from "@/shared/api/core";
import type { ListTab, SourceAdapter } from "../types";
import {
  DONGHUA_GENRES,
  normalizeDetail,
  normalizeEpisode,
  normalizeHome,
  normalizeList,
  normalizeSchedule,
  normalizeSeriesList,
} from "./normalize";

const EMPTY = { items: [], pagination: { page: 1, hasNext: false } };

const LIST_PATH: Record<ListTab, (page: number) => string> = {
  latest: (page) => withQuery("/donghub/latest", { page }),
  ongoing: (page) => withQuery("/donghub/list", { status: "ongoing", page }),
  completed: (page) => withQuery("/donghub/list", { status: "completed", page }),
  popular: (page) => withQuery("/donghub/popular", { page }),
  movie: (page) => withQuery("/donghub/movie", { page }),
};

export const donghub: SourceAdapter = {
  catalog: "donghua",
  label: "Donghua",
  tabs: ["latest", "ongoing", "completed", "popular", "movie"],

  async home() {
    const res = await apiGet("/donghub/home", "live");
    return normalizeHome(res.ok ? res.data : {});
  },

  async list(tab, page) {
    const res = await apiGet(LIST_PATH[tab](page), tab === "latest" || tab === "ongoing" ? "live" : "list");
    return res.ok ? normalizeList(res.data, res.meta, page) : EMPTY;
  },

  async detail(slug) {
    const res = await apiGet(seg`/donghub/detail/${slug}`, "detail");
    return res.ok ? normalizeDetail(res.data, slug) : null;
  },

  async episode(slug) {
    const res = await apiGet(seg`/donghub/episode/${slug}`, "episode");
    return res.ok ? normalizeEpisode(res.data, slug) : null;
  },

  async search(query, page) {
    const res = await apiGet(withQuery(seg`/donghub/search/${query}`, { page }), "search");
    return res.ok ? normalizeSeriesList(res.data, res.meta, page) : EMPTY;
  },

  async schedule() {
    const res = await apiGet("/donghub/schedule", "live");
    return res.ok ? normalizeSchedule(res.data) : [];
  },

  async genres() {
    return DONGHUA_GENRES;
  },

  async genre(slug, page) {
    const res = await apiGet(withQuery(seg`/donghub/genre/${slug}`, { page }), "list");
    return res.ok ? normalizeSeriesList(res.data, res.meta, page) : EMPTY;
  },
};
