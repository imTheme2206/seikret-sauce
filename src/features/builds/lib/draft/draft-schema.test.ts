import { expect, test } from "bun:test";
import { EMPTY_DRAFT } from "../../config";
import { validateDraft } from "./draft-schema";
import type { BuildDraft } from "../../types";

const withHead = (draft: BuildDraft): BuildDraft => ({
  ...draft,
  composition: {
    ...draft.composition,
    head: {
      armorId: "helm",
      decorations: [],
    } as unknown as BuildDraft["composition"]["head"],
  },
});

test("an empty draft reports both the name and the equipment", () => {
  expect(validateDraft(EMPTY_DRAFT)).toEqual({
    name: "Enter a name for this loadout",
    equipment: "Equip at least one piece",
  });
});

test("a whitespace name doesn't count", () => {
  expect(validateDraft(withHead({ ...EMPTY_DRAFT, name: "   " })).name).toBe(
    "Enter a name for this loadout",
  );
});

test("a named draft with one piece is valid", () => {
  expect(
    validateDraft(withHead({ ...EMPTY_DRAFT, name: "Arkveld burst" })),
  ).toEqual({
    name: undefined,
    equipment: undefined,
  });
});
