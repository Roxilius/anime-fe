"use client";

import Link from "next/link";
import { useState } from "react";
import { MonitorSmartphone, Play, Trash2, X } from "lucide-react";

import { useNow } from "@/shared/hooks/use-now";
import { groupByDay, latestPerSeries, type HistoryEntry } from "@/shared/history/model";
import { clearHistory, forgetWatch, useHistory } from "@/shared/history/store";
import { seriesHref, watchHref } from "@/shared/lib/routes";
import { clock } from "@/shared/lib/time";
import { Poster } from "@/shared/ui/poster";
import { Container } from "@/shared/ui/section";
import { Shimmer } from "@/shared/ui/skeletons";

const key = (e: HistoryEntry) => `${e.catalog}:${e.episodeSlug}`;
const epText = (e: HistoryEntry) => (e.episode ? `Episode ${e.episode}` : "Episode");

function ClearAll() {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="flex h-10.5 items-center gap-2 rounded-xl border border-input px-4 text-[0.8rem] font-bold text-[#a8a39a] transition-colors hover:border-foreground hover:text-foreground"
      >
        <Trash2 aria-hidden className="size-3.5" /> Hapus semua
      </button>
    );
  }
  return (
    <div role="group" aria-label="Konfirmasi hapus semua riwayat" className="flex items-center gap-2">
      <span className="text-[0.8rem] text-muted-foreground">Hapus semua riwayat?</span>
      <button
        type="button"
        onClick={() => {
          clearHistory();
          setConfirming(false);
        }}
        className="h-10 rounded-xl bg-primary px-4 text-[0.8rem] font-extrabold text-primary-foreground"
      >
        Hapus
      </button>
      <button type="button" onClick={() => setConfirming(false)} className="h-10 rounded-xl border border-input px-4 text-[0.8rem] font-bold">
        Batal
      </button>
    </div>
  );
}

function Resume({ items }: { items: HistoryEntry[] }) {
  return (
    <section aria-labelledby="lanjutkan">
      <h2 id="lanjutkan" className="mt-8 mb-3.5 text-lg font-black">
        Lanjutkan menonton
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {items.map((e) => (
          <li key={key(e)}>
            <Link href={watchHref(e.catalog, e.episodeSlug)} className="group block">
              <div className="relative overflow-hidden rounded-[0.875rem]">
                <Poster
                  src={e.poster}
                  title={e.seriesTitle}
                  sizes="(min-width: 1024px) 22vw, 45vw"
                  className="aspect-video"
                  imgClassName="object-[center_25%] transition duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 grid place-items-center">
                  <span className="grid size-11 place-items-center rounded-full bg-background/60 backdrop-blur transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Play aria-hidden className="ml-0.5 size-4 fill-current" />
                  </span>
                </span>
                {e.episode && (
                  <span className="absolute bottom-2.5 left-2.5 rounded-[0.45rem] bg-background/80 px-2 py-1 text-xs font-extrabold">Ep {e.episode}</span>
                )}
              </div>
              <p className="mt-2.5 line-clamp-1 text-sm font-bold transition-colors group-hover:text-primary">{e.seriesTitle}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Row({ entry }: { entry: HistoryEntry }) {
  const title = entry.seriesSlug ? (
    <Link href={seriesHref(entry.catalog, entry.seriesSlug)} className="line-clamp-1 text-sm font-extrabold hover:text-primary">
      {entry.seriesTitle}
    </Link>
  ) : (
    <span className="line-clamp-1 text-sm font-extrabold">{entry.seriesTitle}</span>
  );
  return (
    <li className="flex items-center gap-3 border-b border-[#1c1c20] px-3 py-2.5 last:border-0 sm:gap-4 sm:px-4">
      <Poster src={entry.poster} title={entry.seriesTitle} sizes="40px" className="aspect-40/56 w-10 shrink-0 rounded-lg" />
      <div className="min-w-0 flex-1">
        {title}
        <p className="mt-0.5 text-xs text-muted-foreground">
          {epText(entry)} · dibuka {clock(entry.at)}
        </p>
      </div>
      <Link
        href={watchHref(entry.catalog, entry.episodeSlug)}
        className="hidden h-8 items-center gap-1.5 rounded-[0.55rem] bg-secondary px-3 text-xs font-bold transition-colors hover:bg-primary hover:text-primary-foreground sm:flex"
      >
        <Play aria-hidden className="size-3 fill-current" /> Tonton lagi
      </Link>
      <button
        type="button"
        onClick={() => forgetWatch(entry)}
        aria-label={`Hapus ${entry.seriesTitle} ${epText(entry)} dari riwayat`}
        className="grid size-8 shrink-0 place-items-center rounded-[0.55rem] bg-[#1c1c20] text-muted-foreground transition-colors hover:text-foreground"
      >
        <X aria-hidden className="size-4" />
      </button>
    </li>
  );
}

export function HistoryPage() {
  const list = useHistory();
  const now = useNow();
  const loading = list === null || now === null;
  const resume = list ? latestPerSeries(list).slice(0, 4) : [];
  const groups = list && now !== null ? groupByDay(list, now) : [];

  return (
    <Container className="pt-5 sm:pt-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.7rem] font-extrabold tracking-[0.18em] text-primary uppercase">Riwayat</p>
          <h1 className="mt-2 text-[1.9rem] leading-none font-black tracking-[-0.02em] sm:text-[2.6rem]">Tontonanmu</h1>
          <p className="mt-2.5 flex items-center gap-1.5 text-[0.8rem] text-muted-foreground">
            <MonitorSmartphone aria-hidden className="size-3.5" /> Disimpan di perangkat ini saja, tanpa akun.
          </p>
        </div>
        {!loading && list.length > 0 && <ClearAll />}
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4" role="status" aria-label="Memuat">
          {Array.from({ length: 4 }, (_, i) => (
            <Shimmer key={i} className="aspect-video rounded-[0.875rem]" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-line px-6 py-14 text-center">
          <p className="text-xl font-black">Belum ada riwayat</p>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">Episode yang kamu buka akan muncul di sini, jadi gampang dilanjutkan nanti.</p>
          <Link href="/" className="mt-5 inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-extrabold text-primary-foreground">
            Cari tontonan
          </Link>
        </div>
      ) : (
        <>
          <Resume items={resume} />
          {groups.map((g) => (
            <section key={g.label} aria-label={g.label} className="mt-7">
              <h2 className="mb-2.5 text-[0.8rem] font-extrabold tracking-[0.14em] text-muted-foreground uppercase">{g.label}</h2>
              <ul className="overflow-hidden rounded-2xl bg-card">
                {g.entries.map((e) => (
                  <Row key={key(e)} entry={e} />
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </Container>
  );
}
