import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { genreHref } from "@/shared/lib/routes";
import { getAdapter } from "@/shared/sources";
import type { CatalogId, Genre } from "@/shared/sources/types";
import { Poster } from "@/shared/ui/poster";
import { Shimmer } from "@/shared/ui/skeletons";
import { Container } from "@/shared/ui/section";
import { GenreFilter } from "./components/genre-filter";

const TILE_HUES = [350, 210, 140, 30];

export const genresMetadata: Metadata = {
  title: "Genre",
  description: "Jelajahi anime berdasarkan genre.",
};

/** Empat genre terbesar dengan sampul dari halaman pertama genre tersebut. */
async function TopTiles({ catalog, genres }: { catalog: CatalogId; genres: Genre[] }) {
  const top = [...genres]
    .filter((g) => typeof g.count === "number")
    .sort((a, b) => (b.count ?? 0) - (a.count ?? 0))
    .slice(0, 4);
  if (!top.length) return null;
  const adapter = getAdapter(catalog);
  const covers = await Promise.all(
    top.map((g) =>
      adapter
        .genre(g.id, 1)
        .then((d) => d.items.filter((c) => c.poster).slice(0, 3))
        .catch(() => []),
    ),
  );

  return (
    <ul className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
      {top.map((g, i) => (
        <li key={g.id}>
          <Link
            href={genreHref(catalog, g.id)}
            className="group relative isolate flex h-36 flex-col justify-end overflow-hidden rounded-[1.25rem] p-4 sm:h-42.5 sm:p-4.5"
            style={{ background: `linear-gradient(160deg, hsl(${TILE_HUES[i]} 45% 32%), hsl(${(TILE_HUES[i] + 40) % 360} 35% 11%))` }}
          >
            <span aria-hidden className="absolute top-4 right-3.5 -z-10 flex">
              {covers[i].map((c) => (
                <Poster
                  key={c.slug}
                  src={c.poster}
                  title={c.title}
                  sizes="46px"
                  className="-ml-4.5 aspect-46/66 w-9.5 rounded-lg shadow-[0_6px_16px_rgba(0,0,0,0.4)] transition-transform duration-500 group-hover:-translate-y-1 sm:w-11.5"
                />
              ))}
            </span>
            <span className="text-lg font-black sm:text-[1.4rem]">{g.name}</span>
            <span className="mt-0.5 text-xs text-foreground/75 sm:text-[0.8rem]">{g.count?.toLocaleString("id-ID")} judul</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function GenresContent() {
  const catalog: CatalogId = "anime";
  const genres = await getAdapter(catalog)
    .genres()
    .catch(() => [] as Genre[]);

  return (
    <>
      {genres.length ? (
        <>
          <div className="mt-6">
            <Suspense fallback={<TilesSkeleton />}>
              <TopTiles catalog={catalog} genres={genres} />
            </Suspense>
          </div>
          <GenreFilter genres={genres.map((g) => ({ ...g, href: genreHref(catalog, g.id) }))} />
        </>
      ) : (
        <p className="mt-6 text-sm text-muted-foreground">Daftar genre sedang tidak tersedia.</p>
      )}
    </>
  );
}

function TilesSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <Shimmer key={i} className="h-36 rounded-[1.25rem] sm:h-42.5" />
      ))}
    </div>
  );
}

export function GenresPage() {
  return (
    <Container className="pt-5 sm:pt-7">
      <p className="text-[0.7rem] font-extrabold tracking-[0.18em] text-primary uppercase">Jelajahi</p>
      <h1 className="mt-2 text-[1.9rem] leading-none font-black tracking-[-0.02em] sm:text-[2.6rem]">Genre</h1>
      <Suspense
        fallback={
          <>
            <Shimmer className="mt-5 h-10 w-44 rounded-xl" />
            <div className="mt-6">
              <TilesSkeleton />
            </div>
          </>
        }
      >
        <GenresContent />
      </Suspense>
    </Container>
  );
}
