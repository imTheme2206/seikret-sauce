import { describe, expect, test } from "bun:test";
import type { LoadoutResult } from "../types";
import { resultIdentity, resultKey } from "./result-identity";

const result: LoadoutResult = {
  armorNames: ["Head", "Chest", "Arms", "Waist", "Legs", "Charm"],
  rarities: [8, 8, 7, 7, 8, 0],
  skills: { "Attack Boost": 3, Agitator: 2 },
  setSkills: {},
  groupSkills: {},
  decoNames: ["Attack Jewel", "Tenderizer Jewel", "Attack Jewel"],
  freeSlots: [1],
  slots: [3, 2, 1],
  defense: 300,
  elementalDefenses: { fire: 1, water: 0, thunder: 0, ice: 0, dragon: 0 },
};
const weapon = { set: "Gore", group: "Lord" };
const identity = resultIdentity(result, weapon);

describe("resultIdentity", () => {
  test("ignores decoration order, skill key order and derived fields", () => {
    const reordered: LoadoutResult = {
      ...result,
      decoNames: ["Attack Jewel", "Attack Jewel", "Tenderizer Jewel"],
      skills: { Agitator: 2, "Attack Boost": 3 },
      defense: 1,
      setSkills: { Gore: 1 },
      groupSkills: { Lord: 1 },
    };

    expect(resultIdentity(reordered, weapon)).toBe(identity);
    expect(result.decoNames[1]).toBe("Tenderizer Jewel");
  });

  test.each<[string, Partial<LoadoutResult>]>([
    ["armor", { armorNames: ["Other", ...result.armorNames.slice(1)] }],
    ["rarity", { rarities: [7, ...result.rarities.slice(1)] }],
    ["decoration count", { decoNames: result.decoNames.slice(1) }],
    ["skills", { skills: { ...result.skills, Agitator: 1 } }],
  ])("changes with %s", (_, change) => {
    expect(resultIdentity({ ...result, ...change }, weapon)).not.toBe(identity);
  });

  test("changes with the weapon's set and group", () => {
    expect(resultIdentity(result, { ...weapon, set: null })).not.toBe(identity);
    expect(resultIdentity(result, { ...weapon, group: null })).not.toBe(
      identity,
    );
  });
});

describe("resultKey", () => {
  test("is a deterministic, strictly shaped UUID", async () => {
    const key = await resultKey(identity);

    expect(await resultKey(identity)).toBe(key);
    expect(await resultKey(`${identity} `)).not.toBe(key);
    expect(key).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });
});
