import Link from "next/link";

import { watchHref } from "@/shared/lib/routes";
import type { EpisodeCard } from "@/shared/sources/types";

export function Ticker({ items }: { items: EpisodeCard[] }) {
  if (!items.length) return null;
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={hidden || undefined}>
      {items.map((e) => (
        <li key={`${hidden}-${e.catalog}-${e.episodeSlug}`} className="flex items-center gap-2 whitespace-nowrap">
          <span aria-hidden className="size-1.5 rounded-full bg-primary-foreground" />
          <Link href={watchHref(e.catalog, e.episodeSlug)} tabIndex={hidden ? -1 : undefined} className="hover:underline">
            {e.title}
            {e.episode ? ` · Ep ${e.episode}` : ""}
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="overflow-hidden bg-primary py-2.5 text-[0.78rem] font-semibold tracking-wide text-primary-foreground uppercase">
      <p className="sr-only">Rilisan terbaru</p>
      <div className="marquee flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
