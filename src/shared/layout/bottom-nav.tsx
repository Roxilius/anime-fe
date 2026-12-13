"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Dialog } from "radix-ui";
import { Clapperboard, Flame, Menu, X } from "lucide-react";

import { ResumeList } from "@/shared/history/resume";
import { listHref } from "@/shared/lib/routes";
import { cn } from "@/shared/lib/utils";
import { NAV_ICON, isNavActive, navItems } from "./nav-items";

const PILL = navItems.filter((i) => ["/", "/anime", "/schedule", "/genres"].includes(i.href));
const MORE = navItems.filter((i) => i.href === "/history");

const itemClass = (active: boolean) =>
  cn(
    "flex h-13 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[0.65rem] font-bold transition-colors",
    active ? "bg-primary text-primary-foreground" : "text-[#a8a39a] active:bg-white/5",
  );

function Pill({ pathname, more }: { pathname: string | null; more: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const moreActive = pathname !== null && MORE.some((i) => isNavActive(pathname, i.href));

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-3.5 bottom-[calc(0.9rem+env(safe-area-inset-bottom))] z-40 flex gap-0.5 rounded-full border border-white/10 bg-[#18181c]/85 p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl lg:hidden"
    >
      {PILL.map(({ href, label, icon: Icon }) => {
        const active = pathname !== null && isNavActive(pathname, href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={itemClass(active)}>
            <Icon aria-hidden className="size-5" />
            {label}
          </Link>
        );
      })}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger className={itemClass(moreActive || open)}>
          <Menu aria-hidden className="size-5" />
          Lainnya
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/65 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 lg:hidden" />
          <Dialog.Content
            className="fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-card px-4 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-[0_-20px_50px_rgba(0,0,0,0.5)] data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom lg:hidden"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) setOpen(false);
            }}
          >
            <div aria-hidden className="mx-auto h-1 w-10 rounded-full bg-white/20" />
            <div className="mt-4 flex items-center justify-between">
              <Dialog.Title className="text-lg font-black">Lainnya</Dialog.Title>
              <Dialog.Close className="grid size-9 place-items-center rounded-xl bg-secondary" aria-label="Tutup">
                <X aria-hidden className="size-4" />
              </Dialog.Close>
            </div>
            <Dialog.Description className="sr-only">Menu tambahan, tontonan terakhir, dan genre populer.</Dialog.Description>
            <ul className="mt-4 grid grid-cols-2 gap-2.5">
              {MORE.map(({ href, label }) => {
                const Icon = NAV_ICON[href];
                return (
                  <li key={href}>
                    <Link href={href} className="flex h-14 items-center gap-2.5 rounded-2xl bg-secondary px-4 text-sm font-bold">
                      <Icon aria-hidden className="size-4.5 text-primary" /> {label}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link href={listHref("anime", "movie")} className="flex h-14 items-center gap-2.5 rounded-2xl bg-secondary px-4 text-sm font-bold">
                  <Clapperboard aria-hidden className="size-4.5 text-primary" /> Movie
                </Link>
              </li>
              <li>
                <Link href={listHref("anime", "popular")} className="flex h-14 items-center gap-2.5 rounded-2xl bg-secondary px-4 text-sm font-bold">
                  <Flame aria-hidden className="size-4.5 text-primary" /> Populer
                </Link>
              </li>
            </ul>
            <ResumeList limit={3} className="-mx-3 mt-6" />
            {more}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </nav>
  );
}

export function BottomNav({ more }: { more?: React.ReactNode }) {
  return <Pill pathname={usePathname()} more={more} />;
}

export function BottomNavFallback({ more }: { more?: React.ReactNode }) {
  return <Pill pathname={null} more={more} />;
}
