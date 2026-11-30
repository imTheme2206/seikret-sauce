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
  selectedPartId: string | null;
  onSelectPart: (partId: string | null) => void;
  /** Copy that differs between studying a monster and picking a target part. */
  copy: {
    emptyTitle: string;
    emptyDescription: string;
    hitzoneDescription: string;
  };
};

/** Monster picker, then the chosen monster's overview and part hitzones. */
export const MonsterBrowser = ({
  state,
  onMonsterChange,
  selectedPartId,
  onSelectPart,
  copy,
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
          title={copy.emptyTitle}
          description={copy.emptyDescription}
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
            <CardHeader className="px-4 sm:px-6">
              <CardTitle className="font-display tracking-wide">
                Hitzones
              </CardTitle>
              <CardDescription>{copy.hitzoneDescription}</CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6">
              <HitzoneTable
                parts={monster.parts}
                selectedPartId={selectedPartId}
                onSelectPart={onSelectPart}
              />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};
