import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Stagger, StaggerItem } from "@/shared/motion/reveal";
import { genreHref } from "@/shared/lib/routes";
import { getAdapter } from "@/shared/sources";
import { CATALOGS, type CatalogId } from "@/shared/sources/types";
import { Container, SectionHeader } from "@/shared/ui/section";
import { Shimmer } from "@/shared/ui/skeletons";

export const genresMetadata: Metadata = {
  title: "Genre",
  description: "Jelajahi anime dan donghua berdasarkan genre.",
};

async function GenreList({ catalog }: { catalog: CatalogId }) {
  const adapter = getAdapter(catalog);
  const genres = await adapter.genres().catch(() => []);
  if (!genres.length) return <p className="text-sm text-muted-foreground">Daftar genre sedang tidak tersedia.</p>;
  return (
    <Stagger as="ul" className="grid grid-cols-2 border-t border-l border-line sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {genres.map((g) => (
        <StaggerItem as="li" key={g.id} className="border-r border-b border-line">
          <Link
            href={genreHref(catalog, g.id)}
            className="group flex h-full items-end justify-between gap-2 px-3 pt-8 pb-4 transition-colors hover:bg-primary hover:text-primary-foreground sm:px-4"
          >
            <span className="display min-w-0 text-lg leading-tight wrap-anywhere hyphens-auto italic sm:text-xl">{g.name}</span>
            <span aria-hidden className="text-xs opacity-0 transition-opacity group-hover:opacity-100">
              →
            </span>
          </Link>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

function ListSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-px sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {Array.from({ length: 12 }, (_, i) => (
        <Shimmer key={i} className="h-20" />
      ))}
    </div>
  );
}

export function GenresPage() {
  return (
    <Container className="space-y-16 pt-12">
      {CATALOGS.map((catalog, i) => (
        <section key={catalog}>
          <SectionHeader
            as={i === 0 ? "h1" : "h2"}
            title="Genre"
            accent={catalog === "anime" ? "anime" : "donghua"}
            eyebrow={i === 0 ? "Jelajahi" : undefined}
          />
          {catalog === "donghua" && (
            <p className="mb-6 max-w-2xl text-sm text-muted-foreground">
              Genre donghua lainnya bisa dibuka dari halaman detail tiap judul.
            </p>
          )}
          <Suspense fallback={<ListSkeleton />}>
            <GenreList catalog={catalog} />
          </Suspense>
        </section>
      ))}
    </Container>
  );
}
