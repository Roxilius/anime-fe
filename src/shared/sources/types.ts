// Model bersama yang dipakai semua halaman. Setiap sumber (Animekompi, Samehadaku,
// dst.) punya adapter yang mengubah data mentahnya ke bentuk ini, sehingga UI
// tidak pernah bergantung pada bentuk respons upstream tertentu.

export const CATALOGS = ["anime"] as const;
export type CatalogId = (typeof CATALOGS)[number];

export function isCatalog(value: string): value is CatalogId {
  return (CATALOGS as readonly string[]).includes(value);
}

export interface Genre {
  id: string;
  name: string;
  /** Jumlah judul, bila sumbernya menyediakan. */
  count?: number;
}

export interface Pagination {
  page: number;
  hasNext: boolean;
  totalPages?: number;
}

export interface Paginated<T> {
  items: T[];
  pagination: Pagination;
}

export interface SeriesCard {
  kind: "series";
  catalog: CatalogId;
  slug: string;
  title: string;
  poster?: string;
  type?: string;
  status?: string;
  score?: string;
  /** Label kecil, mis. "Eps 12", "Ongoing", "Apr 24, 2026". */
  label?: string;
  synopsis?: string;
  genres?: Genre[];
  year?: string;
  hot?: boolean;
}

export interface EpisodeCard {
  kind: "episode";
  catalog: CatalogId;
  episodeSlug: string;
  seriesSlug?: string;
  title: string;
  poster?: string;
  episode?: string;
  released?: string;
  type?: string;
  landscape?: boolean;
  hot?: boolean;
}

export type Card = SeriesCard | EpisodeCard;

export function cardKey(card: Card): string {
  return card.kind === "series" ? `s:${card.slug}` : `e:${card.episodeSlug}`;
}

export function markHot<T extends Card>(cards: T[], hot: ReadonlySet<string>): T[] {
  if (!hot.size) return cards;
  return cards.map((c) => {
    const slug = c.kind === "series" ? c.slug : c.seriesSlug;
    return slug && hot.has(slug) ? { ...c, hot: true } : c;
  });
}

export interface RankedCard extends SeriesCard {
  rank: number;
}

export interface HomeSection {
  title: string;
  href?: string;
  items: Card[];
}

export interface HomeData {
  catalog: CatalogId;
  latest: EpisodeCard[];
  spotlight: SeriesCard[];
  ranking: RankedCard[];
  sections: HomeSection[];
  /** Slug seri populer, untuk menandai kartu `hot`. */
  hotSlugs: string[];
}

export interface EpisodeRef {
  slug: string;
  number?: string;
  title: string;
  date?: string;
}

export interface InfoItem {
  label: string;
  value: string;
}

export interface SeriesDetail {
  catalog: CatalogId;
  slug: string;
  title: string;
  altTitles: string[];
  poster?: string;
  score?: string;
  status?: string;
  type?: string;
  synopsis: string[];
  info: InfoItem[];
  genres: Genre[];
  /** Selalu diurutkan dari episode terbaru. */
  episodes: EpisodeRef[];
  recommendations: Card[];
}

export interface StreamServer {
  id: string;
  label: string;
  quality?: string;
  /** URL embed langsung. Kosong jika harus di-resolve lewat /api/stream/:id. */
  url?: string;
}

export interface DownloadLink {
  label: string;
  url: string;
}

export interface DownloadGroup {
  format: string;
  qualities: { quality: string; links: DownloadLink[] }[];
}

export interface EpisodePage {
  catalog: CatalogId;
  slug: string;
  title: string;
  seriesSlug?: string;
  seriesTitle?: string;
  poster?: string;
  released?: string;
  episode?: string;
  defaultUrl?: string;
  servers: StreamServer[];
  prevSlug?: string;
  nextSlug?: string;
  downloads: DownloadGroup[];
  related: EpisodeRef[];
  genres: Genre[];
  synopsis: string[];
}

export interface ScheduleItem extends SeriesCard {
  time?: string;
}

export interface ScheduleDay {
  day: string;
  items: ScheduleItem[];
}

export type ListTab = "latest" | "ongoing" | "completed" | "popular" | "movie";

export const LIST_TAB_LABEL: Record<ListTab, string> = {
  latest: "Terbaru",
  ongoing: "Ongoing",
  completed: "Tamat",
  popular: "Populer",
  movie: "Movie",
};

export interface SourceAdapter {
  catalog: CatalogId;
  label: string;
  tabs: readonly ListTab[];
  home(): Promise<HomeData>;
  list(tab: ListTab, page: number): Promise<Paginated<Card>>;
  detail(slug: string): Promise<SeriesDetail | null>;
  episode(slug: string): Promise<EpisodePage | null>;
  search(query: string, page: number): Promise<Paginated<SeriesCard>>;
  schedule(): Promise<ScheduleDay[]>;
  genres(): Promise<Genre[]>;
  genre(slug: string, page: number): Promise<Paginated<SeriesCard>>;
}
