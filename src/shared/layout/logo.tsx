export function Logo({ className = "text-[1.6rem]" }: { className?: string }) {
  return (
    <span className={`display leading-none font-semibold whitespace-nowrap italic ${className}`}>
      Roxilius<span className="not-italic text-primary">·</span>Anime
    </span>
  );
}
