/**
 * The bonus requirement of a bonus-only weapon: a Set and/or Group Bonus saved
 * with no weapon (an optimizer import, or an older Build). Only a Gogma Artian
 * can provide them, so the Build Editor remembers the pair it opened with while
 * the hunter tries weapons. It is editor state, never part of the draft.
 */

import type { CustomWeapon } from "@/features/custom-weapons/types";
import type { ArtianRules, EditorWeaponSelection, Weapon } from "../../types";
import { EMPTY_WEAPON_SELECTION, equipWeapon } from "./weapon-selection";

export type BonusKey = "setBonusId" | "groupBonusId";

/** At least one of the two is set. */
export type BonusRequirement = Pick<EditorWeaponSelection, BonusKey>;

export type RequirementState = {
  required: BonusRequirement | null;
  /** What "Remove requirement" dropped, kept so it can be undone. */
  removed: BonusRequirement | null;
  /** The last selection that provided `required` before another replaced it. */
  fitting: EditorWeaponSelection | null;
};

const BONUS_KEYS: BonusKey[] = ["setBonusId", "groupBonusId"];

const NO_BONUSES: BonusRequirement = { setBonusId: null, groupBonusId: null };

/** The requirement of a weapon selection as a Build was opened. */
export const openedRequirement = ({
  weaponId,
  setBonusId,
  groupBonusId,
}: EditorWeaponSelection): RequirementState => ({
  required:
    !weaponId && (setBonusId || groupBonusId)
      ? { setBonusId, groupBonusId }
      : null,
  removed: null,
  fitting: null,
});

/** The required bonuses this selection does not carry. */
export const missingBonuses = (
  required: BonusRequirement,
  selection: BonusRequirement,
): BonusKey[] =>
  BONUS_KEYS.filter(
    (key) => required[key] !== null && selection[key] !== required[key],
  );

/** Call before equipping something else, so that equip can be undone. */
export const rememberFitting = (
  state: RequirementState,
  current: EditorWeaponSelection,
): RequirementState =>
  state.required && missingBonuses(state.required, current).length === 0
    ? { ...state, fitting: current }
    : state;

/** What undoing an unsuitable weapon goes back to; the bare requirement at least. */
export const fittingSelection = ({
  required,
  fitting,
}: RequirementState): EditorWeaponSelection | null =>
  required ? (fitting ?? { ...EMPTY_WEAPON_SELECTION, ...required }) : null;

/** Saved rolls on a Gogma Artian base that carry every required bonus. */
export const savedWeaponsProviding = (
  required: BonusRequirement,
  savedWeapons: CustomWeapon[],
  weapons: Weapon[],
): { saved: CustomWeapon; base: Weapon }[] =>
  savedWeapons.flatMap((saved) => {
    const base = weapons.find((weapon) => weapon.id === saved.weaponId);
    return base?.artian?.family === "gogma" &&
      missingBonuses(required, saved).length === 0
      ? [{ saved, base }]
      : [];
  });

export type SavedMatchStatus =
  "matches" | "signed-out" | "loading" | "error" | "none";

/** "none" only when the hunter's saved weapons are actually known to hold no match. */
export const savedMatchStatus = ({
  matchCount,
  isAuthLoading,
  isSignedIn,
  isLoading,
  isValidating,
  hasError,
}: {
  matchCount: number;
  isAuthLoading: boolean;
  isSignedIn: boolean;
  isLoading: boolean;
  /** A refetch is under way, which may bring a match. */
  isValidating: boolean;
  hasError: boolean;
}): SavedMatchStatus => {
  if (matchCount > 0) return "matches";
  if (isAuthLoading) return "loading";
  if (!isSignedIn) return "signed-out";
  if (isLoading || isValidating) return "loading";
  return hasError ? "error" : "none";
};

/** Put the required bonuses (or none) on a selection with no weapon; a weapon keeps its own. */
export const withRequiredBonuses = (
  current: EditorWeaponSelection,
  required: BonusRequirement | null,
): EditorWeaponSelection =>
  current.weaponId ? current : { ...current, ...(required ?? NO_BONUSES) };

/**
 * `equipWeapon` for the Build Editor: unequipping gives the required bonuses
 * back, and unequipping when nothing is equipped changes nothing.
 */
export const equipInEditor = (
  current: EditorWeaponSelection,
  weaponId: string,
  required: BonusRequirement | null,
  weapons: Weapon[],
  rules: ArtianRules | undefined,
): EditorWeaponSelection => {
  if (!weaponId && !current.weaponId) return current;
  const next = equipWeapon(current, weaponId, weapons, rules);
  return required ? withRequiredBonuses(next, required) : next;
};
