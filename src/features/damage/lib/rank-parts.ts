/** Every part of a monster run through the damage model, and the one to aim for. */

import {
  computeEfr,
  type EfrInput,
  type EfrResult,
} from "@/features/damage/engine/efr";
import { isSituational } from "@/features/monsters/lib/hitzone";
import type { MonsterPart } from "@/features/monsters/types";

export type RankedPart = {
  part: MonsterPart;
  result: EfrResult;
  /** Only hittable in some state; never the best part unless all are. */
  situational: boolean;
};

export type PartRanking = {
  /** Ordinary parts, then situational ones; highest total first in each. */
  rows: RankedPart[];
  /** The hardest-hit part the hunter can always aim for; `null` without parts. */
  best: RankedPart | null;
};

export const rankParts = (
  input: Omit<EfrInput, "multipliers">,
  parts: MonsterPart[],
): PartRanking => {
  const rows = parts
    .map((part) => ({
      part,
      result: computeEfr({ ...input, multipliers: part.multipliers }),
      situational: isSituational(part),
    }))
    // Stable, so ties keep upstream order.
    .sort(
      (a, b) =>
        Number(a.situational) - Number(b.situational) ||
        b.result.total - a.result.total,
    );

  return { rows, best: rows[0] ?? null };
};
