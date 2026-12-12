import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { listHref } from "@/shared/lib/routes";
import { parsePage } from "@/shared/lib/validation";
import { getAdapter } from "@/shared/sources";
import { isCatalog, LIST_TAB_LABEL, type ListTab } from "@/shared/sources/types";
import { Pager, TabLinks } from "@/shared/ui/navigation";
import { CardGrid, Container, EmptyState, SectionHeader } from "@/shared/ui/section";
import { GridSkeleton, HeaderSkeleton } from "@/shared/ui/skeletons";

type Props = PageProps<"/[catalog]">;

function parseTab(value: unknown, tabs: readonly ListTab[]): ListTab {
  const raw = Array.isArray(value) ? value[0] : value;
  return tabs.includes(raw as ListTab) ? (raw as ListTab) : tabs[0];
}

export async function generateCatalogMetadata({ params }: Props): Promise<Metadata> {
  const { catalog } = await params;
  if (!isCatalog(catalog)) return {};
  const adapter = getAdapter(catalog);
  return {
    title: `Daftar ${adapter.label}`,
    description: `${adapter.label} terbaru, ongoing, tamat, populer, dan movie subtitle Indonesia.`,
  };
}

async function CatalogContent({ params, searchParams }: Props) {
  const { catalog } = await params;
  if (!isCatalog(catalog)) notFound();
  const sp = await searchParams;
  const adapter = getAdapter(catalog);
  const tab = parseTab(sp.tab, adapter.tabs);
  const page = parsePage(sp.page);
  const data = await adapter.list(tab, page);

  return (
    <>
      <SectionHeader as="h1" title={adapter.label} accent={LIST_TAB_LABEL[tab].toLowerCase()} eyebrow="Jelajahi" />
      <div className="mb-10">
        <TabLinks
          label={`Kategori ${adapter.label}`}
          tabs={adapter.tabs.map((t) => ({ href: listHref(catalog, t), label: LIST_TAB_LABEL[t], active: t === tab }))}
        />
      </div>
      {data.items.length ? (
        <CardGrid items={data.items} priorityCount={6} />
      ) : (
        <EmptyState title="Belum ada judul">Halaman ini kosong atau belum bisa dimuat. Coba lagi sebentar lagi.</EmptyState>
      )}
      <Pager pagination={data.pagination} hrefFor={(p) => listHref(catalog, tab, p)} />
    </>
  );
}

export function CatalogPage(props: Props) {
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
        <CatalogContent {...props} />
      </Suspense>
    </Container>
  );
}
