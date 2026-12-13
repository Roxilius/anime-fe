"use client";

import { useNow } from "@/shared/hooks/use-now";
import { clock, longDate } from "@/shared/lib/time";
import { cn } from "@/shared/lib/utils";

/** Tanggal dan jam WIB. Kosong saat render server agar tidak terjadi hydration mismatch. */
export function LiveClock({ className }: { className?: string }) {
  const now = useNow();
  return (
    <p className={cn("flex items-center gap-2 text-[0.8rem] whitespace-nowrap text-[#a8a39a] tabular-nums", className)}>
      <span aria-hidden className="size-2 shrink-0 rounded-full bg-primary shadow-[0_0_0_4px_rgba(255,46,77,0.2)]" />
      {now === null ? <span aria-hidden className="inline-block w-40" /> : `${longDate(now)} · ${clock(now)} WIB`}
    </p>
  );
}
