import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Flame } from "lucide-react";

import { genreHref, listHref } from "@/shared/lib/routes";
import { isValidSlug } from "@/shared/lib/validation";
import { getAdapter } from "@/shared/sources";
import { isCatalog } from "@/shared/sources/types";
import { Poster } from "@/shared/ui/poster";
import { CardGrid, Container, SectionHeader } from "@/shared/ui/section";
import { DetailSkeleton } from "@/shared/ui/skeletons";
import { EpisodeGrid } from "./components/episode-grid";
import { SeriesActions } from "./components/series-actions";

type Props = PageProps<"/[catalog]/[slug]">;

// Segmen milik rute lain (/anime/watch/..., /anime/genre/...): jangan sampai jadi request detail ke upstream.
const RESERVED = new Set(["watch", "genre"]);

async function load(params: Props["params"]) {
  const { catalog, slug } = await params;
  if (!isCatalog(catalog) || !isValidSlug(slug) || RESERVED.has(slug)) return null;
  const detail = await getAdapter(catalog).detail(slug);
  return detail ? { catalog, slug, detail } : null;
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
  const { catalog, slug, detail: d } = data;
  const label = "Anime";
  const hot = await getAdapter(catalog)
    .home()
    .then((h) => h.hotSlugs.includes(slug))
    .catch(() => false);
  const chips = [d.type, d.status].filter(Boolean) as string[];

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <Poster src={d.poster} title={d.title} sizes="60vw" className="absolute inset-0 -z-20 scale-110" imgClassName="blur-3xl opacity-45 saturate-150" />
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-background/30 via-background/75 to-background" />
        <Container className="pt-4 pb-2 sm:pt-6">
          <nav aria-label="Breadcrumb" className="text-[0.8rem] text-[#a8a39a]">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/" className="hover:text-foreground">
                  Beranda
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link href={listHref(catalog)} className="hover:text-foreground">
                  {label}
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="line-clamp-1 max-w-3xs text-foreground">
                {d.title}
              </li>
            </ol>
          </nav>

          <div className="mt-6 flex flex-col items-center gap-6 text-center sm:mt-12 sm:flex-row sm:items-end sm:gap-9 sm:text-left">
            <div className="relative w-44 shrink-0 sm:w-57.5">
              <Poster
                src={d.poster}
                title={d.title}
                priority
                sizes="(min-width: 640px) 230px, 176px"
                className="aspect-2/3 rounded-[1.125rem] shadow-[0_30px_60px_rgba(0,0,0,0.55)]"
              />
              {hot && (
                <span className="absolute top-3 left-3 grid size-7.5 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Flame aria-hidden className="size-4 fill-current" />
                  <span className="sr-only">Populer</span>
                </span>
              )}
            </div>
            <div className="w-full min-w-0 pb-1.5">
              <ul className="flex flex-wrap justify-center gap-2 text-[0.8rem] font-bold sm:justify-start">
                {chips.map((c) => (
                  <li key={c} className="rounded-md bg-white/10 px-2.5 py-1.5">
                    {c}
                  </li>
                ))}
                {d.score && <li className="rounded-md bg-primary px-2.5 py-1.5 text-primary-foreground">★ {d.score}</li>}
              </ul>
              <h1 className="mt-4 text-[1.9rem] leading-none font-black tracking-[-0.02em] text-balance sm:text-[2.9rem]">{d.title}</h1>
              {d.altTitles.length > 0 && <p className="mt-2.5 line-clamp-2 text-sm text-muted-foreground">{d.altTitles.join(" · ")}</p>}
              {d.genres.length > 0 && (
                <ul className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                  {d.genres.map((g) => (
                    <li key={g.id}>
                      <Link
                        href={genreHref(catalog, g.id)}
                        className="block rounded-full border border-[#34343a] px-3 py-1.5 text-[0.8rem] font-semibold transition-colors hover:border-primary hover:text-primary"
                      >
                        {g.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <SeriesActions catalog={catalog} seriesSlug={slug} episodes={d.episodes} />
            </div>
          </div>
        </Container>
      </section>

      <Container className="mt-8 grid gap-8 sm:mt-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-8">
          {d.synopsis.length > 0 && (
            <section>
              <h2 className="text-xl font-black">Sinopsis</h2>
              <div className="mt-3 space-y-3 text-[0.94rem] leading-[1.7] text-[#cfcac2]">
                {d.synopsis.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </section>
          )}
          <EpisodeGrid catalog={catalog} seriesSlug={slug} episodes={d.episodes} />
        </div>

        {d.info.length > 0 && (
          <aside className="self-start rounded-[1.25rem] bg-card px-5 py-5 lg:sticky lg:top-24">
            <h2 className="mb-1.5 text-base font-black">Informasi</h2>
            <dl>
              {d.info.map((i) => (
                <div key={i.label} className="flex justify-between gap-3 border-b border-line py-2.5 text-[0.8rem] last:border-0">
                  <dt className="text-muted-foreground">{i.label}</dt>
                  <dd className="text-right font-bold">{i.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        )}
      </Container>

      {d.recommendations.length > 0 && (
        <Container className="mt-10">
          <SectionHeader title="Mirip dengan ini" />
          <CardGrid items={d.recommendations.slice(0, 12)} variant="portrait" />
        </Container>
      )}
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
