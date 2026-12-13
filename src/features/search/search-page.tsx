import type { Metadata } from "next";
import { Suspense } from "react";

import { SearchBox } from "@/shared/layout/search-box";
import { searchHref } from "@/shared/lib/routes";
import { parsePage, parseQuery } from "@/shared/lib/validation";
import { getAdapter } from "@/shared/sources";
import { Pager, pageLabel } from "@/shared/ui/navigation";
import { CardGrid, Container, EmptyState } from "@/shared/ui/section";
import { GridSkeleton, Shimmer } from "@/shared/ui/skeletons";
import { RecentSearches, RecordSearch } from "./components/recent-searches";

type Props = PageProps<"/search">;
type SP = Awaited<Props["searchParams"]>;

export async function generateSearchMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = parseQuery((await searchParams).q);
  return { title: q ? `Cari “${q}”` : "Cari", robots: { index: false } };
}

async function Results({ q, page }: { q: string; page: number }) {
  const data = await getAdapter("anime").search(q, page);
  if (!data.items.length) {
    return (
      <EmptyState title="Tidak ketemu">
        Tidak ada anime yang cocok dengan “{q}”. Coba kata kunci lain atau periksa ejaannya.
      </EmptyState>
    );
  }
  return (
    <>
      {page > 1 && <p className="mb-4 text-[0.8rem] text-muted-foreground">{pageLabel(data.pagination)}</p>}
      <CardGrid items={data.items} variant="portrait" priorityCount={6} />
      <Pager pagination={data.pagination} hrefFor={(p) => searchHref(q, p)} />
    </>
  );
}

async function SearchContent({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = parseQuery(sp.q);
  const page = parsePage(sp.page);

  return (
    <>
      <SearchBox key={q ?? ""} defaultValue={q ?? ""} autoFocus={!q} className="mb-6 md:hidden" />
      <p className="text-[0.7rem] font-extrabold tracking-[0.18em] text-primary uppercase">Pencarian</p>
      <h1 className="mt-2 text-[1.75rem] leading-tight font-black tracking-[-0.02em] text-balance sm:text-[2.4rem]">
        {q ? (
          <>
            Hasil untuk <span className="text-primary">“{q}”</span>
          </>
        ) : (
          "Cari anime"
        )}
      </h1>
      {q && <RecordSearch q={q} />}
      <RecentSearches exclude={q ?? undefined} />
      {q ? (
        <div className="mt-6">
          <Suspense key={`${q}:${page}`} fallback={<GridSkeleton count={12} />}>
            <Results q={q} page={page} />
          </Suspense>
        </div>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">Ketik minimal 2 huruf. Saran judul muncul saat kamu mengetik.</p>
      )}
    </>
  );
}

export function SearchPage({ searchParams }: Props) {
  return (
    <Container className="pt-5 sm:pt-7">
      <Suspense
        fallback={
          <>
            <Shimmer className="h-3 w-24 rounded" />
            <Shimmer className="mt-3 h-10 w-80 max-w-full rounded-lg" />
          </>
        }
      >
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
