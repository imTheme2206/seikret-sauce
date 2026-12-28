import { afterEach, expect, spyOn, test } from "bun:test";
import rulesJson from "@/features/builds/__fixtures__/artian-rules.json";
import type { ArtianRules, Weapon } from "@/features/builds/types";
import * as toasts from "@/hooks/use-toast";
import { renderSteps } from "@/features/loadout/__fixtures__/render-steps";
import type { CreateCustomWeaponInput } from "../types";
import { useForgeWeapon } from "./use-forge-weapon";

const spies: { mockRestore: () => void }[] = [];
afterEach(() => spies.splice(0).forEach((spy) => spy.mockRestore()));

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

const artian = {
  id: "varianza",
  name: "Varianza",
  kind: "great-sword",
  rarity: 8,
  damage: { raw: 190, display: 912 },
  affinity: 5,
  specials: [],
  sharpness: null,
  slots: [],
  skills: [],
  artian: { family: "artian", tier: 8, focus: null },
} as unknown as Weapon;

test("the forge saves a chosen element as infused, and none as not", () => {
  spies.push(
    spyOn(toasts, "toast").mockImplementation(() => crypto.randomUUID()),
  );
  for (const element of ["fire", null] as const) {
    let sent: CreateCustomWeaponInput | undefined;
    renderSteps(
      () =>
        useForgeWeapon({
          catalog: {
            ...catalog,
            weapons: [artian],
            artianRules: rulesJson as unknown as ArtianRules,
          },
          isAtLimit: false,
          create: async (input) => {
            sent = input;
          },
          onCreated: () => {},
        }),
      [
        (hook) => hook.setName("Roll"),
        (hook) => hook.setWeapon("varianza"),
        (hook) =>
          hook.setCustomization({
            element,
            attackParts: 3,
            affinityParts: 0,
            elementInfusion: false,
            reinforcements: [],
          }),
        (hook) => void hook.submit(),
      ],
    );
    expect(sent?.customization.elementInfusion).toBe(element !== null);
  }
});
