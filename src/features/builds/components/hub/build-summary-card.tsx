import { Typography } from "@/components/ui/typography";
import { Swords } from "lucide-react";
import type { BuildSummary } from "../../types";
import {
  BuildNameLink,
  BuildStatusTags,
  InspectLink,
  RevisedAt,
} from "./build-meta";
import { HunterPanel } from "@/components/layout/hunter-panel";

type BuildSummaryCardProps = {
  build: BuildSummary;
  actions?: React.ReactNode;
};

/** One build in a grid. `actions` replaces the default inspect link. */
export const BuildSummaryCard = ({ build, actions }: BuildSummaryCardProps) => (
  <HunterPanel className="group flex min-h-52 flex-col p-5 transition-colors hover:border-primary/45">
    <div className="mb-5 flex items-start justify-between gap-3">
      <div
        aria-hidden="true"
        className="grid size-11 place-items-center border border-primary/35 bg-primary/10 [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]"
      >
        <Swords className="size-5 text-primary" />
      </div>
      <BuildStatusTags isShared={build.isShared} isStale={build.isStale} />
    </div>

    <BuildNameLink buildId={build.id} buildName={build.name} />
    <Typography className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
      {build.description || "A hunter's equipment record."}
    </Typography>

    <div className="mt-auto flex items-end justify-between gap-3 pt-5">
      <RevisedAt updatedAt={build.updatedAt} />
      {actions ?? <InspectLink buildId={build.id} buildName={build.name} />}
    </div>
  </HunterPanel>
);
