"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};
const format = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export function Dateline({ count }: { count: number }) {
  const today = useSyncExternalStore(
    noopSubscribe,
    () => format.format(new Date()),
    () => "",
  );
  return (
    <div className="border-b border-line">
      <div className="mx-auto flex max-w-350 items-center justify-between gap-4 px-5 py-2.5 text-[0.7rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase md:px-9">
        <span className="min-h-[1em]">{today}</span>
        <span className="hidden sm:inline">{count > 0 ? `${count} episode baru` : "Anime & donghua subtitle Indonesia"}</span>
      </div>
    </div>
  );
}
