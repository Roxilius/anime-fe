import Link from "next/link";

import { genreHref } from "@/shared/lib/routes";
import { getAdapter } from "@/shared/sources";
import type { Genre } from "@/shared/sources/types";
import { cn } from "@/shared/lib/utils";

/** Genre anime dengan judul terbanyak (urutan asli bila sumber tidak memberi jumlah). */
export async function popularGenres(limit: number): Promise<Genre[]> {
  const list = await getAdapter("anime")
    .genres()
    .catch(() => [] as Genre[]);
  const counted = list.some((g) => g.count !== undefined);
  return (counted ? [...list].sort((a, b) => (b.count ?? 0) - (a.count ?? 0)) : list).slice(0, limit);
}

export async function GenrePills({ limit = 8, className }: { limit?: number; className?: string }) {
  const genres = await popularGenres(limit);
  if (!genres.length) return null;
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)}>
      {genres.map((g) => (
        <li key={g.id}>
          <Link
            href={genreHref("anime", g.id)}
            className="block rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            {g.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
