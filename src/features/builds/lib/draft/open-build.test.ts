import { expect, test } from "bun:test";
import type { SavedBuild } from "../../types";
import { newerBuild, openBuild } from "./open-build";

const build = (revision: number) =>
  ({
    id: "b1",
    name: "Imported",
    revision,
    composition: {
      positions: {
        weapon: {
          weaponId: null,
          setBonus: { bonusId: "s", name: "Gore", kind: "set" },
        },
      },
    },
  }) as unknown as SavedBuild;

test("openBuild takes the draft, requirement and revision from one build", () => {
  const opened = openBuild(build(3));
  expect(opened).toMatchObject({ id: "b1", revision: 3 });
  expect(opened.draft.composition.weapon.setBonusId).toBe("s");
  expect(opened.requirement.required).toEqual({
    setBonusId: "s",
    groupBonusId: null,
  });
});

test("newerBuild accepts only a later revision", () => {
  expect(newerBuild(undefined, 1)).toBeNull();
  expect(newerBuild(build(1), 1)).toBeNull();
  expect(newerBuild(build(1), 2)).toBeNull();
  expect(newerBuild(build(2), 1)?.revision).toBe(2);
});
