/** The Build Editor's decisions about opening, and re-opening, a Saved Build. */

import type { SavedBuild } from "../../types";
import { openedRequirement } from "../weapon/weapon-requirement";
import { draftFromBuild } from "./draft";

/**
 * Everything the editor takes from one revision of a Saved Build. A save must
 * send this `revision`, not whatever the cache has moved on to since.
 */
export const openBuild = (
  build: SavedBuild,
  catalog?: Parameters<typeof draftFromBuild>[1],
) => {
  const draft = draftFromBuild(build, catalog);
  return {
    id: build.id,
    revision: build.revision,
    draft,
    requirement: openedRequirement(draft.composition.weapon),
  };
};

/** The refetched Build if it is a later revision than the one opened, not an older cached one. */
export const newerBuild = (
  fetched: SavedBuild | undefined,
  openedRevision: number,
): SavedBuild | null =>
  fetched && fetched.revision > openedRevision ? fetched : null;
