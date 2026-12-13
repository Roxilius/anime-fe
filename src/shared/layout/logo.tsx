import { cn } from "@/shared/lib/utils";

export function Logo({ className = "text-[1.6rem]" }: { className?: string }) {
  return (
    <span className={`display leading-none font-semibold whitespace-nowrap italic ${className}`}>
      Roxilius<span className="not-italic text-primary">·</span>Anime
    </span>
  );
}

/** Ikon R bermata; gambarnya sama dengan src/app/icon.svg. Sudut dipotong lewat CSS agar tidak perlu id clipPath. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={cn("shrink-0 overflow-hidden rounded-[22%]", className)}>
      <rect width="64" height="64" fill="#0a0a0b" />
      <rect x="12" y="10" width="8" height="44" rx="1.5" fill="#fff" />
      <path d="M16 14H33a10.5 10.5 0 0 1 0 21H16" fill="none" stroke="#fff" strokeWidth="7.5" />
      <circle cx="30" cy="24.5" r="6.2" fill="#ff2e4d" />
      <circle cx="30.5" cy="25.5" r="2.6" fill="#4a0712" />
      <circle cx="28" cy="22.5" r="1.9" fill="#fff" />
      <path d="M29 36L46 54" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
      <path d="M4 60Q32 36 61 6Q36 39 8 62Z" fill="#0a0a0b" stroke="#0a0a0b" strokeWidth="5" strokeLinejoin="round" />
      <path d="M4 60Q32 36 61 6Q36 39 8 62Z" fill="#ff2e4d" />
    </svg>
  );
}
