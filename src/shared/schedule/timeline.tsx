"use client";

import Link from "next/link";

import { seriesHref } from "@/shared/lib/routes";
import { DISPLAY_ORDER, formatWait, minutesOf, slotState, type SlotState } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import type { ScheduleItem } from "@/shared/sources/types";
import { Poster } from "@/shared/ui/poster";

/** Posisi hari terhadap hari ini dalam minggu Senin–Minggu. */
export function dayRelation(key: string, today: string | null): "past" | "today" | "future" | null {
  if (!today) return null;
  const a = DISPLAY_ORDER.indexOf(key as (typeof DISPLAY_ORDER)[number]);
  const b = DISPLAY_ORDER.indexOf(today as (typeof DISPLAY_ORDER)[number]);
  if (a < 0 || b < 0) return null;
  return a === b ? "today" : a < b ? "past" : "future";
}

const BOX: Record<SlotState, string> = {
  done: "opacity-50",
  live: "bg-secondary shadow-[inset_0_0_0_1px_var(--primary)]",
  soon: "bg-[#17171a]",
};
const DOT: Record<SlotState, string> = {
  done: "bg-[#3a3a40]",
  live: "bg-primary shadow-[0_0_0_4px_rgba(255,46,77,0.22)]",
  soon: "border-2 border-[#3a3a40] bg-card",
};
const TAG: Record<SlotState, string> = {
  done: "bg-[#1f1f23] text-[#a8a39a]",
  live: "bg-primary text-primary-foreground",
  soon: "bg-[#222227] text-foreground",
};

function slotFor(item: ScheduleItem, relation: ReturnType<typeof dayRelation>, nowMin: number | null): { state: SlotState; label?: string } {
  const min = minutesOf(item.time);
  if (relation === "past") return { state: "done", label: "Sudah rilis" };
  if (relation !== "today" || min === null || nowMin === null) return { state: "soon" };
  const state = slotState(min, nowMin);
  return { state, label: state === "done" ? "Sudah rilis" : state === "live" ? "Baru tayang" : `${formatWait(min - nowMin)} lagi` };
}

export function Timeline({
  items,
  relation,
  nowMin,
  showPoster = true,
  className,
}: {
  items: ScheduleItem[];
  relation: ReturnType<typeof dayRelation>;
  nowMin: number | null;
  showPoster?: boolean;
  className?: string;
}) {
  if (!items.length) {
    return <p className={cn("py-10 text-center text-sm text-muted-foreground", className)}>Tidak ada jadwal tayang di hari ini.</p>;
  }
  return (
    <ol className={cn("relative pl-5.5", className)}>
      <span aria-hidden className="absolute top-3 bottom-3 left-1.25 w-0.5 bg-[#222227]" />
      {items.map((item) => {
        const { state, label } = slotFor(item, relation, nowMin);
        const meta = [item.type, item.score && `★ ${item.score}`].filter(Boolean).join(" · ");
        return (
          <li key={`${item.catalog}:${item.slug}:${item.time ?? ""}`} className="relative mb-1.5 last:mb-0">
            <span aria-hidden className={cn("absolute top-1/2 -left-5.5 size-3 -translate-y-1/2 rounded-full", DOT[state])} />
            <Link
              href={seriesHref(item.catalog, item.slug)}
              className={cn("group flex min-h-13.5 items-center gap-3 rounded-xl px-3 py-1.5 transition-colors hover:bg-secondary sm:gap-3.5", BOX[state])}
            >
              <time className="w-11 shrink-0 text-[0.94rem] font-black tabular-nums sm:w-12">{item.time ?? "–"}</time>
              {showPoster && <Poster src={item.poster} title={item.title} sizes="30px" className="hidden aspect-3/4 w-7.5 shrink-0 rounded-md sm:block" />}
              <span className="min-w-0 flex-1">
                <span className="line-clamp-1 text-sm font-extrabold transition-colors group-hover:text-primary">{item.title}</span>
                {meta && <span className="block text-xs text-muted-foreground">{meta}</span>}
              </span>
              {label && <span className={cn("shrink-0 rounded-lg px-2.5 py-1 text-[0.68rem] font-extrabold whitespace-nowrap", TAG[state])}>{label}</span>}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
