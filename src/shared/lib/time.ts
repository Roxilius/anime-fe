// Utilitas waktu untuk jadwal. Semua jadwal sumber memakai WIB (UTC+7, tanpa DST),
// jadi perhitungan "hari ini" dan hitung mundur juga memakai WIB.

export const TIME_ZONE = "Asia/Jakarta";
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Indeks getDay(): 0 = Minggu. */
export const WEEK_KEYS = ["min", "sen", "sel", "rab", "kam", "jum", "sab"] as const;
/** Urutan tampilan Senin–Minggu. */
export const DISPLAY_ORDER = ["sen", "sel", "rab", "kam", "jum", "sab", "min"] as const;
export const DAY_NAME: Record<string, string> = {
  sen: "Senin",
  sel: "Selasa",
  rab: "Rabu",
  kam: "Kamis",
  jum: "Jumat",
  sab: "Sabtu",
  min: "Minggu",
};

/** Kunci tiga huruf agar "Jumat"/"Jumaat" cocok ke hari yang sama. */
export const dayKey = (name: string) => name.trim().toLowerCase().slice(0, 3);

interface WibDate {
  year: number;
  month: number;
  day: number;
  weekday: number;
  minutes: number;
}

/** Tanggal dan jam kalender WIB dari epoch ms. */
export function wib(epochMs: number): WibDate {
  const d = new Date(epochMs + WIB_OFFSET_MS);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    weekday: d.getUTCDay(),
    minutes: d.getUTCHours() * 60 + d.getUTCMinutes(),
  };
}

/** Epoch ms untuk pukul 00:00 WIB pada hari `epochMs` ditambah `offsetDays`. */
function wibMidnight(epochMs: number, offsetDays = 0): number {
  const w = wib(epochMs);
  return Date.UTC(w.year, w.month - 1, w.day + offsetDays) - WIB_OFFSET_MS;
}

const SHORT_DATE = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: TIME_ZONE });
const LONG_DATE = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "short", timeZone: TIME_ZONE });
const CLOCK = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: TIME_ZONE });

/** "13 Des" */
export const shortDate = (epochMs: number) => SHORT_DATE.format(epochMs).replace(/\.$/, "");
/** "Minggu, 13 Des" */
export const longDate = (epochMs: number) => LONG_DATE.format(epochMs).replace(/\.$/, "");
/** "18:40" */
export const clock = (epochMs: number) => CLOCK.format(epochMs).replace(".", ":");

/** Tanggal ("13 Des") untuk tiap hari pada minggu Senin–Minggu yang memuat `now`. */
export function weekDates(now: number): Record<string, string> {
  const mondayOffset = (wib(now).weekday + 6) % 7;
  const out: Record<string, string> = {};
  DISPLAY_ORDER.forEach((key, i) => {
    out[key] = shortDate(wibMidnight(now, i - mondayOffset) + 12 * 60 * 60 * 1000);
  });
  return out;
}

export const todayKey = (now: number) => WEEK_KEYS[wib(now).weekday];

/** "23:05" menjadi 1385; null bila formatnya tidak dikenali. */
export function minutesOf(time: string | undefined): number | null {
  const m = time?.match(/^(\d{1,2})[:.](\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h < 24 && min < 60 ? h * 60 + min : null;
}

export type SlotState = "done" | "live" | "soon";

/** Rentang "baru tayang" sejak jam rilis. */
export const LIVE_WINDOW_MIN = 60;

export function slotState(slotMinutes: number, nowMinutes: number): SlotState {
  const diff = nowMinutes - slotMinutes;
  if (diff < 0) return "soon";
  return diff < LIVE_WINDOW_MIN ? "live" : "done";
}

/** "1j 20m" / "45m" */
export function formatWait(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  const h = Math.floor(m / 60);
  return h ? `${h}j ${m % 60}m` : `${m}m`;
}

/** Sisa waktu dalam bentuk jam, menit, detik dua digit. */
export function countdownParts(ms: number): { h: string; m: string; s: string } {
  const total = Math.max(0, Math.floor(ms / 1000));
  const pad = (n: number) => String(n).padStart(2, "0");
  return { h: pad(Math.floor(total / 3600)), m: pad(Math.floor((total % 3600) / 60)), s: pad(total % 60) };
}

export interface Timed {
  time?: string;
}

/**
 * Slot berikutnya yang belum tayang, dicari dari hari ini sampai seminggu ke depan.
 * `days` dikunci dengan dayKey; hasilnya membawa waktu tayang dalam epoch ms.
 */
export function nextSlot<T extends Timed>(days: Record<string, T[]>, now: number): { item: T; at: number } | null {
  const today = wib(now).weekday;
  for (let offset = 0; offset < 7; offset++) {
    const key = WEEK_KEYS[(today + offset) % 7];
    const midnight = wibMidnight(now, offset);
    const upcoming = (days[key] ?? [])
      .map((item) => ({ item, min: minutesOf(item.time) }))
      .filter((x): x is { item: T; min: number } => x.min !== null)
      .map((x) => ({ item: x.item, at: midnight + x.min * 60_000 }))
      .filter((x) => x.at > now)
      .sort((a, b) => a.at - b.at);
    if (upcoming.length) return upcoming[0];
  }
  return null;
}

/** "Hari ini", "Kemarin", atau tanggal lengkap untuk pengelompokan riwayat. */
export function dayLabel(epochMs: number, now: number): string {
  const diff = Math.round((wibMidnight(now) - wibMidnight(epochMs)) / DAY_MS);
  if (diff <= 0) return "Hari ini";
  if (diff === 1) return "Kemarin";
  return longDate(epochMs);
}
