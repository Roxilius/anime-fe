import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";

import { genreHref } from "@/shared/lib/routes";
import { isValidSlug, parsePage } from "@/shared/lib/validation";
import { getAdapter } from "@/shared/sources";
import { isCatalog, type CatalogId, type Genre } from "@/shared/sources/types";
import { Pager, pageLabel } from "@/shared/ui/navigation";
import { PageBanner } from "@/shared/ui/page-banner";
import { CardGrid, Container, EmptyState } from "@/shared/ui/section";
import { GridSkeleton, Shimmer } from "@/shared/ui/skeletons";

type Props = PageProps<"/[catalog]/genre/[genre]">;

/** Genre harus ada di daftar genre sumbernya (yang sudah membuang genre dewasa). */
async function resolveGenre(catalog: CatalogId, slug: string): Promise<Genre | null> {
  if (!isValidSlug(slug)) return null;
  const list = await getAdapter(catalog).genres().catch(() => [] as Genre[]);
  return list.find((g) => g.id === slug) ?? null;
}

export async function generateGenreMetadata({ params }: Props): Promise<Metadata> {
  const { catalog, genre } = await params;
  if (!isCatalog(catalog)) return { title: "Tidak ditemukan" };
  const g = await resolveGenre(catalog, genre);
  if (!g) return { title: "Tidak ditemukan" };
  return { title: `Anime genre ${g.name}`, description: `Daftar anime bergenre ${g.name} subtitle Indonesia.` };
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
      <PageBanner
        eyebrow="Genre · Anime"
        title={g.name}
        ghost={g.name}
        description={g.count ? `${g.count.toLocaleString("id-ID")} judul anime bergenre ${g.name}.` : `Daftar anime bergenre ${g.name}.`}
      >
        <Link href="/genres" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-foreground/80 transition-colors hover:text-primary">
          <ArrowLeft aria-hidden className="size-3.5" /> Semua genre
        </Link>
      </PageBanner>
      <div className="mt-5 mb-6 flex items-center justify-between gap-4 border-b border-line pb-3 text-[0.8rem] text-muted-foreground">
        <span>{pageLabel(data.pagination)}</span>
      </div>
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
    <Container className="pt-5">
      <Suspense
        fallback={
          <>
            <Shimmer className="mb-6 h-40 rounded-[1.375rem]" />
            <GridSkeleton count={18} />
          </>
        }
      >
        <GenreContent {...props} />
      </Suspense>
    </Container>
  );
}
