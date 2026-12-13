"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";

import { useNow } from "@/shared/hooks/use-now";
import type { WeekDay } from "@/shared/lib/schedule";
import { clock, todayKey, wib } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { Timeline, dayRelation, focusIndex } from "@/shared/schedule/timeline";

/** Kotak "Tayang hari ini" di beranda: pilih hari, lihat linimasa jam tayangnya. */
export function TodaySchedule({ week, className }: { week: WeekDay[]; className?: string }) {
  const now = useNow();
  const today = now === null ? null : todayKey(now);
  const [picked, setPicked] = useState<string | null>(null);
  const selected = picked ?? today ?? week[0]?.key;
  const day = week.find((d) => d.key === selected);
  const items = day?.items ?? [];
  const relation = dayRelation(selected, today);
  const nowMin = now === null ? null : wib(now).minutes;

  const focus = focusIndex(items, relation, nowMin);

  const listRef = useRef<HTMLDivElement>(null);
  const lastDay = useRef<string | null>(null);

  useEffect(() => {
    const box = listRef.current;
    if (!box) return;
    const target = focus >= 0 ? box.querySelectorAll("li")[focus] : undefined;
    let top = 0;
    if (target) {
      const t = target.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      top = box.scrollTop + (t.top - b.top) + t.height / 2 - box.clientHeight / 2;
    }
    // Animasi hanya saat fokus bergeser di hari yang sama; saat pertama tampil atau ganti hari langsung lompat.
    const sameDay = lastDay.current === selected;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ top: Math.max(0, top), behavior: sameDay && !reduced ? "smooth" : "auto" });
    lastDay.current = selected;
  }, [selected, focus]);

  return (
    <section aria-labelledby="tayang-hari-ini" className={cn("flex min-w-0 flex-col rounded-[1.375rem] bg-card p-4 sm:p-5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="tayang-hari-ini" className="text-lg font-black sm:text-base">
          {relation === "today" || relation === null ? "Tayang hari ini" : `Tayang ${day?.name ?? ""}`}
        </h2>
        {now !== null && (
          <span className="flex items-center gap-1.5 text-xs text-[#a8a39a] sm:hidden">
            <span aria-hidden className="size-1.5 rounded-full bg-primary" />
            {clock(now)} WIB
          </span>
        )}
        <div role="tablist" aria-label="Pilih hari" className="flex w-full gap-1.5 sm:w-auto sm:gap-1">
          {week.map((d) => {
            const active = d.key === selected;
            return (
              <button
                key={d.key}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={d.key === today ? `${d.name} (hari ini)` : d.name}
                onClick={() => setPicked(d.key)}
                className={cn(
                  "h-8.5 flex-1 rounded-[0.55rem] text-xs font-extrabold transition-colors sm:h-7.5 sm:w-9.5 sm:flex-none",
                  active ? "bg-primary text-primary-foreground" : "bg-[#1c1c20] text-muted-foreground hover:text-foreground",
                )}
              >
                {d.name.slice(0, 3)}
              </button>
            );
          })}
        </div>
      </div>
      {/* Lima baris terlihat (5 x 54px + 4 x 6px jarak); sisanya di-scroll di dalam kotak. */}
      <div ref={listRef} role="tabpanel" tabIndex={0} aria-label={`Jadwal ${day?.name ?? ""}`} className="no-scrollbar mt-3.5 max-h-73.5 min-h-0 flex-1 overflow-y-auto rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Timeline items={items} relation={relation} nowMin={nowMin} />
      </div>
      <Link href="/schedule" className="mt-3 flex items-center gap-1 self-end text-sm font-bold text-muted-foreground transition-colors hover:text-foreground">
        Jadwal lengkap <ArrowRight aria-hidden className="size-3.5" />
      </Link>
    </section>
  );
}
