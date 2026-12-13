import { describe, expect, it } from "vitest";

import {
  cleanSynopsis,
  normalizeDetail,
  normalizeEpisode,
  normalizeGenres,
  normalizeHome,
  normalizeList,
  normalizeSchedule,
  normalizeServerUrl,
} from "@/shared/sources/samehadaku/normalize";
import { fixture } from "./fixtures";

describe("samehadaku home", () => {
  const home = normalizeHome(fixture("samehadaku-home").data);

  it("episode terbaru menjadi EpisodeCard landscape yang menunjuk ke episode", () => {
    expect(home.latest.length).toBeGreaterThan(5);
    const ep = home.latest.find((e) => e.episodeSlug === "magical%e2%98%85explorer-episode-12");
    expect(ep).toMatchObject({
      kind: "episode",
      catalog: "anime",
      seriesSlug: "magical%e2%98%85explorer",
      title: "Magical★Explorer",
      episode: "12",
      landscape: true,
    });
    expect(home.latest.every((e) => e.released && e.episodeSlug)).toBe(true);
  });

  it("top 10 berperingkat dengan skor bersih", () => {
    expect(home.ranking).toHaveLength(10);
    expect(home.ranking.map((r) => r.rank)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(home.ranking[0].score).toMatch(/^\d+\.\d{2}$/);
    expect(home.hotSlugs).toEqual(home.ranking.map((r) => r.slug));
  });

  it("poster thumbnail kecil diganti ke file asli", () => {
    const movie = home.sections[0].items[0];
    expect(movie.poster).toBe("https://v2.samehadaku.how/wp-content/uploads/2026/09/bx188035-wTA4Yse8APa1.png");
  });
});

describe("samehadaku list", () => {
  it("normalisasi item dan pagination", () => {
    const f = fixture("samehadaku-completed");
    const list = normalizeList(f.data, f.meta, 1);
    expect(list.items).toHaveLength(30);
    expect(list.items[0]).toMatchObject({ kind: "series", slug: "compass2-0-animation-project", status: "Completed", score: "6.01" });
    expect(list.pagination).toEqual({ page: 1, hasNext: true, totalPages: 25 });
  });

  it("hasil pencarian", () => {
    const f = fixture("samehadaku-search");
    const list = normalizeList(f.data, f.meta, 1);
    expect(list.items.length).toBeGreaterThan(0);
    expect(list.items.every((i) => i.title.length > 0)).toBe(true);
  });

  it("data rusak menghasilkan daftar kosong, bukan error", () => {
    expect(normalizeList(null, null, 3)).toEqual({ items: [], pagination: { page: 3, hasNext: false, totalPages: undefined } });
  });
});

describe("samehadaku detail", () => {
  const d = normalizeDetail(fixture("samehadaku-detail").data, "zombie-sagashitemasu")!;

  it("informasi utama", () => {
    expect(d.title).toBe("#Zombie Sagashitemasu");
    expect(d.score).toBe("7.23");
    expect(d.altTitles).toContain("#I'm Looking For a Zombie");
    expect(d.info).toContainEqual({ label: "Studio", value: "Studio Comet" });
    expect(d.info.find((i) => i.label === "Tayang")?.value).toBe("Oct 3, 2026 to ?");
    expect(d.synopsis.length).toBeGreaterThan(0);
  });

  it("episode diurutkan dari terbaru", () => {
    expect(d.episodes[0]).toMatchObject({ slug: "zombie-sagashitemasu-episode-10", number: "10", title: "Episode 10" });
    expect(d.episodes.at(-1)?.number).toBe("1");
  });

  it("judul kosong berarti tidak ada", () => {
    expect(normalizeDetail({}, "x")).toBeNull();
  });
});

describe("samehadaku episode", () => {
  const e = normalizeEpisode(fixture("samehadaku-episode").data, "zombie-sagashitemasu-episode-10")!;

  it("embed default dan server per kualitas", () => {
    expect(e.defaultUrl).toBe("https://sametv.online/embed/6738a1260bda1de869b1b0667f3fb659");
    expect(e.servers.length).toBeGreaterThan(3);
    expect(e.servers).toContainEqual({ id: "AAE8B-C-xhmyrq-597A6A58hf", label: "Mega 1080p", quality: "1080p" });
    expect(e.servers.find((s) => s.label === "VIP HD")?.quality).toBeUndefined();
    expect(e.servers.every((s) => s.url === undefined)).toBe(true);
  });

  it("navigasi, judul seri, dan episode terkait", () => {
    expect(e.seriesSlug).toBe("zombie-sagashitemasu");
    expect(e.seriesTitle).toBe("#Zombie Sagashitemasu");
    expect(e.episode).toBe("10");
    expect(e.prevSlug).toBe("zombie-sagashitemasu-episode-9");
    expect(e.nextSlug).toBeUndefined();
    expect(e.related[0].number).toBe("10");
  });

  it("link download hanya https, dikelompokkan per format", () => {
    expect(e.downloads.map((d) => d.format)).toContain("MKV");
    const links = e.downloads.flatMap((d) => d.qualities.flatMap((q) => q.links));
    expect(links.length).toBeGreaterThan(0);
    expect(links.every((l) => l.url.startsWith("https://"))).toBe(true);
  });

  it("sinopsis tanpa kalimat SEO", () => {
    expect(e.synopsis[0]).not.toMatch(/^Nonton Streaming/);
    expect(e.synopsis.join(" ")).toMatch(/zombie/i);
  });
});

describe("samehadaku lain-lain", () => {
  it("server URL hanya https", () => {
    expect(normalizeServerUrl(fixture("samehadaku-server").data)).toMatch(/^https:\/\//);
    expect(normalizeServerUrl({ url: "javascript:alert(1)" })).toBeUndefined();
  });

  it("jadwal 7 hari dengan jam", () => {
    const days = normalizeSchedule(fixture("samehadaku-schedule").data);
    expect(days).toHaveLength(7);
    expect(days[0].day).toBe("Senin");
    expect(days[0].items[0]).toMatchObject({ slug: "one-piece", time: "00:00" });
  });

  it("entri genre sampah dan duplikat disaring, genre 18+ tetap ada", () => {
    const genres = normalizeGenres((fixture("samehadaku-genres").data as { genreList: unknown }).genreList);
    const ids = genres.map((g) => g.id);
    expect(ids).toContain("action");
    expect(ids).toContain("erotica");
    expect(ids).not.toContain("vidiogame");
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("cleanSynopsis membuang paragraf judul dalam kurung", () => {
    expect(cleanSynopsis(["Nonton Streaming anime X Episode 1, download X di Samehadaku! Isi cerita.", "[X]"])).toEqual([
      "Isi cerita.",
    ]);
  });
});
