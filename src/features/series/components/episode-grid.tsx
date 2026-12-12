"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { Search } from "lucide-react";

import { watchHref } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import type { CatalogId, EpisodeRef } from "@/shared/sources/types";

export function EpisodeGrid({
  catalog,
  episodes,
  currentSlug,
}: {
  catalog: CatalogId;
  episodes: EpisodeRef[];
  currentSlug?: string;
}) {
  // useId, bukan id tetap: halaman seri & nonton bisa ter-mount bersamaan (satu
  // tersembunyi di <Activity>), dan id kembar membuat label menunjuk input yang salah.
  const filterId = useId();
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim();
    return q ? episodes.filter((e) => (e.number ?? e.title).includes(q)) : episodes;
  }, [episodes, query]);

  if (!episodes.length) {
    return <p className="text-sm text-muted-foreground">Daftar episode belum tersedia.</p>;
  }

  return (
    <div>
      {episodes.length > 24 && (
        <div className="relative mb-5 max-w-xs">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor={filterId} className="sr-only">
            Cari nomor episode
          </label>
          <input
            id={filterId}
            inputMode="numeric"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nomor episode…"
            className="h-10 w-full bg-secondary pr-3 pl-9 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      )}
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8">
        {filtered.map((e, i) => {
          const current = e.slug === currentSlug;
          return (
            <li key={e.slug}>
              <Link
                href={watchHref(catalog, e.slug)}
                aria-current={current ? "page" : undefined}
                title={e.date}
                className={cn(
                  "group flex h-full flex-col justify-between border px-3 py-2.5 transition-colors",
                  current
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-line hover:border-foreground",
                )}
              >
                <span className="eyebrow text-[0.62rem] text-inherit opacity-70">
                  {i === 0 && !query && !current ? "Terbaru" : "Episode"}
                </span>
                <span className="display text-2xl leading-none font-semibold italic">{e.number ?? "–"}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      {!filtered.length && <p className="mt-4 text-sm text-muted-foreground">Tidak ada episode dengan nomor itu.</p>}
    </div>
  );
}
