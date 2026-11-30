import { Spinner } from "@/components/ui/spinner";
import { EmptyState } from "@/components/feedback/empty-state";
import { SectionHeader } from "@/components/layout/section-header";
import { Button } from "@/components/ui/button";
import { PackageOpen, RefreshCw, ShieldOff } from "lucide-react";
import type { BuildsHubController } from "../../hooks/use-builds-hub";
import { BuildCard } from "./build-card";
import { BuildSummaryCard } from "./build-summary-card";
import { BuildCardListSkeleton, BuildsGridSkeleton } from "./build-skeletons";

type SharedBuildsProps = {
  controller: BuildsHubController;
  /** Resolve and display each build's equipment and calculated skills. */
  showFullSets: boolean;
};

/** The community feed of shared builds, paged with "Load more". */
export const SharedBuilds = ({
  controller,
  showFullSets,
}: SharedBuildsProps) => {
  const { shared } = controller;

  if (shared.isLoadingFirstPage) {
    return showFullSets ? <BuildCardListSkeleton /> : <BuildsGridSkeleton />;
  }
  if (shared.error) {
    return (
      <EmptyState
        icon={ShieldOff}
        tone="error"
        title="The Gathering Hub is quiet"
        description="Shared loadouts could not be retrieved right now. Reload the page to try again."
      />
    );
  }
  if (!shared.builds.length) {
    return (
      <EmptyState
        icon={PackageOpen}
        title="No posted loadouts"
        description="No hunters have shared an equipment record yet."
      />
    );
  }

  const count = shared.builds.length;

  return (
    <>
      <SectionHeader
        title="Shared by hunters"
        description="Open a record to inspect it or duplicate it into your equipment box."
        meta={`${count} ${count === 1 ? "record" : "records"}${shared.hasMore ? " so far" : ""}`}
        className="mb-5"
      />
      {showFullSets ? (
        <div className="grid gap-5">
          {shared.builds.map((build) => (
            <BuildCard key={build.id} summary={build} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shared.builds.map((build) => (
            <BuildSummaryCard key={build.id} build={build} />
          ))}
        </div>
      )}
      {shared.hasMore && (
        <div className="mt-7 text-center">
          <Button
            variant="outline"
            disabled={shared.isLoadingMore}
            onClick={shared.loadMore}
          >
            {shared.isLoadingMore ? (
              <Spinner aria-hidden="true" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            {shared.isLoadingMore ? "Loading records…" : "Load more records"}
          </Button>
        </div>
      )}
    </>
  );
};
