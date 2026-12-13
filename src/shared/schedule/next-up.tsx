"use client";

import Link from "next/link";

import { useNow } from "@/shared/hooks/use-now";
import type { WeekDay } from "@/shared/lib/schedule";
import { weekIndex } from "@/shared/lib/schedule";
import { seriesHref } from "@/shared/lib/routes";
import { clock, countdownParts, nextSlot, shortDate, wib } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";

/** Kartu "Berikutnya": judul terdekat yang belum tayang beserta hitung mundurnya. */
export function NextUp({ week, compact, className }: { week: WeekDay[]; compact?: boolean; className?: string }) {
  const now = useNow();
  const next = now === null ? null : nextSlot(weekIndex(week), now);
  const parts = next && now !== null ? countdownParts(next.at - now) : null;
  const sameDay = next && now !== null && wib(next.at).day === wib(now).day;

  return (
    <div
      className={cn(
        "flex flex-col rounded-[1.375rem] bg-linear-150 from-[hsl(350_50%_22%)] to-[#141416] to-70%",
        compact ? "p-3.5" : "p-5",
        className,
      )}
    >
      <p className={cn("font-extrabold tracking-[0.16em] text-primary uppercase", compact ? "text-[0.62rem]" : "text-[0.68rem]")}>Berikutnya</p>
      {now === null ? (
        <div aria-hidden className="mt-3 h-6 w-3/4 animate-pulse rounded bg-white/10" />
      ) : next ? (
        <p className={cn("mt-2 font-black", compact ? "text-base leading-tight" : "text-xl")}>
          <Link href={seriesHref(next.item.catalog, next.item.slug)} className="transition-colors hover:text-primary">
            <span className={compact ? "line-clamp-2" : "line-clamp-1"}>{next.item.title}</span>
          </Link>
          <span className={cn("block font-semibold text-[#a8a39a]", compact ? "mt-0.5 text-xs" : "mt-1 text-[0.8rem]")}>
            {sameDay ? "Hari ini" : shortDate(next.at)} · {clock(next.at)} WIB
          </span>
        </p>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">Belum ada jadwal tayang berikutnya.</p>
      )}
      <div className={cn("mt-auto flex pt-4", compact ? "gap-1.5" : "gap-2")} role="timer" aria-live="off">
        {(parts
          ? [
              { v: parts.h, l: "jam" },
              { v: parts.m, l: "menit" },
              { v: parts.s, l: "detik" },
            ]
          : [
              { v: "--", l: "jam" },
              { v: "--", l: "menit" },
              { v: "--", l: "detik" },
            ]
        ).map((c) => (
          <span key={c.l} className={cn("flex-1 rounded-xl bg-background/50 text-center", compact ? "py-1.5" : "py-2")}>
            <span className={cn("block font-black tabular-nums", compact ? "text-lg" : "text-2xl")}>{c.v}</span>
            <span className={cn("block text-muted-foreground", compact ? "text-[0.62rem]" : "text-[0.68rem]")}>{c.l}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
