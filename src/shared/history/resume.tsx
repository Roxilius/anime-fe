"use client";

import Link from "next/link";
import { Play } from "lucide-react";

import { watchHref } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { Poster } from "@/shared/ui/poster";
import { latestPerSeries, type HistoryEntry } from "./model";
import { useHistory } from "./store";

function useResume(limit: number): HistoryEntry[] {
  const list = useHistory();
  return list ? latestPerSeries(list).slice(0, limit) : [];
}

const entryKey = (e: HistoryEntry) => `${e.catalog}:${e.episodeSlug}`;

/** Daftar ringkas untuk sidebar dan menu Lainnya. */
export function ResumeList({ limit = 3, title = "Lanjutkan menonton", className }: { limit?: number; title?: string; className?: string }) {
  const items = useResume(limit);
  if (!items.length) return null;
  return (
    <section className={className}>
      <h2 className="eyebrow mb-2 px-3 text-[0.68rem] text-muted-foreground/70">{title}</h2>
      <ul className="space-y-1">
        {items.map((e) => (
          <li key={entryKey(e)}>
            <Link href={watchHref(e.catalog, e.episodeSlug)} className="group flex items-center gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-secondary/60">
              <Poster src={e.poster} title={e.seriesTitle} sizes="40px" className="aspect-3/4 w-10 shrink-0 rounded-md" />
              <span className="min-w-0">
                <span className="line-clamp-1 text-[0.82rem] font-bold transition-colors group-hover:text-primary">{e.seriesTitle}</span>
                {e.episode && <span className="mt-0.5 block text-xs text-muted-foreground">Episode {e.episode}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Rail kartu untuk beranda di layar kecil (desktop sudah punya di sidebar). */
export function ResumeRail({ className }: { className?: string }) {
  const items = useResume(8);
  if (!items.length) return null;
  return (
    <section className={cn("min-w-0", className)}>
      <h2 className="mb-3 text-lg font-black">Lanjutkan menonton</h2>
      <ul className="no-scrollbar relative -mx-4 flex snap-x gap-3 overflow-x-auto px-4 sm:-mx-6 sm:px-6">
        {items.map((e) => (
          <li key={entryKey(e)} className="shrink-0 snap-start">
            <Link href={watchHref(e.catalog, e.episodeSlug)} className="group flex w-60 items-center gap-3 rounded-2xl bg-card p-2.5 ring-1 ring-line transition hover:ring-primary/60">
              <Poster src={e.poster} title={e.seriesTitle} sizes="48px" className="aspect-3/4 w-12 shrink-0 rounded-lg" />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-1 text-sm font-extrabold">{e.seriesTitle}</span>
                {e.episode && <span className="mt-0.5 block text-xs text-muted-foreground">Episode {e.episode}</span>}
              </span>
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                <Play aria-hidden className="ml-0.5 size-3.5 fill-current" />
                <span className="sr-only">Lanjut tonton</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
