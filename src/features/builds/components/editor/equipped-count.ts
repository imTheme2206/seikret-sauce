import type { EditorGearRow } from "../../types";

/** How many of the six gear positions hold a piece (the weapon is counted apart). */
export const equippedCount = (rows: EditorGearRow[]): number =>
  rows.filter((row) => row.name).length;
