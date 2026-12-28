/** Pure parts of saving an optimizer result: the request body and what the reply means. */

import { BuildApiError } from "@/features/builds/lib/errors";
import type { ImportBuildBody } from "@/features/builds/types";
import type { LoadoutResult, WeaponSkills } from "../types";

/**
 * `saved` is a Build nobody has touched since it was created; `already` is one
 * that existed before this click.
 */
export type SavedRecord = {
  buildId: string;
  outcome: "saved" | "already";
};

/** `weapon` must be the one the search used, not the current selects. */
export const toImportBody = (
  result: LoadoutResult,
  weapon: WeaponSkills,
  name: string,
): ImportBuildBody => ({
  result,
  weapon: { setBonus: weapon.set, groupBonus: weapon.group },
  name,
  description: "Saved from a Seikret Sauce optimizer result.",
  isShared: false,
});

/** A replayed key returns the existing Build; a revision past 1 gives that away. */
export const recordFromBuild = (build: {
  id: string;
  revision: number;
}): SavedRecord => ({
  buildId: build.id,
  outcome: build.revision > 1 ? "already" : "saved",
});

/**
 * The key was already used with a different payload (e.g. another name), and the
 * error names that Build. Returns null for every real failure.
 */
export const recordFromError = (error: unknown): SavedRecord | null => {
  if (
    !(error instanceof BuildApiError) ||
    error.status !== 409 ||
    error.code !== "IDEMPOTENCY_KEY_REUSED"
  )
    return null;
  const id = (error.details as { id?: unknown } | null | undefined)?.id;
  return typeof id === "string" && id
    ? { buildId: id, outcome: "already" }
    : null;
};
