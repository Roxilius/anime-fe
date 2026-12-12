import { Suspense } from "react";

import { RankRowView } from "@/shared/ui/cards";
import { Dateline } from "./components/dateline";
import { Hero, HeroSkeleton, type HeroData } from "./components/hero";
import { CardGrid, Container, EmptyState, SectionHeader } from "@/shared/ui/section";
import { GridSkeleton, HeaderSkeleton } from "@/shared/ui/skeletons";
import { Ticker } from "./components/ticker";
import { Reveal } from "@/shared/motion/reveal";
import { listHref } from "@/shared/lib/routes";
import { getAdapter } from "@/shared/sources";
import type { CatalogId, HomeData } from "@/shared/sources/types";

/** Home tetap tampil walau satu sumber gagal: seksinya saja yang kosong. */
async function home(catalog: CatalogId): Promise<HomeData | null> {
  return getAdapter(catalog)
    .home()
    .catch(() => null);
}

async function HomeHero() {
  const anime = await home("anime");
  const top = anime?.ranking[0];
  if (!top) {
    const dh = (await home("donghua"))?.spotlight[0];
    if (!dh) return null;
    return (
      <Hero
        data={{ catalog: "donghua", slug: dh.slug, title: dh.title, poster: dh.poster, tags: ["Donghua"], synopsis: dh.synopsis, eyebrow: "Sorotan donghua" }}
      />
    );
  }
  const detail = await getAdapter("anime")
    .detail(top.slug)
    .catch(() => null);
  const data: HeroData = {
    catalog: "anime",
    slug: top.slug,
    title: detail?.title ?? top.title,
    poster: detail?.poster ?? top.poster,
    score: detail?.score ?? top.score,
    tags: [detail?.type, detail?.status, ...(detail?.genres.slice(0, 3).map((g) => g.name) ?? [])].filter(
      (t): t is string => Boolean(t),
    ),
    synopsis: detail?.synopsis[0],
    latestEpisode: detail?.episodes[0],
    eyebrow: "No. 1 minggu ini · Anime",
  };
  return <Hero data={data} />;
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
