import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { Search } from "lucide-react";
import { useId } from "react";
import type { LoadoutOptimizerController } from "../hooks/use-loadout-optimizer";

type FindLoadoutsButtonProps = {
  controller: LoadoutOptimizerController;
};

/** The optimizer's primary action, with the reason it's disabled spelled out underneath. */
export const FindLoadoutsButton = ({
  controller: c,
}: FindLoadoutsButtonProps) => {
  // Desktop and the mobile drawer can both mount one; keep the hint id unique.
  const hintId = useId();
  const needsSkill = c.selectedCount === 0;

  return (
    <div>
      <Button
        type="button"
        size="lg"
        className="h-11 w-full font-semibold"
        onClick={c.runSearch}
        disabled={!c.canSearch}
        aria-describedby={needsSkill ? hintId : undefined}
      >
        {c.isSearching ? (
          <Spinner aria-hidden="true" />
        ) : (
          <Search className="size-4" />
        )}
        {c.isSearching ? "Finding loadouts…" : "Find loadouts"}
        {!c.isSearching && c.selectedCount > 0 && (
          <span className="font-normal opacity-70">
            · {c.selectedCount} {c.selectedCount === 1 ? "skill" : "skills"}
          </span>
        )}
      </Button>
      {needsSkill && (
        <Typography
          id={hintId}
          className="mt-2 text-center text-xs text-muted-foreground"
        >
          Add at least one skill to search.
        </Typography>
      )}
    </div>
  );
};
