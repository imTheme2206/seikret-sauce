import {
  adaptWeapon,
  computeEfr,
  type CatalogWeaponLike,
  type SharpnessColor,
} from "@/features/damage";
import { useMemo } from "react";
import { skillsByName } from "../lib/efr-view";
import type { HunterStatusSkill } from "@/features/builds/lib/status/hunter-status";

/** Conditional skills start at an even split until the hunter says otherwise. */
export const DEFAULT_UPTIME = 0.5;

export type EfrTarget = {
  monsterName: string;
  partLabel: string;
  multipliers: Record<string, number>;
};

type UseEfrResultInput = {
  weapon: CatalogWeaponLike | null;
  skills: HunterStatusSkill[];
  target: EfrTarget | null;
  uptimes: Record<string, number>;
  sharpness: SharpnessColor | null;
};

/** The weapon adapted for the damage model, and its EFR against the target part. */
export const useEfrResult = ({
  weapon,
  skills,
  target,
  uptimes,
  sharpness,
}: UseEfrResultInput) => {
  const adapted = useMemo(
    () => (weapon ? adaptWeapon(weapon, sharpness) : null),
    [weapon, sharpness],
  );

  const result = useMemo(() => {
    if (!adapted?.ok || !target) return null;
    const m = target.multipliers;
    return computeEfr({
      weapon: adapted.weapon,
      multipliers: {
        slash: m.slash ?? 0,
        blunt: m.blunt ?? 0,
        pierce: m.pierce ?? 0,
        fire: m.fire ?? 0,
        water: m.water ?? 0,
        thunder: m.thunder ?? 0,
        ice: m.ice ?? 0,
        dragon: m.dragon ?? 0,
      },
      skills: skillsByName(skills),
      uptimes,
      defaultUptime: DEFAULT_UPTIME,
    });
  }, [adapted, target, skills, uptimes]);

  return { adapted, result };
};
