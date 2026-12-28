import { useHuntTarget, useSelectedTarget } from "@/features/monsters";
import { knownQuests } from "@/features/monsters/lib/quest-health";
import { useMemo } from "react";
import type { EfrTarget } from "./use-efr-result";

/** The remembered monster, shaped for the damage panel; `null` until one is chosen. */
export const useEfrTarget = (): EfrTarget | null => {
  const { monster, part } = useSelectedTarget();
  const { target } = useHuntTarget();
  const questId = target?.questId ?? null;

  return useMemo(
    () =>
      monster
        ? {
            monsterName: monster.name,
            parts: monster.parts,
            partId: part?.id ?? null,
            // Absent from an API that predates quest HP.
            quests: knownQuests(monster.questHealth?.quests ?? []),
            questId,
          }
        : null,
    [monster, part, questId],
  );
};
