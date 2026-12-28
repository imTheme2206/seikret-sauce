import { expect, test } from "bun:test";
import { renderSteps } from "@/features/loadout/__fixtures__/render-steps";
import { useForgeWeapon } from "./use-forge-weapon";

const catalog = {
  weapons: [],
  artianRules: undefined,
  skillCatalog: undefined,
  isLoading: false,
  error: null,
};

// The editor's bonus requirement must not leak into the forge's transitions.
test("changing weapon type in the forge still drops the chosen bonuses", () => {
  for (const change of ["setKind", "setWeapon"] as const) {
    const hook = renderSteps(
      () =>
        useForgeWeapon({
          catalog,
          isAtLimit: false,
          create: async () => {},
          onCreated: () => {},
        }),
      [
        (hook) => hook.setBonus("setBonusId", "set"),
        (hook) =>
          change === "setKind" ? hook.setKind("bow") : hook.setWeapon(""),
      ],
    );
    expect(hook.selection.setBonusId).toBeNull();
  }
});
