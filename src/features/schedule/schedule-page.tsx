import type { Metadata } from "next";
import { Suspense } from "react";

import { getAdapter } from "@/shared/sources";
import { CATALOGS, isCatalog, type CatalogId, type ScheduleDay } from "@/shared/sources/types";
import { TabLinks } from "@/shared/ui/navigation";
import { Container, EmptyState, SectionHeader } from "@/shared/ui/section";
import { Shimmer } from "@/shared/ui/skeletons";
import { ScheduleTabs } from "./components/schedule-tabs";

type Props = PageProps<"/schedule">;

const LABEL: Record<CatalogId, string> = { anime: "Anime", donghua: "Donghua" };
const ORDER = ["sen", "sel", "rab", "kam", "jum", "sab", "min"];
const DAY_NAME: Record<string, string> = { sen: "Senin", sel: "Selasa", rab: "Rabu", kam: "Kamis", jum: "Jumat", sab: "Sabtu", min: "Minggu" };

export const scheduleMetadata: Metadata = {
  title: "Jadwal rilis",
  description: "Jadwal rilis mingguan anime dan donghua subtitle Indonesia.",
};

/** Urutkan Senin–Minggu dan seragamkan ejaan nama hari (Samehadaku menulis "Jumaat"). */
function sortDays(days: ScheduleDay[]): ScheduleDay[] {
  const key = (d: ScheduleDay) => d.day.trim().toLowerCase().slice(0, 3);
  const rank = (d: ScheduleDay) => {
    const i = ORDER.indexOf(key(d));
    return i < 0 ? ORDER.length : i;
  };
  return [...days].sort((a, b) => rank(a) - rank(b)).map((d) => ({ ...d, day: DAY_NAME[key(d)] ?? d.day }));
}

async function ScheduleContent({ searchParams }: Props) {
  const raw = (await searchParams).c;
  const value = Array.isArray(raw) ? raw[0] : raw;
  const catalog: CatalogId = value && isCatalog(value) ? value : "anime";
  const days = sortDays(await getAdapter(catalog).schedule().catch(() => []));

  return (
    <>
      <div className="mb-10">
        <TabLinks
          label="Katalog"
          tabs={CATALOGS.map((c) => ({ href: c === "anime" ? "/schedule" : `/schedule?c=${c}`, label: LABEL[c], active: c === catalog }))}
        />
      </div>
      {days.length ? (
        <ScheduleTabs key={catalog} days={days} />
      ) : (
        <EmptyState title="Jadwal belum tersedia">Jadwal belum bisa dimuat. Coba lagi nanti.</EmptyState>
      )}
    </>
  );
}

export function SchedulePage(props: Props) {
  return (
    <Container className="pt-12">
      <SectionHeader as="h1" title="Jadwal" accent="mingguan" eyebrow="Perkiraan waktu rilis" />
      <Suspense
        fallback={
          <div className="space-y-3">
            <Shimmer className="h-9 w-48" />
            <Shimmer className="h-16 w-full" />
            {Array.from({ length: 6 }, (_, i) => (
              <Shimmer key={i} className="h-20 w-full" />
            ))}
          </div>
        }
      >
        <ScheduleContent {...props} />
      </Suspense>
    </Container>
  );
}
