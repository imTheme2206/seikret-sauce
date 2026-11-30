import { useSelectedTarget } from "@/features/monsters";
import { partLabels } from "@/features/monsters/lib/hitzone";
import { useMemo } from "react";
import type { EfrTarget } from "./use-efr-result";

/** The remembered target part, shaped for the damage panel; `null` until one is chosen. */
export const useEfrTarget = (): EfrTarget | null => {
  const { monster, part } = useSelectedTarget();

  return useMemo(
    () =>
      monster && part
        ? {
            monsterName: monster.name,
            partLabel: partLabels(monster.parts).get(part.id) ?? part.name,
            multipliers: part.multipliers as Record<string, number>,
          }
        : null,
    [monster, part],
  );
};
