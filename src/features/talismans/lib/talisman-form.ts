import { collectErrors } from "@/lib/validation";
import { array, number, object, string } from "yup";
import {
  MAX_SKILLS_PER_TALISMAN,
  type TalismanSkillInput,
  type TalismanSlot,
} from "../types";

export const TALISMAN_NAME_LIMIT = 100;
export const EMPTY_SKILL_ROW: TalismanSkillInput = { skillId: "", level: 1 };
export const EMPTY_SLOT_ROW: TalismanSlot = { type: "armor", size: 1 };
export const SLOT_SIZES = [1, 2, 3, 4] as const;

export type TalismanFormErrors = {
  name?: string;
  /** Index-aligned with the skill rows. */
  skills: (string | undefined)[];
};

/**
 * What a forged talisman needs: a name and a chosen skill on every row.
 * Slot rows are constrained by their controls, so they carry no messages here.
 */
export const talismanSchema = object({
  name: string()
    .trim()
    .required("Enter a name for this talisman")
    .max(
      TALISMAN_NAME_LIMIT,
      `Keep the name under ${TALISMAN_NAME_LIMIT} characters`,
    ),
  skills: array(
    object({
      skillId: string().required("Choose a skill, or remove this row"),
      level: number().integer().min(1),
    }),
  ).max(MAX_SKILLS_PER_TALISMAN),
});

export const validateTalisman = (
  name: string,
  skillRows: TalismanSkillInput[],
): TalismanFormErrors => {
  const errors = collectErrors(talismanSchema, { name, skills: skillRows });
  return {
    name: errors.name,
    skills: skillRows.map((_, index) => errors[`skills[${index}].skillId`]),
  };
};

export const hasTalismanErrors = (errors: TalismanFormErrors): boolean =>
  Boolean(errors.name) || errors.skills.some(Boolean);

/** Replaces the row at `index` with `patch` merged in. */
export const patchRow = <T>(rows: T[], index: number, patch: Partial<T>): T[] =>
  rows.map((row, i) => (i === index ? { ...row, ...patch } : row));

export const removeRow = <T>(rows: T[], index: number): T[] =>
  rows.filter((_, i) => i !== index);
