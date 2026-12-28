import { EmptyState } from "@/components/feedback/empty-state";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Crosshair, TriangleAlert } from "lucide-react";
import type { MonsterBrowserState } from "../hooks/use-monster-browser";
import { HitzoneTable } from "./hitzone-table";
import { MonsterOverview } from "./monster-overview";
import { MonsterPicker } from "./monster-picker";

type MonsterBrowserProps = {
  state: MonsterBrowserState;
  onMonsterChange: (monsterId: string) => void;
};

/** Monster picker, then the chosen monster's overview and part hitzones. */
export const MonsterBrowser = ({
  state,
  onMonsterChange,
}: MonsterBrowserProps) => {
  const { list, monsterId, monster, isLoading, error } = state;

  return (
    <div className="flex flex-col gap-5">
      <MonsterPicker
        monsters={list.monsters}
        value={monsterId}
        isLoading={list.isLoading}
        onChange={onMonsterChange}
      />

      {(list.error || error) && (
        <EmptyState
          tone="error"
          icon={TriangleAlert}
          title="Could not load monster data"
          description="The Guild archive is unreachable. Try again in a moment."
          compact
        />
      )}

      {!list.error && !monsterId && !list.isLoading && (
        <EmptyState
          icon={Crosshair}
          title="No monster chosen"
          description="Pick a monster above to see its hitzones and weaknesses."
          compact
        />
      )}

      {monsterId && isLoading && (
        <Skeleton className="h-96 w-full rounded-sm" aria-busy="true" />
      )}

      {monster && (
        <>
          <MonsterOverview monster={monster} />
          <Card>
            <CardHeader className="px-3 sm:px-6">
              <CardTitle className="font-display tracking-wide">
                Hitzones
              </CardTitle>
              <CardDescription>
                How much damage each part takes, as a percentage. Press a column
                heading to sort.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-1 sm:px-6">
              {/* Keyed so a new monster starts from the default sort. */}
              <HitzoneTable key={monster.id} parts={monster.parts} />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};
