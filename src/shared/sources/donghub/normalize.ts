import type {
  Card,
  EpisodeCard,
  EpisodePage,
  EpisodeRef,
  Genre,
  HomeData,
  InfoItem,
  Paginated,
  Pagination,
  ScheduleDay,
  ScheduleItem,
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
  firstTitle,
  optText,
  paragraphs,
  posterUrl,
} from "../text";
import { isSafeHttpsUrl, isValidSlug } from "@/shared/lib/validation";

const CATALOG = "donghua" as const;

/**
 * Donghub tidak punya endpoint daftar genre. Daftar ini hanya berisi slug yang
 * terbukti ada di respons Donghub; genre lain tetap bisa dibuka dari chip di
 * halaman detail.
 */
export const DONGHUA_GENRES: Genre[] = [
  { id: "action", name: "Action" },
  { id: "adventure", name: "Adventure" },
  { id: "fantasy", name: "Fantasy" },
];

const DAY_ID: Record<string, string> = {
  monday: "Senin",
  tuesday: "Selasa",
  wednesday: "Rabu",
  thursday: "Kamis",
  friday: "Jumat",
  saturday: "Sabtu",
  sunday: "Minggu",
};

const EPISODE_SLUG = /-episode-\d+/i;

function meaningful(value: unknown): string | undefined {
  const s = optText(value);
  return s && !/^(unknown|-|\?+)$/i.test(s) ? s : undefined;
}

export function normalizePagination(meta: unknown, fallbackPage = 1): Pagination {
  const p = asRecord(asRecord(meta).pagination);
  const page = Number(p.current_page);
  return {
    page: Number.isFinite(page) && page > 0 ? page : fallbackPage,
    hasNext: p.has_next === true,
  };
}

/** Genre dari {name, slug} atau {name, url: ".../genres/action/"}. */
export function normalizeGenres(raw: unknown): Genre[] {
  const seen = new Set<string>();
  return compact(
    asArray(raw).map((g) => {
      const r = asRecord(g);
      const name = cleanText(r.name);
      const fromUrl = typeof r.url === "string" ? r.url.match(/\/genres?\/([^/?#]+)/)?.[1] : undefined;
      const id = cleanText(r.slug) || cleanText(fromUrl);
      if (!name || !isValidSlug(id) || seen.has(id)) return null;
      seen.add(id);
      return { id, name };
    }),
  );
}

/**
 * Item daftar Donghub bisa berupa judul ("/detail/:slug") atau episode
 * ("...-episode-52-subtitle-indonesia"). Bentuknya sama, dibedakan dari slug.
 */
export function card(raw: unknown): Card | null {
  const r = asRecord(raw);
  const slug = cleanText(r.slug);
  const title = firstTitle(r.title);
  if (!isValidSlug(slug) || !title) return null;
  const poster = posterUrl(r.poster);

  if (EPISODE_SLUG.test(slug)) {
    const ep: EpisodeCard = {
      kind: "episode",
      catalog: CATALOG,
      episodeSlug: slug,
      title,
      poster,
      episode: episodeNumber(r.episode) ?? episodeNumber(slug),
      released: optText(r.release_time),
    };
    return ep;
  }
  return seriesCard(r);
}

export function seriesCard(raw: unknown): SeriesCard | null {
  const r = asRecord(raw);
  const slug = cleanText(r.slug);
  const title = firstTitle(r.title);
  if (!isValidSlug(slug) || !title || EPISODE_SLUG.test(slug)) return null;
  const episode = cleanText(r.episode);
  return {
    kind: "series",
    catalog: CATALOG,
    slug,
    title,
    poster: posterUrl(r.poster),
    type: meaningful(r.type),
    status: meaningful(r.status) ?? (/^(ongoing|completed)$/i.test(episode) ? episode : undefined),
    label: /^\d+$/.test(episode) ? `Eps ${Number(episode)}` : undefined,
    synopsis: optText(stripLanguageLabel(r.synopsis)),
  };
}

/** Sinopsis Donghub kadang diawali label bahasa ("English\n..."). */
function stripLanguageLabel(value: unknown): string {
  return typeof value === "string"
    ? value.replace(/^\s*(?:(?:Synopsis|Sinopsis)\s+)?(?:English|Indonesia)\b[\s:]*/i, "")
    : "";
}

export function normalizeHome(raw: unknown): HomeData {
  const d = asRecord(raw);
  const latest = compact(asArray(d.latest).map(card), cardKey).filter((c): c is EpisodeCard => c.kind === "episode");
  const popular = compact(asArray(d.popular).map(card), cardKey);
  return {
    catalog: CATALOG,
    latest,
    spotlight: compact(asArray(d.slider).map(seriesCard), cardKey),
    ranking: [],
    sections: popular.length ? [{ title: "Populer pekan ini", href: "/donghua?tab=popular", items: popular }] : [],
    hotSlugs: popular.flatMap((c) => (c.kind === "series" ? [c.slug] : [])),
  };
}

export function normalizeList(raw: unknown, meta: unknown, page = 1): Paginated<Card> {
  return { items: compact(asArray(raw).map(card), cardKey), pagination: normalizePagination(meta, page) };
}

export function normalizeSeriesList(raw: unknown, meta: unknown, page = 1): Paginated<SeriesCard> {
  return { items: compact(asArray(raw).map(seriesCard), cardKey), pagination: normalizePagination(meta, page) };
}

const INFO_FIELDS: [key: string, label: string][] = [
  ["type", "Tipe"],
  ["status", "Status"],
  ["episodes", "Episode"],
  ["duration", "Durasi"],
  ["season", "Musim"],
  ["released", "Rilis"],
  ["studio", "Studio"],
  ["network", "Network"],
  ["country", "Negara"],
  ["updated_on", "Diperbarui"],
];

export function normalizeDetail(raw: unknown, slug: string): SeriesDetail | null {
  const d = asRecord(raw);
  const title = firstTitle(d.title);
  if (!title) return null;
  const info = asRecord(d.info);

  const items: InfoItem[] = INFO_FIELDS.flatMap(([key, label]) => {
    const value = meaningful(info[key]);
    return value ? [{ label, value }] : [];
  });

  const episodes: EpisodeRef[] = compact(
    asArray(d.episodes).map((e) => {
      const r = asRecord(e);
      const epSlug = cleanText(r.slug);
      if (!isValidSlug(epSlug)) return null;
      const number = episodeNumber(r.episode) ?? episodeNumber(epSlug);
      return { slug: epSlug, number, title: number ? `Episode ${number}` : firstTitle(r.title), date: optText(r.date) };
    }),
    bySlug,
  );
  episodes.sort((a, b) => Number(b.number ?? -1) - Number(a.number ?? -1));

  return {
    catalog: CATALOG,
    slug,
    title,
    altTitles: [],
    poster: posterUrl(d.poster),
    score: cleanScore(d.rating),
    status: meaningful(info.status),
    type: meaningful(info.type),
    synopsis: paragraphs(stripLanguageLabel(d.synopsis)),
    info: items,
    genres: normalizeGenres(d.genres),
    episodes,
    recommendations: compact(asArray(d.recommendations).map(card), cardKey),
  };
}

export function normalizeEpisode(raw: unknown, slug: string): EpisodePage | null {
  const d = asRecord(raw);
  const title = firstTitle(d.title);
  if (!title) return null;
  const nav = asRecord(d.navigation);
  const anime = asRecord(d.anime_info);

  const servers: StreamServer[] = compact(
    asArray(d.streams).map((s, i) => {
      const r = asRecord(s);
      const url = typeof r.url === "string" ? r.url.replace(/&amp;/g, "&") : "";
      const label = cleanText(r.server) || `Server ${i + 1}`;
      return isSafeHttpsUrl(url) ? { id: `s${i}`, label, url } : null;
    }),
  );

  const related: EpisodeRef[] = compact(
    asArray(d.related_episodes).map((e) => {
      const r = asRecord(e);
      const epSlug = cleanText(r.slug);
      if (!isValidSlug(epSlug)) return null;
      const number = episodeNumber(epSlug);
      return { slug: epSlug, number, title: number ? `Episode ${number}` : firstTitle(r.title), date: optText(r.posted_date) };
    }),
    bySlug,
  );

  const seriesSlug = cleanText(nav.all_slug);
  const prev = cleanText(nav.prev_slug);
  const next = cleanText(nav.next_slug);

  return {
    catalog: CATALOG,
    slug,
    title,
    seriesSlug: isValidSlug(seriesSlug) ? seriesSlug : undefined,
    seriesTitle: optText(anime.title),
    poster: posterUrl(anime.thumbnail),
    released: optText(d.release_date),
    episode: episodeNumber(title) ?? episodeNumber(slug),
    defaultUrl: servers[0]?.url,
    servers,
    prevSlug: isValidSlug(prev) ? prev : undefined,
    nextSlug: isValidSlug(next) ? next : undefined,
    downloads: [],
    related,
    genres: normalizeGenres(anime.genres),
    synopsis: paragraphs(stripLanguageLabel(anime.synopsis)),
  };
}

export function normalizeSchedule(raw: unknown): ScheduleDay[] {
  const d = asRecord(raw);
  return Object.entries(d).flatMap(([key, list]) => {
    const day = DAY_ID[key.toLowerCase()];
    if (!day) return [];
    const items: ScheduleItem[] = compact(
      asArray(list).map((item) => {
        const c = seriesCard(item);
        if (!c) return null;
        const time = cleanText(asRecord(item).release_time).replace(/^at\s+/i, "");
        return { ...c, label: undefined, time: time || undefined };
      }),
      bySlug,
    );
    return [{ day, items }];
  });
}
