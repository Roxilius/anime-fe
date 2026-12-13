"use client";

import { useState } from "react";

import { useNow } from "@/shared/hooks/use-now";
import type { WeekDay } from "@/shared/lib/schedule";
import { clock, longDate, todayKey, weekDates, wib } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";
import { NextUp } from "@/shared/schedule/next-up";
import { Timeline, dayRelation } from "@/shared/schedule/timeline";

function Headline({ count, now }: { count: number | null; now: number | null }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-[0.7rem] font-extrabold tracking-[0.18em] text-primary uppercase">Jadwal tayang</p>
        <h1 className="mt-2 text-[1.9rem] leading-none font-black tracking-[-0.02em] text-balance sm:text-[2.6rem]">
          {count === null ? "Jadwal tayang minggu ini" : count ? `Hari ini ada ${count} episode baru` : "Hari ini belum ada jadwal"}
        </h1>
      </div>
      {now !== null && (
        <span className="flex items-center gap-2 text-[0.8rem] text-[#a8a39a] xl:hidden">
          <span aria-hidden className="size-2 rounded-full bg-primary shadow-[0_0_0_4px_rgba(255,46,77,0.2)]" />
          {longDate(now)} · {clock(now)} WIB
        </span>
      )}
    </div>
  );
}

/** Ringkasan jumlah judul per hari dalam bentuk batang. */
function WeekChart({ week, today }: { week: WeekDay[]; today: string | null }) {
  const max = Math.max(1, ...week.map((d) => d.items.length));
  return (
    <section aria-labelledby="minggu-ini">
      <h2 id="minggu-ini" className="mt-6 mb-3 text-base font-black">
        Minggu ini
      </h2>
      <ul className="rounded-[1.125rem] bg-card p-4">
        {week.map((d) => (
          <li key={d.key} className="flex h-7.5 items-center gap-2.5 text-xs">
            <span className="w-11 font-bold text-muted-foreground">{d.name.slice(0, 3)}</span>
            <span className="h-2 flex-1 rounded-full bg-[#1f1f23]">
              <span
                className={cn("block h-full rounded-full", d.key === today ? "bg-primary" : "bg-[#4a4a52]")}
                style={{ width: `${(d.items.length / max) * 100}%` }}
              />
            </span>
            <span className="w-5 text-right font-extrabold tabular-nums">
              {d.items.length}
              <span className="sr-only"> judul</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Papan jadwal: tombol tujuh hari (nama + tanggal), linimasa hari terpilih, dan panel samping. */
export function ScheduleBoard({ week }: { week: WeekDay[] }) {
  const now = useNow();
  const today = now === null ? null : todayKey(now);
  const dates = now === null ? null : weekDates(now);
  const [picked, setPicked] = useState<string | null>(null);
  const selected = picked ?? today ?? week[0].key;
  const day = week.find((d) => d.key === selected) ?? week[0];
  const todayCount = today === null ? null : (week.find((d) => d.key === today)?.items.length ?? 0);

  return (
    <>
      <Headline count={todayCount} now={now} />

      <div role="tablist" aria-label="Pilih hari" className="mt-6 grid grid-cols-7 gap-1.5 sm:gap-2.5">
        {week.map((d) => {
          const active = d.key === selected;
          const isToday = d.key === today;
          const date = dates?.[d.key];
          return (
            <button
              key={d.key}
              type="button"
              role="tab"
              id={`hari-${d.key}`}
              aria-selected={active}
              aria-controls="jadwal-panel"
              onClick={() => setPicked(d.key)}
              className={cn(
                "flex h-16 min-w-0 flex-col items-center justify-center rounded-xl transition-colors sm:h-18 sm:items-start sm:rounded-2xl sm:px-4",
                active ? "bg-primary text-primary-foreground" : "bg-card hover:bg-secondary",
                !active && isToday && "shadow-[inset_0_0_0_1px_var(--primary)]",
              )}
            >
              <span className="text-[0.8rem] font-extrabold sm:hidden">{d.name.slice(0, 3)}</span>
              <span className="hidden text-[0.94rem] font-extrabold sm:block">{d.name}</span>
              <span className={cn("mt-0.5 text-xs sm:mt-1", active ? "opacity-80" : "text-muted-foreground")}>
                {date ? (
                  <>
                    <span className="sm:hidden">{date.split(" ")[0]}</span>
                    <span className="hidden sm:inline">{isToday ? `Hari ini · ${date}` : date}</span>
                  </>
                ) : (
                  <span aria-hidden>&nbsp;</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <NextUp week={week} compact className="mt-4 sm:hidden" />

      <div className="mt-6 grid gap-7 lg:grid-cols-[minmax(0,1fr)_18.75rem]">
        <div id="jadwal-panel" role="tabpanel" aria-labelledby={`hari-${day.key}`} className="min-w-0">
          <Timeline items={day.items} relation={dayRelation(day.key, today)} nowMin={now === null ? null : wib(now).minutes} />
        </div>
        <aside className="hidden sm:block">
          <NextUp week={week} />
          <WeekChart week={week} today={today} />
        </aside>
      </div>
    </>
  );
}
