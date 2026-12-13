import type { ScheduleDay, ScheduleItem } from "@/shared/sources/types";
import { DAY_NAME, DISPLAY_ORDER, dayKey, minutesOf } from "./time";

export interface WeekDay {
  key: string;
  name: string;
  items: ScheduleItem[];
}

/**
 * Seragamkan jadwal dari sumber mana pun menjadi tujuh hari Senin–Minggu
 * (Samehadaku menulis "Jumaat"), dengan item tiap hari diurutkan menurut jam.
 */
export function toWeek(days: ScheduleDay[]): WeekDay[] {
  const byKey = new Map<string, ScheduleItem[]>();
  for (const d of days) {
    const key = dayKey(d.day);
    if (!DAY_NAME[key]) continue;
    byKey.set(key, [...(byKey.get(key) ?? []), ...d.items]);
  }
  const order = (i: ScheduleItem) => minutesOf(i.time) ?? 24 * 60;
  return DISPLAY_ORDER.map((key) => ({
    key,
    name: DAY_NAME[key],
    items: [...(byKey.get(key) ?? [])].sort((a, b) => order(a) - order(b)),
  }));
}

export function weekIndex(week: WeekDay[]): Record<string, ScheduleItem[]> {
  return Object.fromEntries(week.map((d) => [d.key, d.items]));
}
