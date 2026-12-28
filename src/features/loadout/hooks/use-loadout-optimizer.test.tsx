import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import * as apiHook from "@/hooks/use-api";
import { renderSteps } from "../__fixtures__/render-steps";
import type { PoolSkill } from "../types";
import { useLoadoutOptimizer } from "./use-loadout-optimizer";

const skill = (name: string) =>
  ({ name, maxLevel: 3, icon: null, category: "armor" }) as unknown as PoolSkill;

let spy: { mockRestore: () => void };

// A search that never answers: only what it was asked for matters here.
beforeEach(() => {
  spy = spyOn(apiHook, "useApi").mockImplementation(
    () =>
      ({
        api: () => ({
          method: () => ({ create: () => () => new Promise(() => {}) }),
        }),
      }) as unknown as ReturnType<typeof apiHook.useApi>,
  );
});
afterEach(() => spy.mockRestore());

test("searched inputs and highlights stay those of the search", () => {
  const controller = renderSteps(
    () => useLoadoutOptimizer({}),
    [
      (c) => {
        c.clearAll();
        c.addSkill(skill("Agitator"));
        c.setWeaponSkill("set", "Gore");
        c.setWeaponSkill("group", null);
      },
      (c) => c.runSearch(),
      (c) => {
        c.removeSkill("Agitator");
        c.addSkill(skill("Burst"));
        c.setWeaponSkill("set", "Rey");
      },
    ],
  );

  expect(Object.keys(controller.searched!.selected)).toEqual(["Agitator"]);
  expect(controller.searched!.weapon).toEqual({ set: "Gore", group: null });
  expect([...controller.requestedNames]).toEqual(["Agitator"]);
  expect(Object.keys(controller.selected)).toEqual(["Burst"]);
});
