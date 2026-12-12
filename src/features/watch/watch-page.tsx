import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, Download, LayoutGrid } from "lucide-react";

import { genreHref, seriesHref, watchHref } from "@/shared/lib/routes";
import { isSafeHttpsUrl, isValidSlug } from "@/shared/lib/validation";
import { getAdapter } from "@/shared/sources";
import { isCatalog, type DownloadGroup } from "@/shared/sources/types";
import { GenreChips } from "@/shared/ui/navigation";
import { Container, SectionHeader } from "@/shared/ui/section";
import { Shimmer } from "@/shared/ui/skeletons";
import { EpisodeGrid } from "@/features/series/components/episode-grid";
import { Player } from "./components/player";

type Props = PageProps<"/[catalog]/watch/[episode]">;

async function load(params: Props["params"]) {
  const { catalog, episode } = await params;
  if (!isCatalog(catalog) || !isValidSlug(episode)) return null;
  const page = await getAdapter(catalog).episode(episode);
  return page ? { catalog, page } : null;
}

export async function generateWatchMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params).catch(() => null);
  if (!data) return { title: "Tidak ditemukan" };
  const { page } = data;
  return {
    title: page.title,
    description: page.synopsis[0]?.slice(0, 160) ?? `Nonton ${page.title} subtitle Indonesia.`,
    openGraph: page.poster ? { images: [{ url: page.poster }] } : undefined,
  };
}

function Downloads({ groups }: { groups: DownloadGroup[] }) {
  const usable = groups
    .map((g) => ({ ...g, qualities: g.qualities.map((q) => ({ ...q, links: q.links.filter((l) => isSafeHttpsUrl(l.url)) })).filter((q) => q.links.length) }))
    .filter((g) => g.qualities.length);
  if (!usable.length) return null;
  return (
    <section>
      <SectionHeader title="Unduh" accent="episode" />
      <div className="space-y-8">
        {usable.map((g) => (
          <div key={g.format}>
            <p className="eyebrow mb-3 text-primary">{g.format}</p>
            <ul className="divide-y divide-line border-y border-line">
              {g.qualities.map((q) => (
                <li key={q.quality} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-6">
                  <span className="display w-20 shrink-0 text-xl italic">{q.quality}</span>
                  <span className="flex flex-wrap gap-2">
                    {q.links.map((l) => (
                      <a
                        key={l.url}
                        href={l.url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="flex items-center gap-1.5 bg-secondary px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <Download aria-hidden className="size-3" /> {l.label}
                      </a>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

async function WatchContent({ params }: Props) {
  const data = await load(params);
  if (!data) notFound();
  const { catalog, page: p } = data;
  const nav = "flex items-center gap-2 border border-line px-4 py-3 text-xs font-semibold tracking-[0.12em] uppercase transition-colors hover:border-foreground";

  return (
    <>
      <Container className="pt-8 md:pt-10">
        <nav aria-label="Lokasi" className="mb-5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Link href={`/${catalog}`} className="eyebrow hover:text-foreground">
            {catalog === "anime" ? "Anime" : "Donghua"}
          </Link>
          {p.seriesSlug && (
            <>
              <span aria-hidden>/</span>
              <Link href={seriesHref(catalog, p.seriesSlug)} className="hover:text-foreground">
                {p.seriesTitle ?? "Detail"}
              </Link>
            </>
          )}
        </nav>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0">
            <Player title={p.title} defaultUrl={p.defaultUrl} servers={p.servers} />
          </div>
          <div>
            <p className="eyebrow text-primary">{p.episode ? `Episode ${p.episode}` : "Sedang diputar"}</p>
            <h1 className="display mt-2 text-3xl leading-[0.95] font-semibold text-balance italic md:text-4xl">{p.seriesTitle ?? p.title}</h1>
            {p.released && <p className="mt-2 text-sm text-muted-foreground">{p.released}</p>}

            <div className="mt-6 grid grid-cols-2 gap-2">
              {p.prevSlug ? (
                <Link href={watchHref(catalog, p.prevSlug)} className={nav} rel="prev">
                  <ArrowLeft aria-hidden className="size-4" /> Sebelumnya
                </Link>
              ) : (
                <span />
              )}
              {p.nextSlug ? (
                <Link href={watchHref(catalog, p.nextSlug)} className={`${nav} justify-end`} rel="next">
                  Berikutnya <ArrowRight aria-hidden className="size-4" />
                </Link>
              ) : (
                <span />
              )}
            </div>
            {p.seriesSlug && (
              <Link href={seriesHref(catalog, p.seriesSlug)} className={`${nav} mt-2 justify-center`}>
                <LayoutGrid aria-hidden className="size-4" /> Semua episode
              </Link>
            )}

            {p.synopsis.length > 0 && (
              <p className="mt-6 line-clamp-6 text-sm leading-relaxed text-foreground/75">{p.synopsis.join(" ")}</p>
            )}
            <div className="mt-6">
              <GenreChips genres={p.genres} hrefFor={(id) => genreHref(catalog, id)} />
            </div>
          </div>
        </div>
      </Container>

      <Container className="space-y-20 pt-16">
        {p.related.length > 0 && (
          <section>
            <SectionHeader title="Episode" accent="lainnya" />
            <EpisodeGrid catalog={catalog} episodes={p.related} currentSlug={p.slug} />
          </section>
        )}
        <Downloads groups={p.downloads} />
      </Container>
    </>
  );
}

function WatchSkeleton() {
  return (
    <Container className="pt-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Shimmer className="aspect-video w-full" />
        <div className="space-y-4">
          <Shimmer className="h-4 w-24" />
          <Shimmer className="h-10 w-full" />
          <Shimmer className="h-10 w-2/3" />
          <Shimmer className="h-12 w-full" />
        </div>
      </div>
    </Container>
  );
}

export function WatchPage(props: Props) {
  return (
    <Suspense fallback={<WatchSkeleton />}>
      <WatchContent {...props} />
    </Suspense>
  );
}
