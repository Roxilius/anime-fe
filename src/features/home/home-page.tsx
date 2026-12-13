import Link from "next/link";
import { Suspense } from "react";
import { Crown } from "lucide-react";

import { ResumeRail } from "@/shared/history/resume";
import { listHref, seriesHref } from "@/shared/lib/routes";
import { toWeek } from "@/shared/lib/schedule";
import { site } from "@/shared/lib/site";
import { NextUp } from "@/shared/schedule/next-up";
import { getAdapter } from "@/shared/sources";
import type { CatalogId, EpisodeCard, HomeData, RankedCard, SeriesCard } from "@/shared/sources/types";
import { RankCardView } from "@/shared/ui/cards";
import { Poster } from "@/shared/ui/poster";
import { ScrollRail } from "@/shared/ui/scroll-rail";
import { CardGrid, Container, EmptyState, SectionHeader } from "@/shared/ui/section";
import { GridSkeleton, HeaderSkeleton } from "@/shared/ui/skeletons";
import { HeroSkeleton, HeroSlider, type HeroSlide } from "./components/hero";
import { TodaySchedule } from "./components/today-schedule";

/** Home tetap tampil walau sumber gagal: seksinya saja yang kosong. */
async function home(catalog: CatalogId): Promise<HomeData | null> {
  return getAdapter(catalog)
    .home()
    .catch(() => null);
}

// Beberapa sumber memberi thumbnail landscape; di beranda semua kartu dibuat tegak.
const portrait = (list: EpisodeCard[]) => list.map((c) => (c.landscape ? { ...c, landscape: false } : c));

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
  const cards: SeriesCard[] = anime?.spotlight.length ? anime.spotlight : (anime?.ranking.slice(0, 6) ?? []);
  if (!cards.length) return null;
  return <HeroSlider slides={cards.slice(0, 7).map(toSlide)} />;
}

function KingTile({ king }: { king: RankedCard }) {
  const meta = [king.type, king.status, king.score && `★ ${king.score}`].filter(Boolean).join(" · ");
  return (
    <Link
      href={seriesHref(king.catalog, king.slug)}
      className="group relative isolate flex flex-col overflow-hidden rounded-[1.375rem] lg:col-span-5 bg-linear-150 from-[hsl(210_45%_22%)] to-[hsl(250_35%_10%)] p-3.5 sm:flex-row sm:items-center sm:gap-4.5 sm:p-5"
    >
      <span className="flex items-center gap-1.5 text-[0.62rem] font-extrabold tracking-[0.14em] text-primary uppercase sm:hidden">
        <Crown aria-hidden className="size-3.5 fill-current" /> The King
      </span>
      <Poster
        src={king.poster}
        title={king.title}
        sizes="104px"
        className="mt-3 aspect-2/3 w-16 shrink-0 rounded-[0.55rem] shadow-xl sm:mt-0 sm:w-26 sm:rounded-xl"
        imgClassName="transition duration-500 group-hover:scale-105"
      />
      <span className="mt-2.5 min-w-0 sm:mt-0">
        <span className="hidden items-center gap-2 text-[0.68rem] font-extrabold tracking-[0.16em] text-primary uppercase sm:flex">
          <Crown aria-hidden className="size-4 fill-current" /> The King minggu ini
        </span>
        <span className="line-clamp-2 text-base leading-tight font-black transition-colors group-hover:text-primary sm:mt-2.5 sm:text-[1.6rem]">
          {king.title}
        </span>
        {meta && <span className="mt-1 block text-xs text-[#a8a39a] sm:mt-1.5 sm:text-[0.8rem]">{meta}</span>}
        <span className="mt-3 hidden text-xs text-muted-foreground sm:block">Peringkat pertama minggu ini</span>
      </span>
    </Link>
  );
}

async function Bento() {
  const [anime, week] = await Promise.all([
    home("anime"),
    getAdapter("anime")
      .schedule()
      .then(toWeek)
      .catch(() => null),
  ]);
  const king = anime?.ranking[0];
  const hasWeek = week?.some((d) => d.items.length);
  if (!hasWeek && !king) return null;

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-12 lg:grid-rows-[12.5rem_12.5rem]">
      {hasWeek && week && <TodaySchedule week={week} className="col-span-2 lg:col-span-7 lg:row-span-2" />}
      {king && <KingTile king={king} />}
      {hasWeek && week && <NextUp week={week} compact className="sm:hidden" />}
      {hasWeek && week && <NextUp week={week} className="hidden sm:flex lg:col-span-5" />}
    </div>
  );
}

async function TopTen() {
  const ranking = (await home("anime"))?.ranking ?? [];
  if (!ranking.length) return null;
  return (
    <ScrollRail label="Top 10 minggu ini" title={<h2 className="text-xl font-black tracking-tight sm:text-[1.4rem]">Top 10 minggu ini</h2>}>
      {ranking.slice(0, 10).map((r) => (
        <li key={r.slug} className="snap-start">
          <RankCardView card={r} />
        </li>
      ))}
    </ScrollRail>
  );
}

async function Latest() {
  const latest = portrait((await home("anime"))?.latest ?? []).slice(0, 12);
  return (
    <section>
      <SectionHeader title="Episode terbaru" href={listHref("anime", "latest")} />
      {latest.length ? (
        <CardGrid items={latest} variant="portrait" />
      ) : (
        <EmptyState title="Belum bisa dimuat">Daftar episode belum bisa dimuat. Coba muat ulang sebentar lagi.</EmptyState>
      )}
    </section>
  );
}

async function MoreSections() {
  const sections = (await home("anime"))?.sections ?? [];
  return (
    <>
      {sections.map((s) => (
        <section key={s.title}>
          <SectionHeader title={s.title} href={s.href} />
          <CardGrid items={s.items.slice(0, 12)} variant="portrait" />
        </section>
      ))}
    </>
  );
}

function SectionFallback() {
  return (
    <div>
      <HeaderSkeleton />
      <GridSkeleton count={6} />
    </div>
  );
}

export function HomePage() {
  return (
    <>
      <h1 className="sr-only">{site.name}: nonton anime subtitle Indonesia</h1>
      <div className="md:mx-auto md:max-w-350 md:px-6 md:pt-5 lg:px-8">
        <Suspense fallback={<HeroSkeleton />}>
          <HomeHero />
        </Suspense>
      </div>
      <Container className="space-y-10 pt-6 sm:space-y-12">
        <ResumeRail className="lg:hidden" />
        <Suspense fallback={<div className="h-104 animate-pulse rounded-[1.375rem] bg-card" />}>
          <Bento />
        </Suspense>
        <Suspense fallback={<div className="h-32 animate-pulse rounded-2xl bg-card" />}>
          <TopTen />
        </Suspense>
        <Suspense fallback={<SectionFallback />}>
          <Latest />
        </Suspense>
        <Suspense fallback={<SectionFallback />}>
          <MoreSections />
        </Suspense>
      </Container>
    </>
  );
}
