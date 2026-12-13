import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { genreHref } from "@/shared/lib/routes";
import { isValidSlug, parsePage } from "@/shared/lib/validation";
import { getAdapter } from "@/shared/sources";
import { isCatalog, type CatalogId, type Genre } from "@/shared/sources/types";
import { Pager } from "@/shared/ui/navigation";
import { CardGrid, Container, EmptyState, SectionHeader } from "@/shared/ui/section";
import { GridSkeleton, HeaderSkeleton } from "@/shared/ui/skeletons";

type Props = PageProps<"/[catalog]/genre/[genre]">;

const titleCase = (slug: string) => slug.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * Genre anime harus ada di daftar genre sumbernya (yang sudah membuang genre dewasa).
 * Donghub tidak punya daftar lengkap, jadi slug valid apa pun diterima.
 */
async function resolveGenre(catalog: CatalogId, slug: string): Promise<Genre | null> {
  if (!isValidSlug(slug)) return null;
  const list = await getAdapter(catalog).genres().catch(() => [] as Genre[]);
  const found = list.find((g) => g.id === slug);
  if (found) return found;
  if (catalog === "anime") return null;
  return { id: slug, name: titleCase(slug) };
}

export async function generateGenreMetadata({ params }: Props): Promise<Metadata> {
  const { catalog, genre } = await params;
  if (!isCatalog(catalog)) return { title: "Tidak ditemukan" };
  const g = await resolveGenre(catalog, genre);
  if (!g) return { title: "Tidak ditemukan" };
  const label = catalog === "anime" ? "Anime" : "Donghua";
  return { title: `${label} genre ${g.name}`, description: `Daftar ${label.toLowerCase()} bergenre ${g.name} subtitle Indonesia.` };
}

async function GenreContent({ params, searchParams }: Props) {
  const { catalog, genre } = await params;
  if (!isCatalog(catalog)) notFound();
  const g = await resolveGenre(catalog, genre);
  if (!g) notFound();
  const page = parsePage((await searchParams).page);
  const data = await getAdapter(catalog).genre(g.id, page);

  return (
    <>
      <SectionHeader as="h1" title={g.name} accent={catalog} eyebrow="Genre" href="/genres" hrefLabel="Semua genre" />
      {data.items.length ? (
        <CardGrid items={data.items} variant="portrait" priorityCount={6} />
      ) : (
        <EmptyState title="Belum ada judul">Genre ini kosong atau belum bisa dimuat. Coba lagi sebentar lagi.</EmptyState>
      )}
      <Pager pagination={data.pagination} hrefFor={(p) => genreHref(catalog, g.id, p)} />
    </>
  );
}

export function GenrePage(props: Props) {
  return (
    <Container className="pt-12">
      <Suspense
        fallback={
          <>
            <HeaderSkeleton />
            <GridSkeleton count={18} />
          </>
        }
      >
        <GenreContent {...props} />
      </Suspense>
    </Container>
  );
}
