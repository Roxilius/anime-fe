"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ListFilter } from "lucide-react";

import type { Genre } from "@/shared/sources/types";

export interface GenreLink extends Genre {
  href: string;
}

/** Semua genre dengan kotak saring; menyaring di klien tanpa request baru. */
export function GenreFilter({ genres }: { genres: GenreLink[] }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = q ? genres.filter((g) => g.name.toLowerCase().includes(q)) : genres;

  return (
    <section aria-labelledby={`${id}-title`}>
      <div className="mt-8 mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <h2 id={`${id}-title`} className="text-lg font-black">
          Semua genre <span className="font-bold text-muted-foreground">({genres.length})</span>
        </h2>
        <div className="relative w-full sm:w-70">
          <ListFilter aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor={id} className="sr-only">
            Saring genre
          </label>
          <input
            id={id}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Saring genre…"
            autoComplete="off"
            className="h-10.5 w-full rounded-xl border border-input bg-transparent pr-3 pl-10 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>
      </div>
      {shown.length ? (
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {shown.map((g) => (
            <li key={g.id}>
              <Link
                href={g.href}
                className="flex h-12 items-center justify-between gap-2 rounded-xl bg-card px-4 text-sm font-bold transition-colors hover:bg-secondary hover:text-primary"
              >
                <span className="truncate">{g.name}</span>
                {typeof g.count === "number" && <span className="text-xs font-bold text-[#5a5750] tabular-nums">{g.count.toLocaleString("id-ID")}</span>}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-8 text-center text-sm text-muted-foreground">Tidak ada genre yang cocok dengan “{query.trim()}”.</p>
      )}
    </section>
  );
}
