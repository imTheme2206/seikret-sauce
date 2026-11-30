import { Skeleton } from "@/components/ui/skeleton";
import { BuildCardSkeleton } from "./build-card";

/** Placeholder grid matching the summary-card layout while builds load. */
export const BuildsGridSkeleton = ({ count = 6 }: { count?: number }) => {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <Skeleton
          key={index}
          className="h-52 rounded-sm border border-border"
        />
      ))}
    </div>
  );
};

/** Placeholder stack matching full build cards while a feed of them loads. */
export const BuildCardListSkeleton = ({ count = 2 }: { count?: number }) => (
  <div className="grid gap-5">
    {Array.from({ length: count }, (_, index) => (
      <BuildCardSkeleton key={index} />
    ))}
  </div>
);
