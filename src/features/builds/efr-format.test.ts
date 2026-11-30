import { expect, test } from "bun:test";
import { formatEfrDelta, liveEfrText, toPercent } from "./efr-format";

const target = { monsterName: "Rathalos", partLabel: "Head" };

test("asks for a target before showing a number", () => {
  expect(liveEfrText({ target: null, isModelled: true, total: 300 })).toEqual({
    label: "Choose a target to see damage",
    value: null,
  });
});

test("shows the total per hit against the target", () => {
  expect(liveEfrText({ target, isModelled: true, total: 312.44 })).toEqual({
    label: "Damage per hit vs Rathalos · Head",
    value: "312.4",
  });
});

test("says so when the weapon can't be modelled", () => {
  expect(liveEfrText({ target, isModelled: false, total: null }).label).toBe(
    "Damage not modelled vs Rathalos · Head",
  );
});

test("formats deltas and percentages", () => {
  expect(formatEfrDelta(2)).toBe("+2.0");
  expect(formatEfrDelta(-1.25)).toBe("-1.3");
  expect(toPercent(0.455)).toBe(46);
});
