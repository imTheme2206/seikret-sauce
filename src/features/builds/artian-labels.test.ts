import { expect, test } from "bun:test";
import {
  artianConfigLabels,
  artianFamilyLabel,
  reinforcementText,
} from "./artian-labels";

test("names a Gogma Artian by focus and a plain Artian by rarity", () => {
  expect(
    artianFamilyLabel({ family: "gogma", focus: "affinity", tier: 8 } as never),
  ).toBe("Gogma Artian · Affinity Focus");
  expect(
    artianFamilyLabel({ family: "artian", focus: null, tier: 8 } as never),
  ).toBe("Artian · Rarity 8");
});

test("spells out ammo reinforcements", () => {
  expect(reinforcementText({ type: "ammo", level: "I" })).toBe(
    "Ammo capacity I",
  );
  expect(reinforcementText({ type: "attack", level: "EX" })).toBe("Attack EX");
});

test("lists only the configured parts of a roll", () => {
  expect(
    artianConfigLabels({
      config: {
        element: "fire",
        elementInfusion: true,
        attackParts: 2,
        affinityParts: 0,
        reinforcements: [{ type: "attack", level: "II" }],
      },
      sharpnessBonus: 50,
    }),
  ).toEqual(["Fire (infused)", "Attack parts 2", "Attack II", "Sharpness +50"]);

  expect(
    artianConfigLabels({
      config: {
        element: null,
        elementInfusion: false,
        attackParts: 0,
        affinityParts: 0,
        reinforcements: [],
      },
    }),
  ).toEqual([]);
});
