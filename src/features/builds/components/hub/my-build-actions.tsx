import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Share2, Trash2 } from "lucide-react";
import type { BuildSummary } from "../../types";
import { CopyBuildLinkButton } from "./copy-build-link-button";

type MyBuildActionsProps = {
  build: BuildSummary;
  onToggleShare: () => void;
  onDelete: () => void;
};

/** Copy link, share toggle and delete for one of the hunter's own builds. */
export const MyBuildActions = ({
  build,
  onToggleShare,
  onDelete,
}: MyBuildActionsProps) => (
  <div className="flex gap-1">
    <CopyBuildLinkButton buildId={build.id} buildName={build.name} iconOnly />
    <Button
      variant="ghost"
      size="icon"
      aria-label={
        build.isShared ? `Stop sharing ${build.name}` : `Share ${build.name}`
      }
      aria-pressed={build.isShared}
      title={build.isShared ? "Stop sharing" : "Share loadout"}
      onClick={(event) => {
        event.preventDefault();
        onToggleShare();
      }}
    >
      <Share2 className={cn("size-4", build.isShared && "text-primary")} />
    </Button>
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Delete ${build.name}`}
      title="Delete loadout"
      className="text-muted-foreground hover:text-destructive"
      onClick={(event) => {
        event.preventDefault();
        onDelete();
      }}
    >
      <Trash2 className="size-4" />
    </Button>
  </div>
);
