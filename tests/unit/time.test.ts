import { describe, expect, it } from "vitest";

import { toWeek, weekIndex } from "@/shared/lib/schedule";
import {
  clock,
  countdownParts,
  dayLabel,
  formatWait,
  longDate,
  minutesOf,
  nextSlot,
  shortDate,
  slotState,
  todayKey,
  weekDates,
  wib,
} from "@/shared/lib/time";
import type { ScheduleItem } from "@/shared/sources/types";

// Minggu, 13 Des 2026 pukul 18:40 WIB (11:40 UTC).
const NOW = Date.UTC(2026, 11, 13, 11, 40);

const item = (slug: string, time?: string): ScheduleItem => ({ kind: "series", catalog: "anime", slug, title: slug, time });

describe("waktu WIB", () => {
  it("membaca kalender dan jam WIB", () => {
    expect(wib(NOW)).toMatchObject({ year: 2026, month: 12, day: 13, weekday: 0, minutes: 18 * 60 + 40 });
    expect(todayKey(NOW)).toBe("min");
  });

  it("berganti hari tepat tengah malam WIB, bukan UTC", () => {
    const justAfterMidnight = Date.UTC(2026, 11, 13, 17, 5); // Senin 00:05 WIB
    expect(todayKey(justAfterMidnight)).toBe("sen");
    expect(wib(justAfterMidnight).day).toBe(14);
  });

  it("memformat tanggal dan jam", () => {
    expect(shortDate(NOW)).toBe("13 Des");
    expect(longDate(NOW)).toBe("Minggu, 13 Des");
    expect(clock(NOW)).toBe("18:40");
  });

  it("memberi tanggal untuk tiap hari pada minggu Senin–Minggu", () => {
    expect(weekDates(NOW)).toEqual({
      sen: "7 Des",
      sel: "8 Des",
      rab: "9 Des",
      kam: "10 Des",
      jum: "11 Des",
      sab: "12 Des",
      min: "13 Des",
    });
    // Senin berikutnya memulai minggu baru.
    expect(weekDates(Date.UTC(2026, 11, 14, 3, 0)).sen).toBe("14 Des");
  });
});

describe("slot jadwal", () => {
  it("mengurai jam", () => {
    expect(minutesOf("23:05")).toBe(1385);
    expect(minutesOf("9.30")).toBe(570);
    expect(minutesOf("24:00")).toBeNull();
    expect(minutesOf("besok")).toBeNull();
    expect(minutesOf(undefined)).toBeNull();
  });

  it("menentukan status slot dari jam sekarang", () => {
    const now = 18 * 60 + 40;
    expect(slotState(20 * 60, now)).toBe("soon");
    expect(slotState(18 * 60 + 30, now)).toBe("live");
    expect(slotState(15 * 60, now)).toBe("done");
  });

  it("memformat sisa waktu", () => {
    expect(formatWait(80)).toBe("1j 20m");
    expect(formatWait(45)).toBe("45m");
    expect(formatWait(-5)).toBe("0m");
    expect(countdownParts(3_723_000)).toEqual({ h: "01", m: "02", s: "03" });
    expect(countdownParts(-1)).toEqual({ h: "00", m: "00", s: "00" });
  });

  it("mencari slot berikutnya hari ini lebih dulu", () => {
    const days = { min: [item("lewat", "15:00"), item("nanti", "20:00")], sen: [item("besok", "09:00")] };
    const next = nextSlot(days, NOW);
    expect(next?.item.slug).toBe("nanti");
    expect(next?.at).toBe(Date.UTC(2026, 11, 13, 13, 0));
  });

  it("melompat ke hari berikutnya bila hari ini sudah habis", () => {
    const days = { min: [item("lewat", "15:00")], sen: [item("tanpa-jam"), item("besok", "09:00")] };
    const next = nextSlot(days, NOW);
    expect(next?.item.slug).toBe("besok");
    expect(next?.at).toBe(Date.UTC(2026, 11, 14, 2, 0));
    expect(nextSlot({}, NOW)).toBeNull();
  });
});

describe("pengelompokan hari", () => {
  it("memberi label Hari ini, Kemarin, atau tanggal", () => {
    expect(dayLabel(NOW - 60_000, NOW)).toBe("Hari ini");
    expect(dayLabel(Date.UTC(2026, 11, 12, 10, 0), NOW)).toBe("Kemarin");
    expect(dayLabel(Date.UTC(2026, 11, 10, 10, 0), NOW)).toBe("Kamis, 10 Des");
  });

  it("memakai batas hari WIB", () => {
    const now = Date.UTC(2026, 11, 13, 17, 30); // Senin 00:30 WIB
    const lateSunday = Date.UTC(2026, 11, 13, 16, 50); // Minggu 23:50 WIB
    expect(dayLabel(lateSunday, now)).toBe("Kemarin");
  });
});

describe("toWeek", () => {
  it("menyeragamkan nama hari, mengisi tujuh hari, dan mengurutkan jam", () => {
    const week = toWeek([
      { day: "Jumaat", items: [item("b", "21:00"), item("c"), item("a", "08:00")] },
      { day: "Senin", items: [item("s", "10:00")] },
      { day: "Hari libur", items: [item("x", "01:00")] },
    ]);
    expect(week.map((d) => d.key)).toEqual(["sen", "sel", "rab", "kam", "jum", "sab", "min"]);
    expect(week[4].name).toBe("Jumat");
    expect(week[4].items.map((i) => i.slug)).toEqual(["a", "b", "c"]);
    expect(week[1].items).toEqual([]);
    expect(weekIndex(week).sen.map((i) => i.slug)).toEqual(["s"]);
  });
});
