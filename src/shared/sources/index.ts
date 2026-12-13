import "server-only";

import { animekompi } from "./animekompi";
import { animeSourceId, type AnimeSourceId } from "./anime-source";
import { samehadaku } from "./samehadaku";
import { markHot, type Card, type CatalogId, type Paginated, type SourceAdapter } from "./types";

export { animeSourceId };

/** Tandai kartu yang serinya ada di daftar populer home (home() sudah di-cache). */
function withHot(adapter: SourceAdapter): SourceAdapter {
  const hotSet = async () => new Set((await adapter.home().catch(() => null))?.hotSlugs ?? []);
  const mark = async <T extends Card>(page: Promise<Paginated<T>>): Promise<Paginated<T>> => {
    const [data, hot] = await Promise.all([page, hotSet()]);
    return { ...data, items: markHot(data.items, hot) };
  };
  return {
    ...adapter,
    async home() {
      const d = await adapter.home();
      const hot = new Set(d.hotSlugs);
      return {
        ...d,
        latest: markHot(d.latest, hot),
        spotlight: markHot(d.spotlight, hot),
        sections: d.sections.map((s) => ({ ...s, items: markHot(s.items, hot) })),
      };
    },
    list: (tab, page) => mark(adapter.list(tab, page)),
    search: (query, page) => mark(adapter.search(query, page)),
    genre: (slug, page) => mark(adapter.genre(slug, page)),
  };
}

const ANIME_SOURCES: Record<AnimeSourceId, SourceAdapter> = {
  animekompi: withHot(animekompi),
  samehadaku: withHot(samehadaku),
};
const CATALOG_ADAPTERS: Record<CatalogId, () => SourceAdapter> = {
  anime: () => ANIME_SOURCES[animeSourceId()],
};

export function getAdapter(catalog: CatalogId): SourceAdapter {
  return CATALOG_ADAPTERS[catalog]();
}
