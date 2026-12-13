"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";

import { useSeriesProgress } from "@/shared/history/store";
import { watchHref } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import type { CatalogId, EpisodeRef } from "@/shared/sources/types";

type Tag = "baru" | "lanjut" | "ditonton" | null;
const TAG_LABEL: Record<Exclude<Tag, null>, string> = { baru: "BARU", lanjut: "LANJUT", ditonton: "DITONTON" };
const TAG_CLASS: Record<Exclude<Tag, null>, string> = {
  baru: "text-primary",
  lanjut: "text-[#ffb020]",
  ditonton: "text-muted-foreground",
};

const MOBILE_PREVIEW = 6;

/** Daftar episode seri: cari nomor, urutkan, dan tandai dari riwayat tontonan. */
export function EpisodeGrid({ catalog, seriesSlug, episodes }: { catalog: CatalogId; seriesSlug: string; episodes: EpisodeRef[] }) {
  // Halaman seri & nonton bisa ter-mount bersamaan, jadi id harus unik.
  const filterId = useId();
  const { watched, last } = useSeriesProgress(catalog, seriesSlug);
  const [query, setQuery] = useState("");
  const [oldest, setOldest] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const list = useMemo(() => {
    const q = query.trim();
    const filtered = q ? episodes.filter((e) => (e.number ?? e.title).includes(q)) : episodes;
    return oldest ? [...filtered].reverse() : filtered;
  }, [episodes, query, oldest]);

  if (!episodes.length) {
    return <p className="text-sm text-muted-foreground">Daftar episode belum tersedia.</p>;
  }

  const tagOf = (e: EpisodeRef): Tag =>
    e.slug === last?.episodeSlug ? "lanjut" : watched.has(e.slug) ? "ditonton" : e.slug === episodes[0].slug ? "baru" : null;
  const collapsed = !expanded && !query && list.length > MOBILE_PREVIEW;

  return (
    <section aria-labelledby={`${filterId}-title`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={`${filterId}-title`} className="text-xl font-black">
          Episode <span className="font-bold text-muted-foreground">({episodes.length})</span>
        </h2>
        <div className="flex gap-2">
          {episodes.length > 12 && (
            <div className="relative hidden sm:block">
              <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <label htmlFor={filterId} className="sr-only">
                Cari nomor episode
              </label>
              <input
                id={filterId}
                inputMode="numeric"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nomor episode"
                className="h-9.5 w-44 rounded-[0.625rem] bg-popover pr-3 pl-8.5 text-[0.8rem] placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          )}
          <div role="group" aria-label="Urutan" className="flex gap-0.5 rounded-[0.625rem] bg-popover p-0.75 text-xs font-bold">
            {[
              { v: false, l: "Terbaru" },
              { v: true, l: "Terlama" },
            ].map((o) => (
              <button
                key={o.l}
                type="button"
                aria-pressed={oldest === o.v}
                onClick={() => setOldest(o.v)}
                className={cn("rounded-lg px-3 py-2 transition-colors", oldest === o.v ? "bg-input" : "text-muted-foreground hover:text-foreground")}
              >
                {o.l}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ul className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-2.5 lg:grid-cols-4">
        {list.map((e, i) => {
          const tag = tagOf(e);
          return (
            <li key={e.slug} className={cn(collapsed && i >= MOBILE_PREVIEW && "hidden sm:block")}>
              <Link
                href={watchHref(catalog, e.slug)}
                title={e.title}
                className={cn(
                  "relative flex items-center justify-between gap-3 overflow-hidden rounded-xl px-3.5 py-3 transition-colors sm:block",
                  tag === "lanjut" ? "bg-secondary shadow-[inset_0_0_0_1px_var(--primary)]" : "bg-card hover:bg-secondary",
                  tag === "ditonton" && "opacity-60 hover:opacity-100",
                )}
              >
                <span className="flex items-center justify-between gap-2 text-[0.94rem] font-black">
                  {e.number ? `Ep ${e.number}` : e.title}
                  {tag && <span className={cn("hidden text-[0.68rem] font-extrabold sm:inline", TAG_CLASS[tag])}>{TAG_LABEL[tag]}</span>}
                </span>
                <span className="flex items-center gap-2 text-xs text-muted-foreground sm:mt-0.5 sm:block">
                  {tag && <span className={cn("text-[0.68rem] font-extrabold sm:hidden", TAG_CLASS[tag])}>{TAG_LABEL[tag]}</span>}
                  {e.date}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {!list.length && <p className="mt-4 text-sm text-muted-foreground">Tidak ada episode dengan nomor itu.</p>}
      {collapsed && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="mt-2.5 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-input text-sm font-bold sm:hidden"
        >
          Tampilkan semua {list.length} episode <ChevronDown aria-hidden className="size-4" />
        </button>
      )}
    </section>
  );
}
