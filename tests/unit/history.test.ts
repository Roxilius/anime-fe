import { describe, expect, it } from "vitest";

import {
  HISTORY_LIMIT,
  SEARCH_LIMIT,
  addEntry,
  addSearch,
  groupByDay,
  latestPerSeries,
  parseHistory,
  parseSearches,
  removeEntry,
  type HistoryEntry,
} from "@/shared/history/model";
import { pageList } from "@/shared/lib/pages";

const NOW = Date.UTC(2026, 11, 13, 11, 40);

const entry = (episodeSlug: string, over: Partial<HistoryEntry> = {}): HistoryEntry => ({
  catalog: "anime",
  episodeSlug,
  seriesSlug: "seri-a",
  seriesTitle: "Seri A",
  at: NOW,
  ...over,
});

describe("parseHistory", () => {
  it("menolak isi localStorage yang bukan daftar", () => {
    expect(parseHistory(null)).toEqual([]);
    expect(parseHistory({ a: 1 })).toEqual([]);
    expect(parseHistory("x")).toEqual([]);
  });

  it("membuang entri tidak valid dan membersihkan field opsional", () => {
    const list = parseHistory([
      entry("ep-1", { poster: "https://img.example/a.jpg" }),
      entry("ep-2", { poster: "javascript:alert(1)" }),
      { ...entry("ep-3"), catalog: "manga" },
      entry("../etc/passwd"),
      { ...entry("ep-4"), at: "kemarin" },
      { ...entry("ep-5"), seriesSlug: "a/b" },
      42,
    ]);
    expect(list.map((e) => e.episodeSlug)).toEqual(["ep-1", "ep-2", "ep-5"]);
    expect(list[0].poster).toBe("https://img.example/a.jpg");
    expect(list[1].poster).toBeUndefined();
    expect(list[2].seriesSlug).toBeUndefined();
  });

  it("membatasi jumlah entri", () => {
    const many = Array.from({ length: HISTORY_LIMIT + 20 }, (_, i) => entry(`ep-${i}`));
    expect(parseHistory(many)).toHaveLength(HISTORY_LIMIT);
  });
});

describe("addEntry dan removeEntry", () => {
  it("menaruh entri baru di depan tanpa menggandakan episode yang sama", () => {
    let list = addEntry([], entry("ep-1", { at: 1 }));
    list = addEntry(list, entry("ep-2", { at: 2 }));
    list = addEntry(list, entry("ep-1", { at: 3 }));
    expect(list.map((e) => [e.episodeSlug, e.at])).toEqual([
      ["ep-1", 3],
      ["ep-2", 2],
    ]);
  });

  it("menghapus episode yang dipilih saja", () => {
    const list = [entry("ep-2"), entry("ep-1")];
    expect(removeEntry(list, { catalog: "anime", episodeSlug: "ep-1" }).map((e) => e.episodeSlug)).toEqual(["ep-2"]);
  });

  it("membuang riwayat lama dari katalog donghua yang sudah dihapus", () => {
    expect(parseHistory([{ ...entry("ep-1"), catalog: "donghua" }, entry("ep-2")]).map((e) => e.episodeSlug)).toEqual(["ep-2"]);
  });
});

describe("latestPerSeries dan groupByDay", () => {
  it("mengambil episode terakhir tiap seri", () => {
    const list = [entry("a-3"), entry("b-1", { seriesSlug: "seri-b", seriesTitle: "Seri B" }), entry("a-2")];
    expect(latestPerSeries(list).map((e) => e.episodeSlug)).toEqual(["a-3", "b-1"]);
  });

  it("memakai judul bila slug seri tidak ada", () => {
    const list = [entry("x-2", { seriesSlug: undefined }), entry("x-1", { seriesSlug: undefined })];
    expect(latestPerSeries(list)).toHaveLength(1);
  });

  it("mengelompokkan per hari WIB", () => {
    const list = [
      entry("e1", { at: NOW - 60_000 }),
      entry("e2", { at: NOW - 2 * 3_600_000 }),
      entry("e3", { at: Date.UTC(2026, 11, 12, 10, 0) }),
      entry("e4", { at: Date.UTC(2026, 11, 10, 10, 0) }),
    ];
    expect(groupByDay(list, NOW).map((g) => [g.label, g.entries.length])).toEqual([
      ["Hari ini", 2],
      ["Kemarin", 1],
      ["Kamis, 10 Des", 1],
    ]);
  });
});

describe("pencarian terakhir", () => {
  it("menyimpan huruf kecil, tanpa duplikat, paling baru di depan", () => {
    let list = addSearch([], "Frieren");
    list = addSearch(list, "one piece");
    list = addSearch(list, "  FRIEREN ");
    list = addSearch(list, "a");
    expect(list).toEqual(["frieren", "one piece"]);
  });

  it("membatasi jumlah dan menyaring isi yang rusak", () => {
    const list = Array.from({ length: 10 }, (_, i) => `judul ${i}`).reduce(addSearch, [] as string[]);
    expect(list).toHaveLength(SEARCH_LIMIT);
    expect(list[0]).toBe("judul 9");
    expect(parseSearches(["ok", 5, "x", "a".repeat(101), "bagus"])).toEqual(["ok", "bagus"]);
    expect(parseSearches("rusak")).toEqual([]);
  });
});

describe("pageList", () => {
  it("menampilkan halaman pertama, terakhir, dan sekitar halaman aktif", () => {
    expect(pageList(1, 1)).toEqual([1]);
    expect(pageList(5, 42)).toEqual([1, "gap", 4, 5, 6, "gap", 42]);
    expect(pageList(1, 5)).toEqual([1, 2, "gap", 5]);
    expect(pageList(3, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("mengganti celah satu halaman dengan nomornya", () => {
    expect(pageList(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("mendukung radius 0 dan halaman di luar batas", () => {
    expect(pageList(5, 42, 0)).toEqual([1, "gap", 5, "gap", 42]);
    expect(pageList(99, 5)).toEqual([1, "gap", 4, 5]);
  });
});
