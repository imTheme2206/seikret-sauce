import { collectErrors, firstError } from "@/lib/validation";
import { object, string } from "yup";
import type { EditorArtianPanel, EditorWeaponSelection } from "../../types";

export type WeaponSchemaContext = {
  /** The equipped weapon's Artian panel; `null` for any other weapon. */
  panel: EditorArtianPanel | null;
};

const panelOf = (context: unknown): EditorArtianPanel | null =>
  (context as WeaponSchemaContext | undefined)?.panel ?? null;

/**
 * Rules for an equipped weapon selection: the Artian configuration must follow
 * the catalog's rules, and a Gogma Artian always rolls both bonuses. Shared by
 * the build editor and the weapon forge.
 */
export const weaponSelectionSchema = object({
  setBonusId: string().nullable(),
  groupBonusId: string().nullable(),
})
  .test("artian-rules", (_selection, ctx) => {
    const issue = panelOf(ctx.options.context)?.issue;
    return issue ? ctx.createError({ path: "artian", message: issue }) : true;
  })
  .test("gogma-bonuses", (selection, ctx) => {
    const isGogma = panelOf(ctx.options.context)?.family === "gogma";
    return isGogma && (!selection?.setBonusId || !selection.groupBonusId)
      ? ctx.createError({
          path: "bonuses",
          message: "Choose both the Gogma Set Bonus and Group Bonus.",
        })
      : true;
  });

export const WEAPON_ERROR_ORDER = ["artian", "bonuses"] as const;

/** The first rule this weapon selection breaks, as a sentence, or `null`. */
export const weaponProblem = (
  panel: EditorArtianPanel | null,
  selection: Pick<EditorWeaponSelection, "setBonusId" | "groupBonusId">,
): string | null =>
  firstError(
    collectErrors(weaponSelectionSchema, selection, { panel }),
    WEAPON_ERROR_ORDER,
  );
