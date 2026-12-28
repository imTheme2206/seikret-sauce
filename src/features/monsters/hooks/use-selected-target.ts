import { BuildApiError } from "@/features/builds/lib/errors";
import { useHuntTarget } from "./use-hunt-target";
import { useMonster } from "./use-monsters";
import type { MonsterDetail, MonsterPart } from "../types";

export type SelectedTarget = {
  /** The chosen monster resolved against the current catalog; null when none is chosen or it is gone. */
  monster: MonsterDetail | null;
  /** The pinned part of that monster; null when none is pinned or the part is gone. */
  part: MonsterPart | null;
  isLoading: boolean;
  /** A monster is chosen and there is no data for it. */
  isError: boolean;
};

/**
 * The target for calculations (#07): the persisted selection resolved to live
 * catalog data. Stale ids degrade to "no target" rather than throwing.
 * Key derived values on `monster.dataVersion.hash`, which changes whenever a
 * patch changes the monster's numbers (backend ADR-0015).
 */
export const useSelectedTarget = (): SelectedTarget => {
  const { target } = useHuntTarget();
  const { monster, isLoading, error } = useMonster(target?.monsterId ?? null);

  // A failed refresh keeps the data already loaded.
  const resolved = monster ?? null;
  // A monster the server no longer has is "nothing chosen": not a failure, and
  // not loading while SWR retries.
  const isMissing = error instanceof BuildApiError && error.status === 404;
  const part =
    resolved?.parts.find((candidate) => candidate.id === target?.partId) ??
    null;

  return {
    monster: resolved,
    part,
    isLoading: isLoading && !isMissing,
    isError: Boolean(error) && !monster && !isMissing,
  };
};
