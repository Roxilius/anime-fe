import { cn } from "@/shared/lib/utils";

/** Banner judul halaman: eyebrow merah, judul besar, dan kata raksasa samar di kanan. */
export function PageBanner({
  eyebrow,
  title,
  description,
  ghost,
  children,
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  ghost?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-[1.375rem] bg-linear-110 from-[hsl(350_45%_20%)] to-card to-60% px-5 py-6 sm:px-8 sm:py-7",
        className,
      )}
    >
      {ghost && (
        <p
          aria-hidden
          className="display pointer-events-none absolute -top-6 right-4 -z-10 line-clamp-1 max-w-[70%] text-[7rem] leading-none text-foreground/6 italic select-none sm:-top-8 sm:right-6 sm:text-[11rem]"
        >
          {ghost}
        </p>
      )}
      <p className="text-[0.7rem] font-extrabold tracking-[0.18em] text-primary uppercase">{eyebrow}</p>
      <h1 className="mt-2 text-[2rem] leading-none font-black tracking-[-0.02em] text-balance sm:text-[2.75rem]">{title}</h1>
      {description && <p className="mt-2.5 max-w-2xl text-sm text-[#a8a39a]">{description}</p>}
      {children}
    </div>
  );
}
