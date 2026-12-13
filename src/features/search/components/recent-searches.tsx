"use client";

import Link from "next/link";
import { useEffect } from "react";
import { History, X } from "lucide-react";

import { clearSearches, recordSearch, useRecentSearches } from "@/shared/history/store";
import { searchHref } from "@/shared/lib/routes";

/** Simpan kata kunci yang sedang dicari ke riwayat pencarian lokal. */
export function RecordSearch({ q }: { q: string }) {
  useEffect(() => recordSearch(q), [q]);
  return null;
}

export function RecentSearches({ exclude }: { exclude?: string }) {
  const recent = (useRecentSearches() ?? []).filter((r) => r !== exclude?.toLowerCase());
  if (!recent.length) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
        <History aria-hidden className="size-3.5" /> Terakhir dicari
      </span>
      {recent.map((r) => (
        <Link
          key={r}
          href={searchHref(r)}
          className="rounded-full bg-card px-3 py-1.5 text-xs font-semibold text-[#c8c3ba] transition-colors hover:bg-secondary hover:text-foreground"
        >
          {r}
        </Link>
      ))}
      <button
        type="button"
        onClick={clearSearches}
        className="flex items-center gap-1 rounded-full px-2 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
      >
        <X aria-hidden className="size-3" /> Hapus
      </button>
    </div>
  );
}
