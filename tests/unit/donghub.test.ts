import { describe, expect, it } from "vitest";

import {
  card,
  normalizeDetail,
  normalizeEpisode,
  normalizeHome,
  normalizeList,
  normalizeSchedule,
  normalizeSeriesList,
} from "@/shared/sources/donghub/normalize";
import { fixture } from "./fixtures";

describe("donghub card", () => {
  it("slug episode menjadi EpisodeCard dengan judul bersih", () => {
    const c = card({
      title: "Soul Land 2: The Unrivaled Tang Sect\t\t\t\tSoul Land 2 Episode 183 Subtitle Indonesia",
      slug: "soul-land-2-episode-183-subtitle-indonesia",
      poster: "https://donghive.vip/x.jpg",
      episode: "183",
    });
    expect(c).toMatchObject({ kind: "episode", title: "Soul Land 2: The Unrivaled Tang Sect", episode: "183" });
  });

  it("slug judul menjadi SeriesCard, status Unknown dibuang", () => {
    const c = card({ title: "Throne of Seal", slug: "throne-of-seal", episode: "Ongoing", status: "Unknown", type: "ONA" });
    expect(c).toMatchObject({ kind: "series", slug: "throne-of-seal", status: "Ongoing", type: "ONA" });
  });

  it("slug berbahaya ditolak", () => {
    expect(card({ title: "x", slug: "../admin" })).toBeNull();
  });
});

describe("donghub home", () => {
  const home = normalizeHome(fixture("donghub-home").data);

  it("spotlight dari slider dengan sinopsis tanpa label bahasa", () => {
    expect(home.spotlight.length).toBeGreaterThan(0);
    expect(home.spotlight[0]).toMatchObject({ slug: "battle-through-the-heavens-season-5", kind: "series" });
    expect(home.spotlight[0].synopsis).not.toMatch(/^English/);
  });

  it("episode terbaru", () => {
    expect(home.latest.length).toBeGreaterThan(10);
    expect(home.latest[0]).toMatchObject({ episodeSlug: "beyond-times-gaze-episode-52-subtitle-indonesia", title: "Beyond Time’s Gaze", episode: "52" });
  });
});

describe("donghub list", () => {
  it("pagination snake_case", () => {
    const f = fixture("donghub-list-completed");
    const list = normalizeList(f.data, f.meta, 1);
    expect(list.items).toHaveLength(20);
    expect(list.pagination).toEqual({ page: 1, hasNext: true });
    expect(list.items[0]).toMatchObject({ kind: "series", title: "100.000 Years of Refining Qi : Yang Ascendant", status: "Completed" });
  });

  it("pencarian hanya judul", () => {
    const f = fixture("donghub-search");
    const list = normalizeSeriesList(f.data, f.meta, 1);
    expect(list.items).toHaveLength(3);
    expect(list.pagination.hasNext).toBe(false);
  });
});

describe("donghub detail", () => {
  const d = normalizeDetail(fixture("donghub-detail").data, "battle-through-the-heavens-season-5")!;

  it("info dan genre", () => {
    expect(d.title).toBe("Battle Through The Heavens Season 5");
    expect(d.info).toContainEqual({ label: "Studio", value: "Shanghai Motion Magic" });
    expect(d.info.find((i) => i.label === "Diperbarui")).toBeDefined();
    expect(d.genres.map((g) => g.id)).toContain("action");
    expect(d.synopsis[0]).not.toBe("English");
  });

  it("episode dibalik menjadi terbaru dulu", () => {
    expect(d.episodes[0].number).toBe("219");
    expect(Number(d.episodes[0].number)).toBeGreaterThan(Number(d.episodes.at(-1)!.number));
  });

  it("rekomendasi", () => {
    expect(d.recommendations[0]).toMatchObject({ kind: "series", title: "Oriental Martial Academy" });
  });
});

describe("donghub episode", () => {
  const e = normalizeEpisode(fixture("donghub-episode").data, "beyond-times-gaze-episode-52-subtitle-indonesia")!;

  it("stream langsung dengan &amp; di-decode", () => {
    expect(e.servers.length).toBe(4);
    expect(e.servers.every((s) => s.url?.startsWith("https://"))).toBe(true);
    expect(e.servers.some((s) => s.url?.includes("&amp;"))).toBe(false);
    expect(e.defaultUrl).toBe(e.servers[0].url);
  });

  it("navigasi dan info judul", () => {
    expect(e.seriesSlug).toBe("beyond-times-gaze");
    expect(e.seriesTitle).toBe("Beyond Time’s Gaze");
    expect(e.prevSlug).toBe("beyond-times-gaze-episode-51-subtitle-indonesia");
    expect(e.nextSlug).toBeUndefined();
    expect(e.episode).toBe("52");
    expect(e.genres.map((g) => g.id)).toEqual(["action", "adventure", "fantasy"]);
  });
});

describe("donghub jadwal", () => {
  it("hari diterjemahkan dan jam dibersihkan", () => {
    const days = normalizeSchedule(fixture("donghub-schedule").data);
    expect(days.map((d) => d.day)).toEqual(["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]);
    expect(days[0].items[0]).toMatchObject({ slug: "worlds-best-martial-artist", time: "02:51" });
  });
});
