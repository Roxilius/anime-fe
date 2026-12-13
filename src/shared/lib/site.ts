export const site = {
  name: "Roxilius·Anime",
  shortName: "Roxilius",
  description: "Nonton anime subtitle Indonesia: episode terbaru, jadwal rilis, genre, dan pencarian.",
  nav: [
    { href: "/", label: "Beranda" },
    { href: "/anime", label: "Anime" },
    { href: "/schedule", label: "Jadwal" },
    { href: "/genres", label: "Genre" },
    { href: "/history", label: "Riwayat" },
  ],
} as const;

export type NavHref = (typeof site.nav)[number]["href"];
