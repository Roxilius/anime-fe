import Link from "next/link";
import { Play } from "lucide-react";

import { Reveal } from "@/shared/motion/reveal";
import { seriesHref, watchHref } from "@/shared/lib/routes";
import type { CatalogId } from "@/shared/sources/types";
import { Poster } from "@/shared/ui/poster";

export interface HeroData {
  catalog: CatalogId;
  slug: string;
  title: string;
  poster?: string;
  score?: string;
  tags: string[];
  synopsis?: string;
  latestEpisode?: { slug: string; number?: string };
  eyebrow: string;
}

function DisplayTitle({ title }: { title: string }) {
  const [first, ...rest] = title.split(" ");
  if (!rest.length) return <span className="font-extrabold not-italic">{first}</span>;
  return (
    <>
      <span className="font-extrabold not-italic">{first}</span> {rest.join(" ")}
    </>
  );
}

export function Hero({ data }: { data: HeroData }) {
  return (
    <section aria-label="Sorotan" className="relative isolate overflow-hidden border-b border-line">
      <Poster
        src={data.poster}
        title={data.title}
        sizes="100vw"
        className="absolute inset-0 -z-20 scale-110"
        imgClassName="blur-3xl opacity-35 saturate-150"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-background via-background/75 to-background/40" />

      <div className="mx-auto grid max-w-350 md:min-h-136 md:grid-cols-[1.1fr_1fr]">
        <Reveal className="relative z-10 -mt-16 flex flex-col justify-between gap-10 px-5 pb-12 sm:-mt-24 md:mt-0 md:px-9 md:py-16">
          <div>
            <p className="eyebrow text-primary">{data.eyebrow}</p>
            <h1 className="display mt-5 text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.88] font-light text-balance italic">
              <DisplayTitle title={data.title} />
            </h1>
            {data.synopsis && (
              <p className="mt-6 line-clamp-3 max-w-lg text-[0.95rem] leading-relaxed text-foreground/75">{data.synopsis}</p>
            )}
            <p className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              {data.score && <strong className="text-foreground">★ {data.score}</strong>}
              {data.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {data.latestEpisode && (
              <Link
                href={watchHref(data.catalog, data.latestEpisode.slug)}
                className="flex items-center gap-2.5 bg-primary px-6 py-3.5 text-sm font-bold tracking-wide text-primary-foreground uppercase transition-colors hover:bg-foreground"
              >
                <Play aria-hidden className="size-4 fill-current" />
                Tonton {data.latestEpisode.number ? `Episode ${data.latestEpisode.number}` : "sekarang"}
              </Link>
            )}
            <Link
              href={seriesHref(data.catalog, data.slug)}
              className="border border-foreground/40 px-6 py-3.5 text-sm font-bold tracking-wide uppercase transition-colors hover:border-foreground"
            >
              Detail
            </Link>
          </div>
        </Reveal>

        <div className="relative order-first aspect-4/3 sm:aspect-video md:order-0 md:aspect-auto">
          <Poster src={data.poster} title={data.title} priority sizes="(min-width: 768px) 48vw, 100vw" className="absolute inset-0" />
          <div className="absolute inset-0 hidden bg-linear-to-r from-background via-background/10 via-35% to-transparent md:block" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-background to-transparent md:h-1/4" />
        </div>
      </div>
    </section>
  );
}

export function HeroSkeleton() {
  return (
    <div className="border-b border-line">
      <div className="mx-auto grid max-w-350 md:min-h-136 md:grid-cols-[1.1fr_1fr]">
        <div className="aspect-4/3 animate-pulse bg-card sm:aspect-video md:hidden" />
        <div className="px-5 pt-8 pb-12 md:px-9 md:py-16">
          <div className="h-3 w-40 animate-pulse bg-card" />
          <div className="mt-5 h-24 w-4/5 animate-pulse bg-card" />
          <div className="mt-6 h-4 w-2/3 animate-pulse bg-card" />
          <div className="mt-10 h-12 w-56 animate-pulse bg-card" />
        </div>
        <div className="hidden animate-pulse bg-card md:block" />
      </div>
    </div>
  );
}
