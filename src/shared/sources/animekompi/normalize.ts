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
  optText,
  paragraphs,
  posterUrl,
} from "../text";
import { isSafeHttpsUrl, isValidSlug } from "@/shared/lib/validation";

const CATALOG = "anime" as const;
const TIME_ZONE = "Asia/Jakarta";

function statusLabel(value: unknown): string | undefined {
  const s = cleanText(value);
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : undefined;
}

function poster(r: Record<string, unknown>): string | undefined {
  return posterUrl(r.poster) ?? posterUrl(r.image) ?? posterUrl(r.cover);
}

/** Timestamp tanpa zona dianggap UTC. */
function parseDate(value: unknown): Date | undefined {
  const s = cleanText(value);
  if (!s) return undefined;
  const iso = /[zZ]|[+-]\d{2}:?\d{2}$/.test(s) ? s : `${s.replace(" ", "T")}Z`;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

const DATE_FMT = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: TIME_ZONE });
const TIME_FMT = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: TIME_ZONE });

export function formatDate(value: unknown): string | undefined {
  const d = parseDate(value);
  return d ? DATE_FMT.format(d) : undefined;
}

export function formatTime(value: unknown): string | undefined {
  const d = parseDate(value);
  return d ? TIME_FMT.format(d).replace(".", ":") : undefined;
}

export function normalizePagination(meta: unknown, fallbackPage = 1): Pagination {
  const p = asRecord(asRecord(meta).pagination);
  const page = Number(p.current_page);
  const total = Number(p.max_page);
  return {
    page: Number.isFinite(page) && page > 0 ? page : fallbackPage,
    hasNext: p.has_next === true,
    totalPages: Number.isFinite(total) && total > 0 ? total : undefined,
  };
}

export function normalizeGenres(raw: unknown): Genre[] {
  return compact(
    asArray(raw).map((g) => {
      const r = asRecord(g);
      const id = cleanText(r.value ?? r.slug).toLowerCase();
      const name = cleanText(r.name);
      if (!id || !name || !isValidSlug(id)) return null;
      if (typeof r.count === "number" && r.count <= 0) return null;
      return typeof r.count === "number" ? { id, name, count: r.count } : { id, name };
    }),
    (g) => g.id,
  );
}

export function seriesCard(raw: unknown): SeriesCard | null {
  const r = asRecord(raw);
  const slug = cleanText(r.slug);
  const title = cleanText(r.title);
  if (!isValidSlug(slug) || !title) return null;
  const episode = episodeNumber(r.episode);
  return {
    kind: "series",
    catalog: CATALOG,
    slug,
    title,
    poster: poster(r),
    type: optText(r.type),
    status: statusLabel(r.status),
    score: cleanScore(r.rating),
    label: episode ? `Eps ${episode}` : undefined,
    synopsis: optText(r.synopsis),
    genres: normalizeGenres(r.genres),
    year: optText(r.year),
  };
}

export function episodeCard(raw: unknown): EpisodeCard | null {
  const r = asRecord(raw);
  const episodeSlug = cleanText(r.slug);
  const title = cleanText(r.anime_title) || cleanText(r.title);
  if (!isValidSlug(episodeSlug) || !title) return null;
  const seriesSlug = cleanText(r.anime_slug);
  return {
    kind: "episode",
    catalog: CATALOG,
    episodeSlug,
    seriesSlug: isValidSlug(seriesSlug) ? seriesSlug : undefined,
    title,
    poster: poster(r),
    episode: episodeNumber(r.episode) ?? episodeNumber(episodeSlug),
    released: formatDate(r.released_at) ?? formatDate(r.created_at),
    type: optText(r.anime_type),
  };
}

export function normalizeHome(raw: unknown): HomeData {
  const d = asRecord(raw);
  const ranking: RankedCard[] = compact(
    asArray(d.popularWeekly ?? d.popular_weekly).map((item) => seriesCard(item)),
    cardKey,
  )
    .slice(0, 10)
    .map((card, i) => ({ ...card, rank: i + 1 }));
  const movies = compact(asArray(d.movies).map(seriesCard), cardKey);
  const trending = compact(asArray(d.trendingToday ?? d.trending_today).map(seriesCard), cardKey);
  return {
    catalog: CATALOG,
    latest: compact(asArray(d.latestEpisodes ?? d.latest_episodes).map(episodeCard), cardKey),
    spotlight: compact(asArray(d.featured).map(seriesCard), cardKey),
    ranking,
    sections: movies.length ? [{ title: "Movie terbaru", href: "/anime?tab=movie", items: movies }] : [],
    hotSlugs: [...new Set([...ranking, ...trending].map((c) => c.slug))],
  };
}

export function normalizeList(raw: unknown, meta: unknown, page = 1): Paginated<SeriesCard> {
  return { items: compact(asArray(raw).map(seriesCard), cardKey), pagination: normalizePagination(meta, page) };
}

export function normalizeEpisodeList(raw: unknown, meta: unknown, page = 1): Paginated<EpisodeCard> {
  return { items: compact(asArray(raw).map(episodeCard), cardKey), pagination: normalizePagination(meta, page) };
}

function sortEpisodesDesc(list: EpisodeRef[]) {
  list.sort((a, b) => Number(b.number ?? -1) - Number(a.number ?? -1));
}

function episodeRef(raw: unknown, numberKey: "num" | "number"): EpisodeRef | null {
  const r = asRecord(raw);
  const slug = cleanText(r.slug);
  if (!isValidSlug(slug)) return null;
  const number = episodeNumber(r[numberKey]) ?? episodeNumber(r.title) ?? episodeNumber(slug);
  return { slug, number, title: number ? `Episode ${number}` : cleanText(r.title), date: formatDate(r.date) };
}

export function normalizeDetail(raw: unknown, slug: string): SeriesDetail | null {
  const d = asRecord(raw);
  const title = cleanText(d.title);
  if (!title) return null;
  const m = asRecord(d.metadata);

  const episodes = compact(
    asArray(d.episodes).map((e) => episodeRef(e, "num")),
    bySlug,
  );
  sortEpisodesDesc(episodes);

  const season = [cleanText(m.musim ?? d.season), cleanText(m.tahun ?? d.year)].filter(Boolean).join(" ");
  const info: InfoItem[] = (
    [
      ["Tipe", m.tipe ?? d.type],
      ["Status", statusLabel(m.status ?? d.status)],
      ["Episode", episodes.length ? String(episodes.length) : ""],
      ["Durasi", m.durasi ?? d.duration],
      ["Musim", season],
      ["Studio", m.studio ?? d.studio],
      ["Sutradara", m.director ?? d.director],
      ["Fansub", m.fansub ?? d.fansub],
    ] as const
  ).flatMap(([label, value]) => {
    const v = cleanText(value);
    return v && v !== "-" ? [{ label, value: v }] : [];
  });

  const alt = cleanText(d.alter_title ?? d.alt_titles);
  return {
    catalog: CATALOG,
    slug,
    title,
    altTitles: alt && alt !== title ? [alt] : [],
    poster: poster(d),
    score: cleanScore(d.rating),
    status: statusLabel(d.status),
    type: optText(d.type),
    synopsis: paragraphs(d.synopsis),
    info,
    genres: normalizeGenres(d.genres),
    episodes,
    recommendations: [],
  };
}

function normalizeServers(d: Record<string, unknown>): StreamServer[] {
  const mirrors = asArray(d.mirrors).length ? asArray(d.mirrors) : asArray(d.sources);
  return compact(
    mirrors.map((s, i) => {
      const r = asRecord(s);
      const url = r.url ?? r.embedUrl;
      const label = cleanText(r.name ?? r.server ?? r.label ?? r.serverName) || `Server ${i + 1}`;
      if (!isSafeHttpsUrl(url)) return null;
      return { id: `m${i}`, label, quality: optText(r.quality), url };
    }),
    (s) => s.url ?? s.id,
  );
}

function normalizeDownloads(raw: unknown): DownloadGroup[] {
  const groups = new Map<string, Map<string, { label: string; url: string }[]>>();
  for (const item of asArray(raw)) {
    const r = asRecord(item);
    const format = cleanText(r.format) || "Download";
    const quality = cleanText(r.resolution ?? r.quality);
    const links = compact(
      asArray(r.links).map((l) => {
        const lr = asRecord(l);
        const label = cleanText(lr.server ?? lr.name);
        return label && isSafeHttpsUrl(lr.url) ? { label, url: lr.url } : null;
      }),
    );
    if (!quality || !links.length) continue;
    const byQuality = groups.get(format) ?? new Map();
    byQuality.set(quality, [...(byQuality.get(quality) ?? []), ...links]);
    groups.set(format, byQuality);
  }
  return [...groups].map(([format, q]) => ({ format, qualities: [...q].map(([quality, links]) => ({ quality, links })) }));
}

export function normalizeEpisode(raw: unknown, slug: string): EpisodePage | null {
  const d = asRecord(raw);
  const title = cleanText(d.title);
  const anime = asRecord(d.anime);
  if (!title) return null;

  const related = compact(
    asArray(d.episode_list).map((e) => episodeRef(e, "number")),
    bySlug,
  );
  sortEpisodesDesc(related);

  const seriesSlug = cleanText(d.anime_slug) || cleanText(d.detail_slug) || cleanText(anime.slug);
  const prev = cleanText(d.prev_episode) || cleanText(asRecord(d.prev).slug);
  const next = cleanText(d.next_episode) || cleanText(asRecord(d.next).slug);
  const servers = normalizeServers(d);
  const defaultUrl = isSafeHttpsUrl(d.default_iframe) ? d.default_iframe : servers[0]?.url;

  return {
    catalog: CATALOG,
    slug,
    title,
    seriesSlug: isValidSlug(seriesSlug) ? seriesSlug : undefined,
    seriesTitle: optText(d.anime_title) ?? optText(anime.title),
    poster: poster(anime),
    released: formatDate(d.released_at),
    episode: episodeNumber(d.episode) ?? episodeNumber(title) ?? episodeNumber(slug),
    defaultUrl,
    servers,
    prevSlug: isValidSlug(prev) ? prev : undefined,
    nextSlug: isValidSlug(next) ? next : undefined,
    downloads: normalizeDownloads(d.downloads),
    related,
    genres: normalizeGenres(anime.genres),
    synopsis: paragraphs(anime.synopsis),
  };
}

export function normalizeSchedule(raw: unknown): ScheduleDay[] {
  return asArray(raw).flatMap((day) => {
    const r = asRecord(day);
    const name = cleanText(r.day);
    if (!name) return [];
    const items: ScheduleItem[] = compact(
      asArray(r.list).map((item) => {
        const card = seriesCard(item);
        return card ? { ...card, label: undefined, time: formatTime(asRecord(item).time) } : null;
      }),
      bySlug,
    );
    return [{ day: name, items }];
  });
}
