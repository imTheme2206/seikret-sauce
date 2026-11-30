import { expect, test } from "bun:test";
import {
  hasTalismanErrors,
  patchRow,
  removeRow,
  validateTalisman,
} from "./talisman-form";

test("requires a name and a skill on every row", () => {
  const errors = validateTalisman(" ", [
    { skillId: "a", level: 1 },
    { skillId: "", level: 1 },
  ]);
  expect(errors.name).toBeDefined();
  expect(errors.skills).toEqual([
    undefined,
    "Choose a skill, or remove this row",
  ]);
  expect(hasTalismanErrors(errors)).toBe(true);
});

test("a named talisman with chosen skills is valid", () => {
  expect(
    hasTalismanErrors(validateTalisman("Charm", [{ skillId: "a", level: 2 }])),
  ).toBe(false);
});

test("patches and removes rows by index without mutating", () => {
  const rows = [{ size: 1 }, { size: 2 }];
  expect(patchRow(rows, 1, { size: 4 })).toEqual([{ size: 1 }, { size: 4 }]);
  expect(removeRow(rows, 0)).toEqual([{ size: 2 }]);
  expect(rows).toEqual([{ size: 1 }, { size: 2 }]);
});
