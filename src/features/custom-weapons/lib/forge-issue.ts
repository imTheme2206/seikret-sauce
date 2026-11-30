import type { EditorArtianPanel, Weapon } from "@/features/builds/types";
import {
  WEAPON_ERROR_ORDER,
  weaponSelectionSchema,
} from "@/features/builds/lib/weapon/weapon-schema";
import { collectErrors, firstError } from "@/lib/validation";
import { mixed, object, string } from "yup";

export const FORGE_NAME_LIMIT = 100;

export type ForgeState = {
  name: string;
  /** The equipped weapon with effective stats, if any. */
  weapon: Weapon | null;
  /** The weapon's Artian panel; `null` unless it is an Artian base. */
  panel: EditorArtianPanel | null;
  setBonusId: string | null;
  groupBonusId: string | null;
  isCatalogLoading: boolean;
  hasCatalogError: boolean;
  isAtLimit: boolean;
};

/** What a saved roll needs: a name, an Artian base, and a valid configuration. */
export const forgeSchema = object({
  name: string()
    .trim()
    .required("Enter a name to save this weapon.")
    .max(
      FORGE_NAME_LIMIT,
      `Keep the name under ${FORGE_NAME_LIMIT} characters.`,
    ),
  weapon: mixed<Weapon>()
    .nullable()
    .required("Choose an Artian or Gogma Artian weapon and configure its roll.")
    .test(
      "artian-base",
      "Choose an Artian or Gogma Artian base.",
      (weapon, ctx) =>
        !weapon || Boolean(weapon.artian && ctx.options.context?.panel),
    ),
  selection: weaponSelectionSchema,
});

const ORDER = ["name", "weapon", ...WEAPON_ERROR_ORDER] as const;

/**
 * The first thing stopping this roll from being saved, as a sentence for the
 * hunter, or `null` when it can be saved. Page state (loading, a full box)
 * blocks before the form's own rules are checked.
 */
export const forgeIssue = (state: ForgeState): string | null => {
  if (state.isCatalogLoading) return "Loading weapon rules…";
  if (state.hasCatalogError)
    return "The weapon catalog is unavailable. Try again later.";
  if (state.isAtLimit)
    return "Your weapon box is full. Delete a saved weapon to make room.";

  const errors = collectErrors(
    forgeSchema,
    {
      name: state.name,
      weapon: state.weapon,
      selection: {
        setBonusId: state.setBonusId,
        groupBonusId: state.groupBonusId,
      },
    },
    { panel: state.panel },
  );
  return firstError(errors, ORDER);
};
