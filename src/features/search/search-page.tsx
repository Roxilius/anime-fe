import type { Metadata } from "next";
import { Suspense } from "react";
import { Search } from "lucide-react";

import { searchHref } from "@/shared/lib/routes";
import { parsePage, parseQuery } from "@/shared/lib/validation";
import { getAdapter } from "@/shared/sources";
import { CATALOGS, isCatalog, type CatalogId } from "@/shared/sources/types";
import { Pager, TabLinks } from "@/shared/ui/navigation";
import { CardGrid, Container, EmptyState } from "@/shared/ui/section";
import { GridSkeleton } from "@/shared/ui/skeletons";

type Props = PageProps<"/search">;
type SP = Awaited<Props["searchParams"]>;

const LABEL: Record<CatalogId, string> = { anime: "Anime", donghua: "Donghua" };

function parseCatalog(value: unknown): CatalogId {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" && isCatalog(raw) ? raw : "anime";
}

export async function generateSearchMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = parseQuery((await searchParams).q);
  return { title: q ? `Cari “${q}”` : "Cari", robots: { index: false } };
}

function SearchForm({ q, catalog }: { q: string; catalog: CatalogId }) {
  return (
    <form action="/search" role="search" className="group relative">
      <label htmlFor="q-page" className="sr-only">
        Kata kunci
      </label>
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-0 size-7 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary md:size-9" />
      <input
        id="q-page"
        name="q"
        type="search"
        defaultValue={q}
        required
        minLength={2}
        maxLength={100}
        autoComplete="off"
        placeholder="Judul anime atau donghua…"
        className="display w-full border-b-2 border-line bg-transparent py-4 pl-11 text-3xl italic placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none md:pl-14 md:text-5xl"
      />
      {catalog !== "anime" && <input type="hidden" name="c" value={catalog} />}
    </form>
  );
}

async function Results({ q, catalog, page }: { q: string; catalog: CatalogId; page: number }) {
  const data = await getAdapter(catalog).search(q, page);
  if (!data.items.length) {
    return (
      <EmptyState title="Tidak ketemu">
        Tidak ada {LABEL[catalog].toLowerCase()} yang cocok dengan “{q}”. Coba kata kunci lain atau cari di{" "}
        {catalog === "anime" ? "Donghua" : "Anime"}.
      </EmptyState>
    );
  }
  return (
    <>
      <CardGrid items={data.items} variant="portrait" priorityCount={6} />
      <Pager pagination={data.pagination} hrefFor={(p) => searchHref(q, catalog, p)} />
    </>
  );
}

async function SearchContent({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = parseQuery(sp.q);
  const catalog = parseCatalog(sp.c);
  const page = parsePage(sp.page);

  return (
    <>
      <SearchForm q={q ?? ""} catalog={catalog} />
      {q ? (
        <>
          <div className="mt-8 mb-10 flex flex-wrap items-center justify-between gap-4">
            <TabLinks label="Katalog" tabs={CATALOGS.map((c) => ({ href: searchHref(q, c), label: LABEL[c], active: c === catalog }))} />
            <p className="text-sm text-muted-foreground">
              Hasil untuk <span className="text-foreground">“{q}”</span>
            </p>
          </div>
          <Suspense key={`${catalog}:${q}:${page}`} fallback={<GridSkeleton count={12} />}>
            <Results q={q} catalog={catalog} page={page} />
          </Suspense>
        </>
      ) : (
        <p className="mt-6 text-sm text-muted-foreground">Ketik minimal 2 huruf lalu tekan Enter.</p>
      )}
    </>
  );
}

export function SearchPage({ searchParams }: Props) {
  return (
    <Container className="pt-12">
      <p className="eyebrow mb-4">Pencarian</p>
      <Suspense fallback={<div className="h-20 border-b-2 border-line" />}>
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
