import { CalendarDays, History, House, LayoutGrid, Tv, type LucideIcon } from "lucide-react";

import { site, type NavHref } from "@/shared/lib/site";

export const NAV_ICON: Record<NavHref, LucideIcon> = {
  "/": House,
  "/anime": Tv,
  "/schedule": CalendarDays,
  "/genres": LayoutGrid,
  "/history": History,
};

const GENRE_PATH = /^\/anime\/genre\//;

/** Halaman genre (/anime/genre/x) masuk ke menu Genre, bukan Anime. */
export function isNavActive(pathname: string, href: NavHref): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/genres") return pathname === "/genres" || GENRE_PATH.test(pathname);
  if (GENRE_PATH.test(pathname)) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export const navItems = site.nav.map((item) => ({ ...item, icon: NAV_ICON[item.href] }));
