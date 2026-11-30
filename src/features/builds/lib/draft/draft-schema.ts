import { collectErrors } from "@/lib/validation";
import { object, string } from "yup";
import { DRAFT_LIMITS } from "../../config";
import type { BuildDraft } from "../../types";
import { hasAnyPiece } from "../utils";

/** Field-level problems that block saving, keyed by what the page renders them under. */
export type DraftErrors = {
  name?: string;
  equipment?: string;
};

/** A saved loadout needs a name and at least one equipped piece. */
export const draftSchema = object({
  name: string()
    .trim()
    .required("Enter a name for this loadout")
    .max(
      DRAFT_LIMITS.name,
      `Keep the name under ${DRAFT_LIMITS.name} characters`,
    ),
  description: string().max(
    DRAFT_LIMITS.description,
    `Keep the notes under ${DRAFT_LIMITS.description} characters`,
  ),
}).test("equipment", (draft, ctx) =>
  hasAnyPiece(draft as BuildDraft)
    ? true
    : ctx.createError({
        path: "equipment",
        message: "Equip at least one piece",
      }),
);

export const validateDraft = (draft: BuildDraft): DraftErrors => {
  const errors = collectErrors(draftSchema, draft);
  return { name: errors.name, equipment: errors.equipment };
};
