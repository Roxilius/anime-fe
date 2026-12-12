import { cn } from "@/shared/lib/utils";

export function Shimmer({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse bg-card", className)} />;
}

export function GridSkeleton({ count = 12, landscape = false }: { count?: number; landscape?: boolean }) {
  return (
    <div
      role="status"
      aria-label="Memuat"
      className={cn(
        "grid gap-4",
        landscape ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6" : "grid-cols-2 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6",
      )}
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <Shimmer className={landscape ? "aspect-16/10" : "aspect-2/3"} />
          <Shimmer className="mt-3 h-3.5 w-4/5" />
          <Shimmer className="mt-2 h-3 w-2/5" />
        </div>
      ))}
    </div>
  );
}

export function HeaderSkeleton() {
  return (
    <div className="mb-6 border-b border-line pb-4">
      <Shimmer className="h-3 w-24" />
      <Shimmer className="mt-3 h-11 w-72 max-w-full" />
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div role="status" aria-label="Memuat" className="grid gap-10 md:grid-cols-[18rem_1fr]">
      <Shimmer className="aspect-2/3 w-56 md:w-full" />
      <div>
        <Shimmer className="h-4 w-32" />
        <Shimmer className="mt-4 h-16 w-4/5" />
        <Shimmer className="mt-6 h-4 w-full" />
        <Shimmer className="mt-2 h-4 w-11/12" />
        <Shimmer className="mt-2 h-4 w-3/4" />
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <Shimmer key={i} className="h-10" />
          ))}
        </div>
      </div>
    </div>
  );
}
