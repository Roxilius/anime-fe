import { Suspense } from "react";

import { RankRowView } from "@/shared/ui/cards";
import { Dateline } from "./components/dateline";
import { HeroSkeleton, HeroSlider, type HeroSlide } from "./components/hero";
import { CardGrid, Container, EmptyState, SectionHeader } from "@/shared/ui/section";
import { GridSkeleton, HeaderSkeleton } from "@/shared/ui/skeletons";
import { Ticker } from "./components/ticker";
import { Reveal } from "@/shared/motion/reveal";
import { listHref } from "@/shared/lib/routes";
import { getAdapter } from "@/shared/sources";
import { site } from "@/shared/lib/site";
import type { CatalogId, HomeData, SeriesCard } from "@/shared/sources/types";

/** Home tetap tampil walau satu sumber gagal: seksinya saja yang kosong. */
async function home(catalog: CatalogId): Promise<HomeData | null> {
  return getAdapter(catalog)
    .home()
    .catch(() => null);
}

function toSlide(card: SeriesCard): HeroSlide {
  return {
    catalog: card.catalog,
    slug: card.slug,
    title: card.title,
    poster: card.poster,
    year: card.year,
    genres: (card.genres ?? []).slice(0, 4).map((g) => g.name),
    synopsis: card.synopsis,
    status: card.status,
    type: card.type,
    score: card.score,
  };
}

async function HomeHero() {
  const anime = await home("anime");
  let cards: SeriesCard[] = anime?.spotlight.length ? anime.spotlight : (anime?.ranking.slice(0, 6) ?? []);
  if (!cards.length) cards = (await home("donghua"))?.spotlight ?? [];
  if (!cards.length) return null;
  const top = anime?.ranking[0];
  const king = top && { catalog: top.catalog, slug: top.slug, title: top.title, poster: top.poster };
  return <HeroSlider slides={cards.slice(0, 8).map(toSlide)} king={king} />;
}

async function HomeTicker() {
  const [anime, donghua] = await Promise.all([home("anime"), home("donghua")]);
  const items = [...(anime?.latest.slice(0, 10) ?? []), ...(donghua?.latest.slice(0, 8) ?? [])];
  return <Ticker items={items} />;
}

async function AnimeLatest() {
  const data = await home("anime");
  return (
    <section>
      <SectionHeader title="Episode" accent="terbaru" eyebrow="Anime" href={listHref("anime", "latest")} />
      {data?.latest.length ? (
        <CardGrid items={data.latest.slice(0, 12)} priorityCount={6} />
      ) : (
        <EmptyState title="Belum bisa dimuat">Daftar anime belum bisa dimuat. Coba muat ulang sebentar lagi.</EmptyState>
      )}
    </section>
  );
}

async function HomeDateline() {
  const [anime, donghua] = await Promise.all([home("anime"), home("donghua")]);
  return <Dateline count={(anime?.latest.length ?? 0) + (donghua?.latest.length ?? 0)} />;
}

async function RankingAndDonghua() {
  const [anime, donghua] = await Promise.all([home("anime"), home("donghua")]);
  const ranking = anime?.ranking ?? [];
  const latest = donghua?.latest ?? [];

  const donghuaBlock = (
    <section className="min-w-0">
      <SectionHeader title="Donghua" accent="terbaru" eyebrow="Donghua" href={listHref("donghua", "latest")} />
      {latest.length ? (
        <CardGrid items={latest.slice(0, ranking.length ? 6 : 12)} variant={ranking.length ? "compact" : "portrait"} />
      ) : (
        <EmptyState title="Belum bisa dimuat">Daftar donghua belum bisa dimuat. Coba muat ulang sebentar lagi.</EmptyState>
      )}
    </section>
  );

  if (!ranking.length) return donghuaBlock;

  return (
    <div className="grid gap-16 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
      <section className="min-w-0">
        <SectionHeader title="Top" accent="10" eyebrow="Paling ramai minggu ini" />
        <Reveal>
          <ol>
            {ranking.map((r) => (
              <li key={r.slug}>
                <RankRowView card={r} />
              </li>
            ))}
          </ol>
        </Reveal>
      </section>
      {donghuaBlock}
    </div>
  );
}

async function MoreSections() {
  const [anime, donghua] = await Promise.all([home("anime"), home("donghua")]);
  const sections = [...(anime?.sections ?? []), ...(donghua?.sections ?? [])];
  return (
    <>
      {sections.map((s) => {
        const [first, ...rest] = s.title.split(" ");
        return (
          <section key={s.title}>
            <SectionHeader title={first} accent={rest.join(" ")} href={s.href} />
            <CardGrid items={s.items.slice(0, 12)} variant="portrait" />
          </section>
        );
      })}
    </>
  );
}

function SectionFallback({ landscape }: { landscape?: boolean }) {
  return (
    <div>
      <HeaderSkeleton />
      <GridSkeleton count={6} landscape={landscape} />
    </div>
  );
}

export function HomePage() {
  return (
    <>
      <h1 className="sr-only">{site.name}: nonton anime dan donghua subtitle Indonesia</h1>
      <Suspense fallback={<div className="h-[2.4rem] border-b border-line" />}>
        <HomeDateline />
      </Suspense>
      <Suspense fallback={<HeroSkeleton />}>
        <HomeHero />
      </Suspense>
      <Suspense fallback={<div className="h-10 bg-primary/80" />}>
        <HomeTicker />
      </Suspense>
      <Container className="space-y-20 pt-16">
        <Suspense fallback={<SectionFallback landscape />}>
          <AnimeLatest />
        </Suspense>
        <Suspense fallback={<SectionFallback />}>
          <RankingAndDonghua />
        </Suspense>
        <Suspense fallback={<SectionFallback />}>
          <MoreSections />
        </Suspense>
      </Container>
    </>
  );
}
