import type { SkillCatalog } from "@/features/skills/skill-catalog";
import { useId, useRef, useState } from "react";
import {
  EMPTY_SKILL_ROW,
  EMPTY_SLOT_ROW,
  hasTalismanErrors,
  patchRow,
  removeRow,
  validateTalisman,
} from "../lib/talisman-form";
import type {
  CreateTalismanInput,
  TalismanSkillInput,
  TalismanSlot,
} from "../types";

type UseTalismanFormOptions = {
  catalog: SkillCatalog | undefined;
  isAtLimit: boolean;
  onCreate: (input: CreateTalismanInput) => Promise<void>;
};

/**
 * State for the talisman forge: name, skill rows and slot rows. Errors stay
 * hidden until the first submit, then track the fields live so they clear when fixed.
 */
export const useTalismanForm = ({
  catalog,
  isAtLimit,
  onCreate,
}: UseTalismanFormOptions) => {
  const formId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [skillRows, setSkillRows] = useState<TalismanSkillInput[]>([
    { ...EMPTY_SKILL_ROW },
  ]);
  const [slotRows, setSlotRows] = useState<TalismanSlot[]>([]);
  const [showErrors, setShowErrors] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const skills = catalog
    ? [...catalog.byId.values()].sort((a, b) => a.name.localeCompare(b.name))
    : [];
  const errors = showErrors
    ? validateTalisman(name, skillRows)
    : { skills: [] };
  const skillFieldId = (index: number) => `${formId}-skill-${index}`;

  const reset = () => {
    setName("");
    setSkillRows([{ ...EMPTY_SKILL_ROW }]);
    setSlotRows([]);
    setShowErrors(false);
  };

  const submit = async () => {
    if (isSubmitting || isAtLimit) return;

    const validation = validateTalisman(name, skillRows);
    if (hasTalismanErrors(validation)) {
      setShowErrors(true);
      if (validation.name) nameRef.current?.focus();
      else
        document
          .getElementById(skillFieldId(validation.skills.findIndex(Boolean)))
          ?.focus();
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await onCreate({ name: name.trim(), skills: skillRows, slots: slotRows });
      reset();
    } catch (error) {
      // Keep everything the hunter entered so they can retry.
      setSubmitError(
        error instanceof Error ? error.message : "Failed to create talisman.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    formId,
    nameRef,
    name,
    setName,
    skills,
    skillRows,
    slotRows,
    errors,
    submitError,
    isSubmitting,
    skillFieldId,
    submit,
    updateSkill: (index: number, patch: Partial<TalismanSkillInput>) =>
      setSkillRows((rows) => patchRow(rows, index, patch)),
    addSkill: () => setSkillRows((rows) => [...rows, { ...EMPTY_SKILL_ROW }]),
    removeSkill: (index: number) =>
      setSkillRows((rows) => removeRow(rows, index)),
    updateSlot: (index: number, patch: Partial<TalismanSlot>) =>
      setSlotRows((rows) => patchRow(rows, index, patch)),
    addSlot: () => setSlotRows((rows) => [...rows, { ...EMPTY_SLOT_ROW }]),
    removeSlot: (index: number) =>
      setSlotRows((rows) => removeRow(rows, index)),
  };
};

export type TalismanFormController = ReturnType<typeof useTalismanForm>;
