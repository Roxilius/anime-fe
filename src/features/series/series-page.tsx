import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Play, Star } from "lucide-react";

import { Reveal } from "@/shared/motion/reveal";
import { genreHref, watchHref } from "@/shared/lib/routes";
import { isValidSlug } from "@/shared/lib/validation";
import { getAdapter } from "@/shared/sources";
import { isCatalog } from "@/shared/sources/types";
import { GenreChips } from "@/shared/ui/navigation";
import { Poster } from "@/shared/ui/poster";
import { CardGrid, Container, SectionHeader } from "@/shared/ui/section";
import { DetailSkeleton } from "@/shared/ui/skeletons";
import { EpisodeGrid } from "./components/episode-grid";

type Props = PageProps<"/[catalog]/[slug]">;

// Segmen milik rute lain (/anime/watch/..., /anime/genre/...): jangan sampai jadi request detail ke upstream.
const RESERVED = new Set(["watch", "genre"]);

async function load(params: Props["params"]) {
  const { catalog, slug } = await params;
  if (!isCatalog(catalog) || !isValidSlug(slug) || RESERVED.has(slug)) return null;
  const detail = await getAdapter(catalog).detail(slug);
  return detail ? { catalog, detail } : null;
}

export async function generateSeriesMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params).catch(() => null);
  if (!data) return { title: "Tidak ditemukan" };
  const { detail } = data;
  return {
    title: detail.title,
    description: detail.synopsis[0]?.slice(0, 160) ?? `Nonton ${detail.title} subtitle Indonesia.`,
    openGraph: detail.poster ? { images: [{ url: detail.poster }] } : undefined,
  };
}

async function SeriesContent({ params }: Props) {
  const data = await load(params);
  if (!data) notFound();
  const { catalog, detail: d } = data;
  const latest = d.episodes[0];
  const first = d.episodes.at(-1);
  const tags = [d.type, d.status].filter(Boolean) as string[];

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-line">
        <Poster src={d.poster} title={d.title} sizes="100vw" className="absolute inset-0 -z-20 scale-110" imgClassName="blur-3xl opacity-40 saturate-150" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-background via-background/80 to-background/40" />
        <Container className="grid gap-10 pt-12 pb-14 md:grid-cols-[17rem_1fr] md:pt-16 lg:gap-14">
          <Reveal>
            <Poster src={d.poster} title={d.title} priority sizes="(min-width: 768px) 272px, 60vw" className="aspect-2/3 w-56 shadow-2xl shadow-black/60 md:w-full" />
          </Reveal>
          <Reveal delay={0.1} className="min-w-0">
            <p className="eyebrow text-primary">{catalog === "anime" ? "Anime" : "Donghua"}</p>
            <h1 className="display mt-3 text-[clamp(2.4rem,6vw,5.5rem)] leading-[0.9] font-semibold text-balance italic">{d.title}</h1>
            {d.altTitles.length > 0 && <p className="mt-3 text-sm text-muted-foreground">{d.altTitles.join(" · ")}</p>}

            <ul className="mt-6 flex flex-wrap items-center gap-2">
              {d.score && (
                <li className="flex items-center gap-1 bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground">
                  <Star aria-hidden className="size-3 fill-current" /> {d.score}
                </li>
              )}
              {tags.map((t) => (
                <li key={t} className="border border-foreground/25 px-2.5 py-1 text-xs font-semibold tracking-wider uppercase">
                  {t}
                </li>
              ))}
              <li className="px-1 text-xs text-muted-foreground">{d.episodes.length} episode tersedia</li>
            </ul>

            <div className="mt-7 flex flex-wrap gap-3">
              {latest && (
                <Link
                  href={watchHref(catalog, latest.slug)}
                  className="flex items-center gap-2.5 bg-foreground px-6 py-3.5 text-sm font-bold tracking-wide text-background uppercase transition-colors hover:bg-primary"
                >
                  <Play aria-hidden className="size-4 fill-current" /> {latest.number ? `Episode ${latest.number}` : "Tonton"}
                </Link>
              )}
              {first && first.slug !== latest?.slug && (
                <Link
                  href={watchHref(catalog, first.slug)}
                  className="border border-foreground/30 px-6 py-3.5 text-sm font-bold tracking-wide uppercase transition-colors hover:border-foreground"
                >
                  Mulai dari awal
                </Link>
              )}
            </div>

            {d.synopsis.length > 0 && (
              <div className="mt-8 max-w-3xl space-y-3 text-[0.95rem] leading-relaxed text-foreground/80">
                {d.synopsis.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}

            {d.info.length > 0 && (
              <dl className="mt-8 grid max-w-3xl grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-6 sm:grid-cols-3 lg:grid-cols-4">
                {d.info.map((i) => (
                  <div key={i.label}>
                    <dt className="eyebrow text-[0.65rem]">{i.label}</dt>
                    <dd className="mt-1 text-sm font-medium">{i.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-8">
              <GenreChips genres={d.genres} hrefFor={(id) => genreHref(catalog, id)} />
            </div>
          </Reveal>
        </Container>
      </section>

      <Container className="space-y-20 pt-14">
        <section>
          <SectionHeader title="Daftar" accent="episode" />
          <EpisodeGrid catalog={catalog} episodes={d.episodes} />
        </section>
        {d.recommendations.length > 0 && (
          <section>
            <SectionHeader title="Mungkin" accent="kamu suka" />
            <CardGrid items={d.recommendations.slice(0, 12)} variant="portrait" />
          </section>
        )}
      </Container>
    </>
  );
}

export function SeriesPage(props: Props) {
  return (
    <Suspense
      fallback={
        <Container className="pt-12 pb-14">
          <DetailSkeleton />
        </Container>
      }
    >
      <SeriesContent {...props} />
    </Suspense>
  );
}
