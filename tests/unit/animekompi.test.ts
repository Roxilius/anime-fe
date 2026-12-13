import { describe, expect, it } from "vitest";

import { animeSourceId } from "@/shared/sources/anime-source";
import {
  episodeCard,
  formatDate,
  formatTime,
  normalizeDetail,
  normalizeEpisode,
  normalizeEpisodeList,
  normalizeGenres,
  normalizeHome,
  normalizeList,
  normalizeSchedule,
  seriesCard,
} from "@/shared/sources/animekompi/normalize";
import { markHot, type Card } from "@/shared/sources/types";
import { fixture } from "./fixtures";

const EP11 = "kashita-maryoku-wa-revo-barai-de-kyousei-choushuu-episode-11-subtitle-indonesia";

describe("animekompi home", () => {
  const home = normalizeHome(fixture("animekompi-home").data);

  it("episode terbaru menjadi EpisodeCard portrait dengan judul seri", () => {
    expect(home.latest).toHaveLength(6);
    expect(home.latest[0]).toMatchObject({
      kind: "episode",
      catalog: "anime",
      episodeSlug: EP11,
      seriesSlug: "kashita-maryoku-wa-revo-barai-de-kyousei-choushuu",
      title: "Kashita Maryoku wa “Revo Barai” de Kyousei Choushuu",
      episode: "11",
      type: "TV",
    });
    expect(home.latest[0].landscape).toBeUndefined();
    expect(home.latest.every((e) => e.poster?.startsWith("https://"))).toBe(true);
  });

  it("populer mingguan menjadi top 10 berperingkat dan daftar hot", () => {
    expect(home.ranking.map((r) => r.rank)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(home.ranking[0]).toMatchObject({ slug: "op-indonesia", title: "One Piece", score: "8.48", status: "Hiatus", year: "1999" });
    expect(home.ranking.map((r) => r.slug)).toContain("kanojo-no-tomodachi");
    expect(home.hotSlugs).toEqual(home.ranking.map((r) => r.slug));
  });

  it("featured jadi spotlight (slug ter-encode persen dibiarkan) dan movie jadi seksi", () => {
    expect(home.spotlight[0]).toMatchObject({ slug: "magical%e2%98%85explorer", title: "Magical★Explorer" });
    expect(home.spotlight[0].synopsis).toBeTruthy();
    expect(home.sections).toEqual([expect.objectContaining({ title: "Movie terbaru", href: "/anime?tab=movie" })]);
    expect(home.sections[0].items).toHaveLength(4);
  });

  it("data rusak menghasilkan home kosong, bukan error", () => {
    expect(normalizeHome(null)).toEqual({ catalog: "anime", latest: [], spotlight: [], ranking: [], sections: [], hotSlugs: [] });
  });
});

describe("animekompi list", () => {
  it("episode terbaru dengan pagination", () => {
    const f = fixture("animekompi-terbaru");
    const list = normalizeEpisodeList(f.data, f.meta, 1);
    expect(list.items).toHaveLength(6);
    expect(list.pagination).toEqual({ page: 1, hasNext: true, totalPages: 24 });
  });

  it("daftar seri (ongoing) dengan status dan skor bersih", () => {
    const f = fixture("animekompi-ongoing");
    const list = normalizeList(f.data, f.meta, 2);
    expect(list.items).toHaveLength(6);
    expect(list.items.every((i) => i.kind === "series" && i.status === "Ongoing")).toBe(true);
    expect(list.pagination).toEqual({ page: 2, hasNext: true, totalPages: 5 });
  });

  it("hasil pencarian", () => {
    const f = fixture("animekompi-search");
    const list = normalizeList(f.data, f.meta, 1);
    expect(list.items[0]).toMatchObject({ slug: "one-piece-heroines", type: "TV", score: undefined });
    expect(list.pagination.totalPages).toBe(2);
  });

  it("data rusak menghasilkan daftar kosong", () => {
    expect(normalizeList(null, null, 3)).toEqual({ items: [], pagination: { page: 3, hasNext: false, totalPages: undefined } });
  });
});

describe("animekompi detail", () => {
  const d = normalizeDetail(fixture("animekompi-detail").data, "kashita-maryoku-wa-revo-barai-de-kyousei-choushuu")!;

  it("informasi utama dari metadata", () => {
    expect(d.title).toBe("Kashita Maryoku wa “Revo Barai” de Kyousei Choushuu");
    expect(d.score).toBe("6.09");
    expect(d.status).toBe("Ongoing");
    expect(d.altTitles[0]).toMatch(/^Magic Repo Man/);
    expect(d.info).toEqual(
      expect.arrayContaining([
        { label: "Tipe", value: "TV" },
        { label: "Musim", value: "Fall 2026" },
        { label: "Studio", value: "SynergySP" },
        { label: "Durasi", value: "24 mnt" },
        { label: "Episode", value: "11" },
      ]),
    );
    expect(d.info.find((i) => i.label === "Sutradara")).toBeUndefined();
    expect(d.genres.map((g) => g.id)).toEqual(["fantasy", "action"]);
  });

  it("episode diurutkan dari terbaru dengan tanggal WIB", () => {
    expect(d.episodes).toHaveLength(11);
    expect(d.episodes[0]).toMatchObject({ slug: EP11, number: "11", title: "Episode 11", date: "13 Des 2026" });
    expect(d.episodes.at(-1)?.number).toBe("1");
  });

  it("judul kosong berarti tidak ada", () => {
    expect(normalizeDetail({}, "x")).toBeNull();
  });
});

describe("animekompi episode", () => {
  const e = normalizeEpisode(fixture("animekompi-episode").data, EP11)!;

  it("server sudah berupa URL embed https (tanpa langkah resolve)", () => {
    expect(e.servers).toHaveLength(5);
    expect(e.servers[0]).toMatchObject({ id: "m0", label: "Server GDrive", quality: undefined });
    expect(e.servers.every((s) => s.url?.startsWith("https://"))).toBe(true);
    expect(e.defaultUrl).toBe(e.servers[0].url);
  });

  it("navigasi, judul seri, dan daftar episode", () => {
    expect(e.seriesSlug).toBe("kashita-maryoku-wa-revo-barai-de-kyousei-choushuu");
    expect(e.seriesTitle).toBe("Kashita Maryoku wa “Revo Barai” de Kyousei Choushuu");
    expect(e.episode).toBe("11");
    expect(e.prevSlug).toBe("kashita-maryoku-wa-revo-barai-de-kyousei-choushuu-episode-10-subtitle-indonesia");
    expect(e.nextSlug).toBeUndefined();
    expect(e.related).toHaveLength(11);
    expect(e.related[0]).toMatchObject({ slug: EP11, number: "11" });
  });

  it("download dikelompokkan per format lalu resolusi, hanya https", () => {
    expect(e.downloads.map((d) => d.format)).toEqual(["MP4"]);
    expect(e.downloads[0].qualities.map((q) => q.quality)).toEqual(["480p", "720p"]);
    const links = e.downloads.flatMap((d) => d.qualities.flatMap((q) => q.links));
    expect(links.length).toBeGreaterThan(0);
    expect(links.every((l) => l.url.startsWith("https://") && l.label)).toBe(true);
  });

  it("URL server non-https dibuang", () => {
    const page = normalizeEpisode(
      { title: "X Episode 1", mirrors: [{ name: "Jahat", url: "javascript:alert(1)" }, { name: "Baik", url: "https://ok.example/e/1" }] },
      "x-episode-1",
    )!;
    expect(page.servers.map((s) => s.label)).toEqual(["Baik"]);
    expect(page.defaultUrl).toBe("https://ok.example/e/1");
  });
});

describe("animekompi lain-lain", () => {
  it("jadwal 7 hari dengan jam WIB", () => {
    const days = normalizeSchedule(fixture("animekompi-schedule").data);
    expect(days).toHaveLength(7);
    expect(days[0].day).toBe("Senin");
    expect(days[0].items[0]).toMatchObject({ slug: "psyren", title: "Psyren", time: "23:05", label: undefined });
  });

  it("genre tanpa judul (count 0) disaring, genre 18+ tetap ada", () => {
    const genres = normalizeGenres(fixture("animekompi-genres").data);
    const ids = genres.map((g) => g.id);
    expect(ids).toContain("action");
    expect(ids).toContain("hentai");
    expect(ids).not.toContain("award-winning");
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("judul uncensored atau bergenre 18+ tidak dibuang", () => {
    expect(seriesCard({ slug: "x", title: "X", uncensored: true, genres: [{ slug: "hentai", name: "Hentai" }] })).not.toBeNull();
    expect(episodeCard({ slug: "x-episode-1", anime_title: "X", uncensored: true })).not.toBeNull();
  });

  it("markHot menandai seri dan episode dari seri populer", () => {
    const series = seriesCard({ slug: "op-indonesia", title: "One Piece" })!;
    const other = seriesCard({ slug: "lain", title: "Lain" })!;
    const ep = episodeCard({ slug: "op-episode-1", anime_title: "One Piece", anime_slug: "op-indonesia" })!;
    const marked = markHot<Card>([series, other, ep], new Set(["op-indonesia"]));
    expect(marked.map((c) => c.hot)).toEqual([true, undefined, true]);
    expect(markHot([series], new Set())).toEqual([series]);
  });

  it("format tanggal & jam: timestamp tanpa zona dianggap UTC, ditampilkan WIB", () => {
    expect(formatDate("2026-12-12 18:45:13.212397")).toBe("13 Des 2026");
    expect(formatDate("2026-10-08T12:32:17.000Z")).toBe("8 Okt 2026");
    expect(formatTime("2026-12-07T16:05:09.611Z")).toBe("23:05");
    expect(formatDate("bukan tanggal")).toBeUndefined();
    expect(formatDate(null)).toBeUndefined();
  });
});

describe("ANIME_SOURCE", () => {
  it("default animekompi, bisa diganti, salah ketik dilempar", () => {
    expect(animeSourceId({})).toBe("animekompi");
    expect(animeSourceId({ ANIME_SOURCE: "  " })).toBe("animekompi");
    expect(animeSourceId({ ANIME_SOURCE: "Samehadaku" })).toBe("samehadaku");
    expect(() => animeSourceId({ ANIME_SOURCE: "otakudesu" })).toThrow(/tidak dikenal/);
  });
});
