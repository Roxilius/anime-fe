import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { genreHref, listHref, seriesHref, watchHref } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { isSafeHttpsUrl, isValidSlug } from "@/shared/lib/validation";
import { getAdapter } from "@/shared/sources";
import { isCatalog, type DownloadGroup, type EpisodeRef } from "@/shared/sources/types";
import { GenreChips } from "@/shared/ui/navigation";
import { Container } from "@/shared/ui/section";
import { Shimmer } from "@/shared/ui/skeletons";
import { EpisodeList } from "./components/episode-list";
import { Player } from "./components/player";
import { RecordWatch } from "./components/record-watch";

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

function usableDownloads(groups: DownloadGroup[]): DownloadGroup[] {
  return groups
    .map((g) => ({ ...g, qualities: g.qualities.map((q) => ({ ...q, links: q.links.filter((l) => isSafeHttpsUrl(l.url)) })).filter((q) => q.links.length) }))
    .filter((g) => g.qualities.length);
}

function Downloads({ groups }: { groups: DownloadGroup[] }) {
  return (
    <section id="unduh" className="scroll-mt-24">
      <h2 className="mb-3 text-lg font-black">Unduh episode</h2>
      <ul className="overflow-hidden rounded-2xl bg-card">
        {groups.flatMap((g) =>
          g.qualities.map((q) => (
            <li key={`${g.format}-${q.quality}`} className="flex flex-wrap items-center gap-x-3.5 gap-y-2 border-b border-[#1c1c20] px-4 py-3 last:border-0">
              <span className="w-14 text-xs font-extrabold text-muted-foreground">{g.format}</span>
              <span className="w-14 rounded-[0.45rem] bg-[#1f1f23] py-1 text-center text-xs font-extrabold">{q.quality}</span>
              <span className="flex flex-wrap gap-1.5">
                {q.links.map((l) => (
                  <a
                    key={l.url}
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="rounded-lg border border-input px-2.5 py-1.5 text-xs font-bold transition-colors hover:border-primary hover:text-primary"
                  >
                    {l.label}
                  </a>
                ))}
              </span>
            </li>
          )),
        )}
      </ul>
    </section>
  );
}

function EpisodeNav({ href, rel, label }: { href?: string; rel: "prev" | "next"; label: string }) {
  const content =
    rel === "prev" ? (
      <>
        <ChevronLeft aria-hidden className="size-4" /> {label}
      </>
    ) : (
      <>
        {label} <ChevronRight aria-hidden className="size-4" />
      </>
    );
  const base = "flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#17171a] px-4 text-sm font-bold sm:flex-none";
  return href ? (
    <Link href={href} rel={rel} className={cn(base, "transition-colors hover:bg-secondary")}>
      {content}
    </Link>
  ) : (
    <span aria-disabled="true" className={cn(base, "text-[#5a5750]")}>
      {content}
    </span>
  );
}

const epName = (list: EpisodeRef[], slug: string | undefined, fallback: string) => {
  const n = slug ? list.find((e) => e.slug === slug)?.number : undefined;
  return n ? `Ep ${n}` : fallback;
};

async function WatchContent({ params }: Props) {
  const data = await load(params);
  if (!data) notFound();
  const { catalog, page: p } = data;
  const label = "Anime";
  const downloads = usableDownloads(p.downloads);
  const series = p.seriesTitle ?? p.title;
  const meta = [p.released && `Rilis ${p.released}`, p.genres.slice(0, 3).map((g) => g.name).join(", ")].filter(Boolean).join(" · ");

  return (
    <Container className="pt-4 sm:pt-5">
      <RecordWatch
        catalog={catalog}
        episodeSlug={p.slug}
        seriesSlug={p.seriesSlug}
        seriesTitle={series}
        poster={p.poster}
        episode={p.episode}
      />
      <nav aria-label="Breadcrumb" className="mb-4 text-[0.8rem] text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href={listHref(catalog)} className="hover:text-foreground">
              {label}
            </Link>
          </li>
          {p.seriesSlug && (
            <>
              <li aria-hidden>/</li>
              <li className="line-clamp-1 max-w-56">
                <Link href={seriesHref(catalog, p.seriesSlug)} className="hover:text-foreground">
                  {series}
                </Link>
              </li>
            </>
          )}
          {p.episode && (
            <>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-foreground">
                Episode {p.episode}
              </li>
            </>
          )}
        </ol>
      </nav>

      <Player title={p.title} defaultUrl={p.defaultUrl} servers={p.servers} downloadHref={downloads.length ? "#unduh" : undefined}>
        <div className="mt-4 flex flex-col gap-3 sm:mt-5 sm:flex-row sm:items-start sm:gap-5">
          <div className="min-w-0 flex-1">
            <h1 className="text-xl leading-tight font-black text-balance sm:text-[1.6rem]">
              {series} {p.episode && <span className="text-primary">· Episode {p.episode}</span>}
            </h1>
            {meta && <p className="mt-1.5 text-[0.8rem] text-muted-foreground">{meta}</p>}
          </div>
          <div className="flex gap-2">
            <EpisodeNav rel="prev" href={p.prevSlug && watchHref(catalog, p.prevSlug)} label={epName(p.related, p.prevSlug, "Sebelumnya")} />
            <EpisodeNav rel="next" href={p.nextSlug && watchHref(catalog, p.nextSlug)} label={epName(p.related, p.nextSlug, "Berikutnya")} />
          </div>
        </div>
      </Player>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <EpisodeList catalog={catalog} seriesSlug={p.seriesSlug} episodes={p.related} currentSlug={p.slug} />
        <div className="min-w-0 space-y-6 lg:order-first">
          {downloads.length > 0 && <Downloads groups={downloads} />}
          {(p.synopsis.length > 0 || p.genres.length > 0) && (
            <section>
              <h2 className="mb-2 text-lg font-black">Tentang seri</h2>
              {p.synopsis.length > 0 && <p className="line-clamp-6 text-sm leading-[1.65] text-[#cfcac2]">{p.synopsis.join(" ")}</p>}
              <GenreChips className="mt-4" genres={p.genres} hrefFor={(id) => genreHref(catalog, id)} />
              {p.seriesSlug && (
                <Link href={seriesHref(catalog, p.seriesSlug)} className="mt-4 inline-block text-sm font-bold text-primary hover:underline">
                  Lihat detail seri
                </Link>
              )}
            </section>
          )}
        </div>
      </div>
    </Container>
  );
}

function WatchSkeleton() {
  return (
    <Container className="pt-5">
      <Shimmer className="mb-4 h-4 w-56 rounded" />
      <Shimmer className="-mx-4 aspect-video sm:mx-0 sm:rounded-[1.25rem]" />
      <Shimmer className="mt-5 h-8 w-2/3 rounded-lg" />
      <Shimmer className="mt-4 h-14 rounded-2xl" />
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
