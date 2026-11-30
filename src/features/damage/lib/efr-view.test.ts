import { expect, test } from "bun:test";
import {
  damageWeaponFromSnapshot,
  efrBonusLines,
  skillsByName,
} from "./efr-view";
import type { SnapshotWeapon } from "@/features/builds/types";

const zero = {
  attackFlat: 0,
  attackPct: 0,
  affinity: 0,
  elementFlat: 0,
  elementPct: 0,
  elementMultiplier: 0,
  critDamage: 0,
  critElement: 0,
};

test("skillsByName maps names to levels", () => {
  expect(
    skillsByName([
      { name: "Agitator", level: 3, icon: null, category: "armor" },
      { name: "Burst", level: 1, icon: null, category: "armor" },
    ]),
  ).toEqual({ Agitator: 3, Burst: 1 });
});

test("efrBonusLines lists only non-zero parts", () => {
  expect(efrBonusLines(zero)).toEqual([]);
  expect(
    efrBonusLines({
      ...zero,
      attackFlat: 10,
      affinity: 0.075,
      elementMultiplier: 0.1,
    }),
  ).toEqual(["+10 attack", "+7.5% affinity", "x1.100 element"]);
});

test("reads a saved weapon snapshot for the damage model", () => {
  const snapshot = {
    weaponId: "w1",
    kind: "long-sword",
    name: "Iron Katana",
    damage: { raw: 200, display: 660 },
    affinity: 5,
    specials: [],
    sharpness: null,
  } as unknown as SnapshotWeapon;

  const weapon = damageWeaponFromSnapshot(snapshot);
  expect(weapon?.kind).toBe("long-sword");
  expect(weapon?.damage.raw).toBe(200);
  expect(weapon?.affinity).toBe(5);
  expect(weapon?.sharpness).toBeNull();
});

test("a bonus-only or empty weapon slot has nothing to simulate", () => {
  expect(damageWeaponFromSnapshot(null)).toBeNull();
  expect(
    damageWeaponFromSnapshot({
      setBonus: { name: "X" },
    } as unknown as SnapshotWeapon),
  ).toBeNull();
});
