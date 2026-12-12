"use client";

import Link from "next/link";
import { useId, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Clock } from "lucide-react";

import { seriesHref } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import type { ScheduleDay } from "@/shared/sources/types";
import { Poster } from "@/shared/ui/poster";

// Kunci tiga huruf agar "Jumat"/"Jumaat"/"Friday" cocok ke hari yang sama.
const WEEK = ["min", "sen", "sel", "rab", "kam", "jum", "sab"];
const dayKey = (name: string) => name.trim().toLowerCase().slice(0, 3);

const noopSubscribe = () => () => {};

/** Indeks hari ini di daftar jadwal; -1 saat render di server (zona waktu pengunjung belum diketahui). */
function useTodayIndex(days: ScheduleDay[]) {
  return useSyncExternalStore(
    noopSubscribe,
    () => days.findIndex((d) => dayKey(d.day) === WEEK[new Date().getDay()]),
    () => -1,
  );
}

export function ScheduleTabs({ days }: { days: ScheduleDay[] }) {
  const uid = useId();
  const today = useTodayIndex(days);
  const [picked, setPicked] = useState<number | null>(null);
  const active = picked ?? (today >= 0 ? today : 0);
  const current = days[active];

  return (
    <div>
      <div role="tablist" aria-label="Hari" className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto px-5 md:mx-0 md:px-0">
        {days.map((d, i) => (
          <button
            key={d.day}
            id={`${uid}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls={`${uid}-panel`}
            onClick={() => setPicked(i)}
            className={cn(
              "relative shrink-0 px-5 py-3 text-left transition-colors",
              i === active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span className="display block text-2xl leading-none italic">{d.day}</span>
            <span className="mt-1 block text-[0.65rem] font-semibold tracking-[0.14em] uppercase">
              {i === today ? "Hari ini" : `${d.items.length} judul`}
            </span>
            {i === active && <motion.span layoutId="day-underline" className="absolute inset-x-3 bottom-0 h-0.5 bg-primary" />}
          </button>
        ))}
      </div>

      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${active}`} className="mt-8 border-t border-line">
        <AnimatePresence mode="wait" initial={false}>
          <motion.ul
            key={active}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="divide-y divide-line"
          >
            {current?.items.length ? (
              current.items.map((item) => (
                <li key={item.slug}>
                  <Link href={seriesHref(item.catalog, item.slug)} className="group grid grid-cols-[3.5rem_1fr_auto] items-center gap-4 py-3 md:grid-cols-[4rem_1fr_auto] md:gap-6">
                    <Poster src={item.poster} title={item.title} sizes="64px" className="aspect-3/4" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold transition-colors group-hover:text-primary">{item.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{[item.type, item.score && `★ ${item.score}`].filter(Boolean).join(" · ")}</p>
                    </div>
                    {item.time && (
                      <span className="flex items-center gap-1.5 text-sm text-muted-foreground tabular-nums">
                        <Clock aria-hidden className="size-3.5" /> {item.time}
                      </span>
                    )}
                  </Link>
                </li>
              ))
            ) : (
              <li className="py-10 text-sm text-muted-foreground">Tidak ada jadwal untuk hari ini.</li>
            )}
          </motion.ul>
        </AnimatePresence>
      </div>
    </div>
  );
}
