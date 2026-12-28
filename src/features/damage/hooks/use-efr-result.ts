import {
  adaptWeapon,
  type CatalogWeaponLike,
  type SharpnessColor,
} from "@/features/damage";
import { partLabels } from "@/features/monsters/lib/hitzone";
import { selectedQuest } from "@/features/monsters/lib/quest-health";
import type { MonsterPart, MonsterQuest } from "@/features/monsters/types";
import { useMemo } from "react";
import { skillsByName } from "../lib/efr-view";
import { rankParts } from "../lib/rank-parts";
import type { HunterStatusSkill } from "@/features/builds/lib/status/hunter-status";

/** Conditional skills start at an even split until the hunter says otherwise. */
export const DEFAULT_UPTIME = 0.5;

export type EfrTarget = {
  monsterName: string;
  parts: MonsterPart[];
  /** The part the hunter pinned; `null` means the best part for this build. */
  partId: string | null;
  /** Solo HP by quest; empty when the API has none. */
  quests: MonsterQuest[];
  /** The quest the hunter picked, if any. */
  questId: string | null;
};

type UseEfrResultInput = {
  weapon: CatalogWeaponLike | null;
  skills: HunterStatusSkill[];
  target: EfrTarget | null;
  uptimes: Record<string, number>;
  sharpness: SharpnessColor | null;
};

/**
 * The weapon adapted for the damage model, its EFR against every part of the
 * target, and the part the headline is about: the pinned one, or else the best.
 */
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

  const ranking = useMemo(() => {
    if (!adapted?.ok || !target) return null;
    return rankParts(
      {
        weapon: adapted.weapon,
        skills: skillsByName(skills),
        uptimes,
        defaultUptime: DEFAULT_UPTIME,
      },
      target.parts,
    );
  }, [adapted, target, skills, uptimes]);

  const labels = useMemo(() => partLabels(target?.parts ?? []), [target]);

  const pinned =
    ranking?.rows.find((row) => row.part.id === target?.partId) ?? null;
  const shown = pinned ?? ranking?.best ?? null;

  return {
    adapted,
    ranking,
    labels,
    isPinned: pinned !== null,
    partId: shown?.part.id ?? null,
    partLabel: shown ? (labels.get(shown.part.id) ?? null) : null,
    result: shown?.result ?? null,
    quest: target ? selectedQuest(target.quests, target.questId) : null,
  };
};
