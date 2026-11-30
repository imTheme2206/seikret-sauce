import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Typography } from "@/components/ui/typography";
import { ChevronDown, Sparkles } from "lucide-react";
import type { BuildEditorController } from "../../hooks/editor/use-build-editor";
import { HunterStatusPanel } from "../status/hunter-status-panel";
import { IconTile } from "@/components/gear/icon-tile";

type MobileBuildSummaryProps = {
  controller: BuildEditorController;
  /** Row under the Hunter Status header, e.g. the live EFR line. */
  highlight?: React.ReactNode;
};

/** Below `lg`, the live Hunter Status folds into a disclosure above the equipment. */
export const MobileBuildSummary = ({
  controller,
  highlight,
}: MobileBuildSummaryProps) => (
  <Collapsible className="overflow-hidden rounded-sm border border-border lg:hidden">
    <CollapsibleTrigger asChild>
      <Button
        type="button"
        variant="ghost"
        className="group h-auto w-full justify-start gap-3 rounded-none bg-card px-4 py-3 text-left font-normal"
      >
        <IconTile size="sm">
          <Sparkles className="size-3.5 text-primary" />
        </IconTile>
        <span className="min-w-0 flex-1">
          <Typography
            as="span"
            className="block text-[11px] font-semibold uppercase tracking-[.16em] text-primary"
          >
            Live summary
          </Typography>
          <Typography as="span" className="block text-sm font-semibold">
            Review hunter status
          </Typography>
        </span>
        <ChevronDown
          className="size-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180"
          aria-hidden="true"
        />
      </Button>
    </CollapsibleTrigger>
    <CollapsibleContent className="border-t border-border">
      <HunterStatusPanel
        status={controller.hunterStatus}
        subtitle="Live equipment totals"
        weapon={controller.weaponRow.weapon}
        highlight={highlight}
        className="rounded-none border-0"
      />
    </CollapsibleContent>
  </Collapsible>
);
