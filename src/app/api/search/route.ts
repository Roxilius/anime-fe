import type { NextRequest } from "next/server";

import { parseQuery } from "@/shared/lib/validation";
import { getAdapter } from "@/shared/sources";
import type { CatalogId, SeriesCard } from "@/shared/sources/types";

export interface Suggestion {
  catalog: CatalogId;
  slug: string;
  title: string;
  poster?: string;
  meta: string;
}

const LIMIT = 6;

function toSuggestion(card: SeriesCard): Suggestion {
  return {
    catalog: card.catalog,
    slug: card.slug,
    title: card.title,
    poster: card.poster,
    meta: [card.type, card.status, card.year].filter(Boolean).join(" · "),
  };
}

/** Saran pencarian instan: beberapa hasil teratas. */
export async function GET(request: NextRequest) {
  const q = parseQuery(request.nextUrl.searchParams.get("q"));
  if (!q) return Response.json({ items: [] }, { status: 400, headers: { "Cache-Control": "no-store" } });

  try {
    const data = await getAdapter("anime").search(q, 1);
    return Response.json(
      { items: data.items.slice(0, LIMIT).map(toSuggestion) },
      { headers: { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600" } },
    );
  } catch {
    return Response.json({ items: [] }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
