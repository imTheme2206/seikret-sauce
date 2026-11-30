import { expect, test } from "bun:test";
import {
  ALL_RARITIES,
  filterGearOptionsByRarity,
  findGearOption,
  gearOptionRarities,
  matchesGearSearch,
} from "./gear-picker-options";
import type { GearOptionGroup } from "../../types";

const groups: GearOptionGroup[] = [
  {
    label: "Rarity 8",
    options: [
      { id: "a", name: "Arkveld Helm", rarity: 8 },
      { id: "b", name: "Rey Dau Helm", rarity: 8 },
    ],
  },
  { label: "Rarity 7", options: [{ id: "c", name: "Gore Helm", rarity: 7 }] },
  { label: "Talismans", options: [{ id: "d", name: "Charm" }] },
];

test("finds an option by id and treats an empty id as unequipped", () => {
  expect(findGearOption(groups, "c")?.name).toBe("Gore Helm");
  expect(findGearOption(groups, "")).toBeNull();
  expect(findGearOption(groups, "missing")).toBeNull();
});

test("lists each rarity once and skips rarity-less options", () => {
  expect(gearOptionRarities(groups)).toEqual([8, 7]);
});

test("filters by rarity and drops emptied groups", () => {
  expect(filterGearOptionsByRarity(groups, ALL_RARITIES)).toBe(groups);
  expect(
    filterGearOptionsByRarity(groups, "7").map((group) => group.label),
  ).toEqual(["Rarity 7"]);
});

test("matches search terms against value and keywords, ignoring case", () => {
  expect(matchesGearSearch("a", "ARKVELD", ["Arkveld Helm"])).toBe(1);
  expect(matchesGearSearch("a", "  helm ", ["Arkveld Helm"])).toBe(1);
  expect(matchesGearSearch("a", "rey", ["Arkveld Helm"])).toBe(0);
});
