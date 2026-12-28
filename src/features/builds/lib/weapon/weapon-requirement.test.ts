import { describe, expect, test } from "bun:test";
import type { CustomWeapon } from "@/features/custom-weapons/types";
import { EMPTY_CUSTOMIZATION } from "../artian/artian";
import type { EditorWeaponSelection, Weapon } from "../../types";
import {
  equipInEditor,
  fittingSelection,
  missingBonuses,
  openedRequirement,
  rememberFitting,
  savedMatchStatus,
  savedWeaponsProviding,
  withRequiredBonuses,
} from "./weapon-requirement";
import { EMPTY_WEAPON_SELECTION } from "./weapon-selection";

const weapon = (id: string, family?: "artian" | "gogma") =>
  ({
    id,
    kind: "great-sword",
    artian: family ? { family, tier: 8, focus: null } : null,
  }) as unknown as Weapon;

const weapons = [
  weapon("plain"),
  weapon("artian", "artian"),
  weapon("gogma", "gogma"),
];

const bonusOnly: EditorWeaponSelection = {
  ...EMPTY_WEAPON_SELECTION,
  setBonusId: "set",
  groupBonusId: "group",
};
const pair = { setBonusId: "set", groupBonusId: "group" };

const saved = (
  id: string,
  setBonusId: string,
  groupBonusId: string,
  weaponId = "gogma",
): CustomWeapon => ({
  id,
  userId: "u",
  name: id,
  weaponId,
  customization: EMPTY_CUSTOMIZATION,
  setBonusId,
  groupBonusId,
  createdAt: "",
});

describe("openedRequirement", () => {
  test("is the bonus pair of a bonus-only weapon, with one or two bonuses", () => {
    expect(openedRequirement(bonusOnly).required).toEqual(pair);
    expect(
      openedRequirement({ ...bonusOnly, setBonusId: null }).required,
    ).toEqual({ setBonusId: null, groupBonusId: "group" });
  });

  test("is absent with a weapon, or with no bonus", () => {
    expect(
      openedRequirement({ ...bonusOnly, weaponId: "gogma" }).required,
    ).toBeNull();
    expect(openedRequirement(EMPTY_WEAPON_SELECTION).required).toBeNull();
  });
});

test("missingBonuses lists only required bonuses the selection lacks", () => {
  expect(missingBonuses(pair, pair)).toEqual([]);
  expect(missingBonuses(pair, { ...pair, groupBonusId: "other" })).toEqual([
    "groupBonusId",
  ]);
  expect(missingBonuses(pair, EMPTY_WEAPON_SELECTION)).toEqual([
    "setBonusId",
    "groupBonusId",
  ]);
  expect(
    missingBonuses({ setBonusId: "set", groupBonusId: null }, pair),
  ).toEqual([]);
});

describe("savedWeaponsProviding", () => {
  const rolls = [
    saved("both", "set", "group"),
    saved("set-only", "set", "other"),
    saved("group-only", "other", "group"),
    saved("plain-base", "set", "group", "plain"),
    saved("artian-base", "set", "group", "artian"),
    saved("gone", "set", "group", "retired"),
  ];
  const ids = (
    required: typeof pair | { setBonusId: null; groupBonusId: string },
  ) => savedWeaponsProviding(required, rolls, weapons).map((m) => m.saved.id);

  test("needs both bonuses on a catalog Gogma base", () => {
    expect(ids(pair)).toEqual(["both"]);
  });

  test("matches one required bonus alone", () => {
    expect(ids({ setBonusId: null, groupBonusId: "group" })).toEqual([
      "both",
      "group-only",
    ]);
  });
});

test("savedMatchStatus only says none when the saved weapons are known", () => {
  const base = {
    matchCount: 0,
    isAuthLoading: false,
    isSignedIn: true,
    isLoading: false,
    isValidating: false,
    hasError: false,
  };
  expect(savedMatchStatus(base)).toBe("none");
  expect(savedMatchStatus({ ...base, matchCount: 1, hasError: true })).toBe(
    "matches",
  );
  expect(
    savedMatchStatus({ ...base, isAuthLoading: true, isSignedIn: false }),
  ).toBe("loading");
  expect(savedMatchStatus({ ...base, isSignedIn: false })).toBe("signed-out");
  expect(savedMatchStatus({ ...base, isLoading: true })).toBe("loading");
  expect(savedMatchStatus({ ...base, isValidating: true })).toBe("loading");
  expect(savedMatchStatus({ ...base, hasError: true })).toBe("error");
});

describe("equipInEditor", () => {
  const equip = (current: EditorWeaponSelection, id: string, required = pair) =>
    equipInEditor(current, id, required, weapons, undefined);

  test("equipping drops the bonuses and unequipping gives them back", () => {
    const equipped = equip(bonusOnly, "plain");
    expect(equipped).toMatchObject({ weaponId: "plain", setBonusId: null });
    expect(equip(equipped, "")).toEqual(bonusOnly);
  });

  test("unequipping nothing changes nothing, with or without a requirement", () => {
    expect(equip(bonusOnly, "")).toBe(bonusOnly);
    expect(equipInEditor(bonusOnly, "", null, weapons, undefined)).toBe(
      bonusOnly,
    );
  });

  test("without a requirement, unequipping clears the bonuses", () => {
    const equipped = { ...bonusOnly, weaponId: "gogma" };
    expect(equipInEditor(equipped, "", null, weapons, undefined)).toEqual(
      EMPTY_WEAPON_SELECTION,
    );
  });
});

test("withRequiredBonuses leaves an equipped weapon's bonuses alone", () => {
  const equipped = { ...bonusOnly, weaponId: "gogma" };
  expect(withRequiredBonuses(equipped, null)).toBe(equipped);
  expect(withRequiredBonuses(bonusOnly, null)).toEqual(EMPTY_WEAPON_SELECTION);
});

test("only a selection that provides the requirement is remembered", () => {
  const state = openedRequirement(bonusOnly);
  expect(fittingSelection(state)).toEqual(bonusOnly);

  const fitting = { ...bonusOnly, weaponId: "gogma" };
  const remembered = rememberFitting(state, fitting);
  expect(fittingSelection(remembered)).toBe(fitting);

  const unsuitable = { ...EMPTY_WEAPON_SELECTION, weaponId: "plain" };
  expect(rememberFitting(remembered, unsuitable)).toBe(remembered);
  expect(fittingSelection({ ...state, required: null })).toBeNull();
});
