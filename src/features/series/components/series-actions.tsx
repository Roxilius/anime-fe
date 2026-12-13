"use client";

import Link from "next/link";
import { Play } from "lucide-react";

import { useSeriesProgress } from "@/shared/history/store";
import { watchHref } from "@/shared/lib/routes";
import type { CatalogId, EpisodeRef } from "@/shared/sources/types";

const primary =
  "flex h-12 items-center justify-center gap-2.5 rounded-[0.875rem] bg-primary px-6 text-[0.94rem] font-extrabold text-primary-foreground transition hover:brightness-110 sm:rounded-full";
const outline =
  "flex h-12 items-center justify-center rounded-[0.875rem] border border-foreground/35 px-5 text-[0.94rem] font-bold transition-colors hover:border-foreground sm:rounded-full";
const ghost = "flex h-12 items-center justify-center rounded-full px-4 text-[0.94rem] font-bold text-[#a8a39a] transition-colors hover:text-foreground";

const epLabel = (e: EpisodeRef) => (e.number ? `Episode ${e.number}` : e.title);

/** Tombol tonton: lanjut dari riwayat bila ada, selain itu episode terbaru dan episode pertama. */
export function SeriesActions({ catalog, seriesSlug, episodes }: { catalog: CatalogId; seriesSlug: string; episodes: EpisodeRef[] }) {
  const { last } = useSeriesProgress(catalog, seriesSlug);
  const latest = episodes[0];
  const first = episodes.at(-1);
  if (!latest) return null;

  const resume = last && episodes.find((e) => e.slug === last.episodeSlug);
  const showFirst = first && first.slug !== latest.slug && first.slug !== resume?.slug;

  return (
    <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap">
      {resume ? (
        <>
          <Link href={watchHref(catalog, resume.slug)} className={`${primary} col-span-2`}>
            <Play aria-hidden className="size-4 fill-current" /> Lanjut {epLabel(resume)}
          </Link>
          {resume.slug !== latest.slug && (
            <Link href={watchHref(catalog, latest.slug)} className={outline}>
              Terbaru{latest.number ? ` · ${latest.number}` : ""}
            </Link>
          )}
        </>
      ) : (
        <Link href={watchHref(catalog, latest.slug)} className={`${primary} col-span-2`}>
          <Play aria-hidden className="size-4 fill-current" /> Tonton {epLabel(latest)}
        </Link>
      )}
      {showFirst && (
        <Link href={watchHref(catalog, first.slug)} className={resume ? ghost : outline}>
          Mulai dari {first.number ? `Ep ${first.number}` : "awal"}
        </Link>
      )}
    </div>
  );
}
