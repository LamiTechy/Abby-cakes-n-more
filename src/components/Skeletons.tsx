import { cn } from "@/lib/utils";

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("w-full", className)}>
      <div className="skeleton aspect-[4/5] rounded-[22px]" />
      <div className="skeleton mt-3 h-4 w-3/4 rounded-full" />
      <div className="skeleton mt-2 h-3 w-1/2 rounded-full" />
    </div>
  );
}

export function RowSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="hide-scrollbar flex gap-4 overflow-hidden px-5 sm:px-8">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="w-[68vw] shrink-0 sm:w-[268px]">
          <CardSkeleton />
        </div>
      ))}
    </div>
  );
}

export function GridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 px-5 sm:grid-cols-3 lg:grid-cols-4 sm:px-8">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
