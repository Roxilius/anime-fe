import type {
  DownloadGroup,
  EpisodeCard,
  EpisodePage,
  EpisodeRef,
  Genre,
  HomeData,
  InfoItem,
  Paginated,
  Pagination,
  RankedCard,
  ScheduleDay,
  SeriesCard,
  SeriesDetail,
  StreamServer,
} from "../types";
import { cardKey } from "../types";
import {
  asArray,
  asRecord,
  bySlug,
  cleanScore,
  cleanText,
  compact,
  episodeNumber,
  optText,
  paragraphs,
  posterUrl,
} from "../text";
import { isSafeHttpsUrl, isValidSlug } from "@/shared/lib/validation";

const CATALOG = "anime" as const;

/** Entri genre rusak/duplikat dari upstream yang tidak ditampilkan. */
export const HIDDEN_GENRES = new Set([
  "gaghumor",
  "romantic1",
  "spring-2023",
  "teamsports",
  "videogame",
  "vidiogame",
]);

export function normalizeGenres(raw: unknown): Genre[] {
  const seen = new Set<string>();
  const out: Genre[] = [];
  for (const g of asArray(raw)) {
    const r = asRecord(g);
    const id = cleanText(r.genreId);
    const name = cleanText(r.title);
    if (!id || !name || HIDDEN_GENRES.has(id) || seen.has(id) || !isValidSlug(id)) continue;
    seen.add(id);
    out.push({ id, name });
  }
  return out;
}

export function normalizePagination(meta: unknown, fallbackPage = 1): Pagination {
  const p = asRecord(asRecord(meta).pagination);
  const page = Number(p.currentPage);
  const total = Number(p.totalPages);
  return {
    page: Number.isFinite(page) && page > 0 ? page : fallbackPage,
    hasNext: p.hasNextPage === true,
    totalPages: Number.isFinite(total) && total > 0 ? total : undefined,
  };
}

export function seriesCard(raw: unknown): SeriesCard | null {
  const r = asRecord(raw);
  const slug = cleanText(r.animeId);
  const title = cleanText(r.title);
  if (!isValidSlug(slug) || !title) return null;
  return {
    kind: "series",
    catalog: CATALOG,
    slug,
    title,
    poster: posterUrl(r.poster),
    type: optText(r.type),
    status: optText(r.status),
    score: cleanScore(r.score),
    label: optText(r.releaseDate),
    genres: normalizeGenres(r.genreList),
  };
}

export function episodeCard(raw: unknown): EpisodeCard | null {
  const r = asRecord(raw);
  const episodeSlug = cleanText(r.episodeId);
  const title = cleanText(r.title);
  if (!isValidSlug(episodeSlug) || !title) return null;
  const seriesSlug = cleanText(r.animeId);
  return {
    kind: "episode",
    catalog: CATALOG,
    episodeSlug,
    seriesSlug: isValidSlug(seriesSlug) ? seriesSlug : undefined,
    title,
    poster: posterUrl(r.poster),
    episode: episodeNumber(r.episodes) ?? episodeNumber(episodeSlug),
    released: optText(r.releasedOn),
    landscape: true,
  };
}

export function normalizeHome(raw: unknown): HomeData {
  const d = asRecord(raw);
  const ranking: RankedCard[] = compact(
    asArray(asRecord(d.top10).animeList).map((item, i) => {
      const card = seriesCard(item);
      const rank = Number(asRecord(item).rank);
      return card ? { ...card, rank: Number.isFinite(rank) && rank > 0 ? rank : i + 1 } : null;
    }),
    cardKey,
  );
  const movies = compact(asArray(asRecord(d.movie).animeList).map(seriesCard), cardKey);
  return {
    catalog: CATALOG,
    latest: compact(asArray(asRecord(d.recent).animeList).map(episodeCard), cardKey),
    spotlight: [],
    ranking,
    sections: movies.length ? [{ title: "Movie terbaru", href: "/anime?tab=movie", items: movies }] : [],
    hotSlugs: ranking.map((c) => c.slug),
  };
}

export function normalizeList(raw: unknown, meta: unknown, page = 1): Paginated<SeriesCard> {
  return {
    items: compact(asArray(asRecord(raw).animeList).map(seriesCard), cardKey),
    pagination: normalizePagination(meta, page),
  };
}

const INFO_FIELDS: [key: string, label: string][] = [
  ["type", "Tipe"],
  ["status", "Status"],
  ["episodes", "Episode"],
  ["duration", "Durasi"],
  ["season", "Musim"],
  ["aired", "Tayang"],
  ["studios", "Studio"],
  ["producers", "Produser"],
  ["source", "Sumber"],
];

export function normalizeDetail(raw: unknown, slug: string): SeriesDetail | null {
  const d = asRecord(raw);
  const title = cleanText(d.title);
  if (!title) return null;

  const info: InfoItem[] = INFO_FIELDS.flatMap(([key, label]) => {
    const value = cleanText(d[key]);
    return value && value !== "?" ? [{ label, value }] : [];
  });

  const episodes: EpisodeRef[] = compact(
    asArray(d.episodeList).map((e) => {
      const r = asRecord(e);
      const epSlug = cleanText(r.episodeId);
      if (!isValidSlug(epSlug)) return null;
      const number = episodeNumber(r.title) ?? episodeNumber(epSlug);
      return { slug: epSlug, number, title: number ? `Episode ${number}` : cleanText(r.title) };
    }),
    bySlug,
  );
  sortEpisodesDesc(episodes);

  return {
    catalog: CATALOG,
    slug,
    title,
    altTitles: [d.japanese, d.english, d.synonyms].map(cleanText).filter((t) => t && t !== title),
    poster: posterUrl(d.poster),
    score: cleanScore(asRecord(d.score).value),
    status: optText(d.status),
    type: optText(d.type),
    synopsis: cleanSynopsis(asRecord(d.synopsis).paragraphs),
    info,
    genres: normalizeGenres(d.genreList),
    episodes,
    recommendations: [],
  };
}

/** Buang kalimat SEO "Nonton Streaming anime ... di Samehadaku!" di awal sinopsis. */
export function cleanSynopsis(raw: unknown): string[] {
  return paragraphs(raw)
    .map((p) => p.replace(/^Nonton Streaming anime .*?di Samehadaku!\s*/i, ""))
    .filter((p) => p && !/^\[.*\]$/.test(p));
}

function sortEpisodesDesc(list: EpisodeRef[]) {
  list.sort((a, b) => Number(b.number ?? -1) - Number(a.number ?? -1));
}

export function normalizeEpisode(raw: unknown, slug: string): EpisodePage | null {
  const d = asRecord(raw);
  const title = cleanText(d.title);
  if (!title) return null;

  const servers: StreamServer[] = asArray(asRecord(d.server).qualities).flatMap((q) => {
    const qr = asRecord(q);
    const quality = cleanText(qr.title);
    return compact(
      asArray(qr.serverList).map((s) => {
        const sr = asRecord(s);
        const id = cleanText(sr.serverId);
        const label = cleanText(sr.title);
        if (!isValidSlug(id) || !label) return null;
        return { id, label, quality: quality && quality !== "unknown" ? quality : undefined };
      }),
    );
  });

  const downloads: DownloadGroup[] = asArray(asRecord(d.downloadUrl).formats).flatMap((f) => {
    const fr = asRecord(f);
    const qualities = asArray(fr.qualities)
      .map((q) => {
        const qr = asRecord(q);
        const links = compact(
          asArray(qr.urls).map((u) => {
            const ur = asRecord(u);
            return isSafeHttpsUrl(ur.url) && cleanText(ur.title) ? { label: cleanText(ur.title), url: ur.url } : null;
          }),
        );
        return { quality: cleanText(qr.title), links };
      })
      .filter((q) => q.quality && q.links.length);
    const format = cleanText(fr.title);
    return format && qualities.length ? [{ format, qualities }] : [];
  });

  const seriesSlug = cleanText(d.animeId);
  const related: EpisodeRef[] = compact(
    asArray(d.recommendedEpisodeList).map((e) => {
      const r = asRecord(e);
      const epSlug = cleanText(r.episodeId);
      if (!isValidSlug(epSlug)) return null;
      const number = episodeNumber(r.title) ?? episodeNumber(epSlug);
      return { slug: epSlug, number, title: number ? `Episode ${number}` : cleanText(r.title), date: optText(r.releaseDate) };
    }),
    bySlug,
  );
  sortEpisodesDesc(related);

  const prev = cleanText(asRecord(d.prevEpisode).episodeId);
  const next = cleanText(asRecord(d.nextEpisode).episodeId);

  return {
    catalog: CATALOG,
    slug,
    title,
    seriesSlug: isValidSlug(seriesSlug) ? seriesSlug : undefined,
    seriesTitle: cleanText(title.replace(/\s+Episode\s+\d+.*$/i, "")) || undefined,
    poster: posterUrl(d.poster),
    released: optText(d.releasedOn),
    episode: episodeNumber(title) ?? episodeNumber(slug),
    defaultUrl: isSafeHttpsUrl(d.defaultStreamingUrl) ? d.defaultStreamingUrl : undefined,
    servers,
    prevSlug: d.hasPrevEpisode !== false && isValidSlug(prev) ? prev : undefined,
    nextSlug: d.hasNextEpisode !== false && isValidSlug(next) ? next : undefined,
    downloads,
    related,
    genres: normalizeGenres(d.genreList),
    synopsis: cleanSynopsis(asRecord(d.synopsis).paragraphs),
  };
}

export function normalizeServerUrl(raw: unknown): string | undefined {
  const url = asRecord(raw).url;
  return isSafeHttpsUrl(url) ? url : undefined;
}

export function normalizeSchedule(raw: unknown): ScheduleDay[] {
  return asArray(asRecord(raw).days).flatMap((day) => {
    const r = asRecord(day);
    const name = cleanText(r.day);
    if (!name) return [];
    const items = compact(
      asArray(r.animeList).map((a) => {
        const card = seriesCard(a);
        if (!card) return null;
        const genres = cleanText(asRecord(a).genres);
        return {
          ...card,
          time: optText(asRecord(a).estimation),
          genres: genres ? genres.split(/\s*,\s*/).map((g) => ({ id: slugify(g), name: g })) : [],
        };
      }),
      bySlug,
    );
    return [{ day: name, items }];
  });
}

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
