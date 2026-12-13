import type { Metadata } from "next";
import { Suspense } from "react";

import { toWeek } from "@/shared/lib/schedule";
import { getAdapter } from "@/shared/sources";
import { Container, EmptyState } from "@/shared/ui/section";
import { Shimmer } from "@/shared/ui/skeletons";
import { ScheduleBoard } from "./components/schedule-board";

export const scheduleMetadata: Metadata = {
  title: "Jadwal rilis",
  description: "Jadwal rilis mingguan anime subtitle Indonesia.",
};

async function ScheduleContent() {
  const week = toWeek(await getAdapter("anime").schedule().catch(() => []));

  if (!week.some((d) => d.items.length)) {
    return (
      <>
        <h1 className="mb-6 text-[1.9rem] leading-none font-black sm:text-[2.6rem]">Jadwal tayang</h1>
        <EmptyState title="Jadwal belum tersedia">Jadwal belum bisa dimuat. Coba lagi nanti.</EmptyState>
      </>
    );
  }
  return <ScheduleBoard week={week} />;
}

export function SchedulePage() {
  return (
    <Container className="pt-5 sm:pt-7">
      <Suspense
        fallback={
          <div className="space-y-4">
            <Shimmer className="h-10 w-48 rounded-xl" />
            <Shimmer className="h-12 w-3/4 rounded-lg" />
            <Shimmer className="h-18 w-full rounded-2xl" />
            {Array.from({ length: 6 }, (_, i) => (
              <Shimmer key={i} className="h-16 w-full rounded-2xl" />
            ))}
          </div>
        }
      >
        <ScheduleContent />
      </Suspense>
    </Container>
  );
}
