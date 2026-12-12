import type { Card, CatalogId, ListTab } from "@/shared/sources/types";

/**
 * Sebagian slug dari upstream sudah ter-encode persen (mis.
 * "magical%e2%98%85explorer"). Biarkan "%" apa adanya agar tidak di-encode dua
 * kali; karakter lain di luar set aman di-encode.
 */
export function pathSegment(slug: string): string {
  return slug.replace(/[^A-Za-z0-9\-._~%]/g, (c) => encodeURIComponent(c));
}

export const seriesHref = (catalog: CatalogId, slug: string) => `/${catalog}/${pathSegment(slug)}`;
export const watchHref = (catalog: CatalogId, episode: string) => `/${catalog}/watch/${pathSegment(episode)}`;
export const genreHref = (catalog: CatalogId, genre: string, page?: number) =>
  `/${catalog}/genre/${pathSegment(genre)}${page && page > 1 ? `?page=${page}` : ""}`;

export function listHref(catalog: CatalogId, tab?: ListTab, page?: number): string {
  const params = new URLSearchParams();
  if (tab) params.set("tab", tab);
  if (page && page > 1) params.set("page", String(page));
  const qs = params.toString();
  return `/${catalog}${qs ? `?${qs}` : ""}`;
}

export function searchHref(q: string, catalog: CatalogId, page?: number): string {
  const params = new URLSearchParams({ q });
  if (catalog !== "anime") params.set("c", catalog);
  if (page && page > 1) params.set("page", String(page));
  return `/search?${params.toString()}`;
}

export function cardHref(card: Card): string {
  return card.kind === "series" ? seriesHref(card.catalog, card.slug) : watchHref(card.catalog, card.episodeSlug);
}
