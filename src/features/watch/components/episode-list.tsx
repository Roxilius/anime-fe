"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { useSeriesProgress } from "@/shared/history/store";
import { watchHref } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import type { CatalogId, EpisodeRef } from "@/shared/sources/types";

/** Daftar episode di samping player: baris di desktop, kisi nomor di mobile. */
export function EpisodeList({
  catalog,
  seriesSlug,
  episodes,
  currentSlug,
}: {
  catalog: CatalogId;
  seriesSlug?: string;
  episodes: EpisodeRef[];
  currentSlug: string;
}) {
  const { watched } = useSeriesProgress(catalog, seriesSlug);

  const listRef = useRef<HTMLOListElement>(null);

  // Gulirkan daftar desktop (bukan halamannya) agar episode yang diputar terlihat.
  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>("[data-episode-current]");
    if (list && item) list.scrollTop = item.offsetTop - list.clientHeight / 2 + item.clientHeight / 2;
  }, [currentSlug]);

  if (!episodes.length) return null;

  return (
    <aside aria-labelledby="daftar-episode" className="self-start rounded-[1.125rem] bg-card p-4 lg:sticky lg:top-24">
      <div className="flex items-center justify-between">
        <h2 id="daftar-episode" className="text-base font-black">
          Daftar episode
        </h2>
        <span className="text-xs text-muted-foreground">{episodes.length} episode</span>
      </div>

      <ol ref={listRef} className="no-scrollbar relative mt-2.5 hidden max-h-104 overflow-y-auto lg:block">
        {episodes.map((e) => {
          const current = e.slug === currentSlug;
          const seen = !current && watched.has(e.slug);
          return (
            <li key={e.slug}>
              <Link
                href={watchHref(catalog, e.slug)}
                aria-current={current ? "page" : undefined}
                data-episode-current={current || undefined}
                className={cn(
                  "mb-1 flex h-11.5 items-center gap-3 rounded-[0.625rem] px-3 text-sm font-bold transition-colors",
                  current ? "bg-secondary shadow-[inset_3px_0_0_var(--primary)]" : "hover:bg-secondary/60",
                  seen && "text-muted-foreground",
                )}
              >
                <span className={cn("w-6 text-right tabular-nums", current ? "text-primary" : "text-muted-foreground")}>{e.number ?? "–"}</span>
                <span className="line-clamp-1 flex-1">{e.number ? `Episode ${e.number}` : e.title}</span>
                {current && <span className="text-[0.68rem] font-extrabold text-primary">DIPUTAR</span>}
                {seen && <span className="text-[0.68rem] font-extrabold text-muted-foreground">DITONTON</span>}
              </Link>
            </li>
          );
        })}
      </ol>

      <ol className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-8 lg:hidden">
        {episodes.map((e) => {
          const current = e.slug === currentSlug;
          const seen = !current && watched.has(e.slug);
          return (
            <li key={e.slug}>
              <Link
                href={watchHref(catalog, e.slug)}
                aria-current={current ? "page" : undefined}
                aria-label={`${e.number ? `Episode ${e.number}` : e.title}${current ? " (sedang diputar)" : seen ? " (sudah ditonton)" : ""}`}
                className={cn(
                  "grid h-11 place-items-center rounded-[0.625rem] text-sm font-extrabold tabular-nums",
                  current ? "bg-primary text-primary-foreground" : seen ? "bg-[#17171a] text-muted-foreground" : "bg-secondary",
                )}
              >
                {e.number ?? "•"}
              </Link>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
