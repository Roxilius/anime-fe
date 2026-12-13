"use client";

import Link from "next/link";
import { useId, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";

import { useSeriesProgress } from "@/shared/history/store";
import { watchHref } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import type { CatalogId, EpisodeRef } from "@/shared/sources/types";
import { PagerButtons } from "@/shared/ui/navigation";

type Tag = "baru" | "lanjut" | "ditonton" | null;
const TAG_LABEL: Record<Exclude<Tag, null>, string> = { baru: "BARU", lanjut: "LANJUT", ditonton: "DITONTON" };
const TAG_CLASS: Record<Exclude<Tag, null>, string> = {
  baru: "text-primary",
  lanjut: "text-[#ffb020]",
  ditonton: "text-muted-foreground",
};

// 24 pas untuk 2, 3, dan 4 kolom.
const PAGE_SIZE = 24;

/** Daftar episode seri: cari nomor, urutkan, per halaman, dan tandai dari riwayat tontonan. */
export function EpisodeGrid({ catalog, seriesSlug, episodes }: { catalog: CatalogId; seriesSlug: string; episodes: EpisodeRef[] }) {
  // Halaman seri & nonton bisa ter-mount bersamaan, jadi id harus unik.
  const filterId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const { watched, last } = useSeriesProgress(catalog, seriesSlug);
  const [query, setQuery] = useState("");
  const [oldest, setOldest] = useState(false);
  const [page, setPage] = useState(1);

  const list = useMemo(() => {
    const q = query.trim();
    const filtered = q ? episodes.filter((e) => (e.number ?? e.title).includes(q)) : episodes;
    return oldest ? [...filtered].reverse() : filtered;
  }, [episodes, query, oldest]);

  if (!episodes.length) {
    return <p className="text-sm text-muted-foreground">Daftar episode belum tersedia.</p>;
  }

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * PAGE_SIZE;
  const visible = list.slice(start, start + PAGE_SIZE);

  const tagOf = (e: EpisodeRef): Tag =>
    e.slug === last?.episodeSlug ? "lanjut" : watched.has(e.slug) ? "ditonton" : e.slug === episodes[0].slug ? "baru" : null;

  const goTo = (p: number) => {
    setPage(p);
    // Kembali ke awal daftar hanya kalau judul bagian sudah lewat dari layar.
    const el = sectionRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  };

  return (
    <section ref={sectionRef} aria-labelledby={`${filterId}-title`} className="scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={`${filterId}-title`} className="text-xl font-black">
          Episode <span className="font-bold text-muted-foreground">({episodes.length})</span>
        </h2>
        <div className="flex w-full gap-2 sm:w-auto">
          {episodes.length > PAGE_SIZE && (
            <div className="relative min-w-0 flex-1 sm:flex-none">
              <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <label htmlFor={filterId} className="sr-only">
                Cari nomor episode
              </label>
              <input
                id={filterId}
                inputMode="numeric"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Nomor episode"
                className="h-9.5 w-full rounded-[0.625rem] bg-popover pr-3 pl-8.5 text-[0.8rem] placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-44"
              />
            </div>
          )}
          <div role="group" aria-label="Urutan" className="flex shrink-0 gap-0.5 rounded-[0.625rem] bg-popover p-0.75 text-xs font-bold">
            {[
              { v: false, l: "Terbaru" },
              { v: true, l: "Terlama" },
            ].map((o) => (
              <button
                key={o.l}
                type="button"
                aria-pressed={oldest === o.v}
                onClick={() => {
                  setOldest(o.v);
                  setPage(1);
                }}
                className={cn("rounded-lg px-3 py-2 transition-colors", oldest === o.v ? "bg-input" : "text-muted-foreground hover:text-foreground")}
              >
                {o.l}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ul className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5 lg:grid-cols-4">
        {visible.map((e) => {
          const tag = tagOf(e);
          return (
            <li key={e.slug}>
              <Link
                href={watchHref(catalog, e.slug)}
                title={e.title}
                className={cn(
                  "relative block overflow-hidden rounded-xl px-3.5 py-3 transition-colors",
                  tag === "lanjut" ? "bg-secondary shadow-[inset_0_0_0_1px_var(--primary)]" : "bg-card hover:bg-secondary",
                  tag === "ditonton" && "opacity-60 hover:opacity-100",
                )}
              >
                <span className="flex items-center justify-between gap-2 text-[0.94rem] font-black">
                  <span className="truncate">{e.number ? `Ep ${e.number}` : e.title}</span>
                  {tag && <span className={cn("shrink-0 text-[0.62rem] font-extrabold sm:text-[0.68rem]", TAG_CLASS[tag])}>{TAG_LABEL[tag]}</span>}
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">{e.date}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      {!list.length && <p className="mt-4 text-sm text-muted-foreground">Tidak ada episode dengan nomor itu.</p>}

      {totalPages > 1 && (
        <div className="mt-5 flex flex-col items-center gap-3">
          <PagerButtons page={current} total={totalPages} onChange={goTo} />
          <p className="text-xs text-muted-foreground" aria-live="polite">
            Episode {start + 1}–{start + visible.length} dari {list.length}
          </p>
        </div>
      )}
    </section>
  );
}
