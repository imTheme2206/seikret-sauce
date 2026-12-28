import { expect, test } from "bun:test";
import { formatEfrDelta, hitsLine, liveEfrText, toPercent } from "./efr-format";

const target = { monsterName: "Rathalos", parts: ["head"] };
const head = { target, partLabel: "Head", isModelled: true };

test("asks for a monster before showing a number", () => {
  expect(liveEfrText({ ...head, target: null, total: 300 })).toEqual({
    label: "Choose a monster to see damage",
    detail: "Open the damage simulation",
    value: null,
  });
});

test("shows the total per hit and names the part", () => {
  expect(liveEfrText({ ...head, total: 312.44 })).toEqual({
    label: "Damage per hit vs Rathalos",
    detail: "Head · at 100 MV",
    value: "312.4",
  });
});

test("says so when the weapon can't be modelled", () => {
  expect(liveEfrText({ ...head, isModelled: false, total: null }).label).toBe(
    "Damage not modelled vs Rathalos",
  );
});

test("formats deltas and percentages", () => {
  expect(formatEfrDelta(2)).toBe("+2.0");
  expect(formatEfrDelta(-1.25)).toBe("-1.3");
  expect(toPercent(0.455)).toBe(46);
});

test("counts hits from the unrounded total", () => {
  expect(hitsLine(39600, 273.2, "Head")).toBe(
    "39,600 HP · about 145 hits at 100 MV on Head",
  );
  // 100.04 shows as 100.0 but takes ten hits for 1,000.4 HP, not eleven.
  expect(hitsLine(1000, 100.04, "Head")).toContain("about 10 hits");
  expect(hitsLine(39600, 0, "Head")).toBeNull();
});

test("a chosen monster that is loading or failed is not asked for again", () => {
  const none = { ...head, target: null, total: null };
  expect(liveEfrText({ ...none, isLoading: true }).label).toBe(
    "Loading monster data",
  );
  expect(liveEfrText({ ...none, isError: true }).label).toBe(
    "Monster data unavailable",
  );
  // SWR retrying after a failure is both; the failure is what to say.
  expect(liveEfrText({ ...none, isLoading: true, isError: true }).label).toBe(
    "Monster data unavailable",
  );
});

test("says so when the monster has no parts", () => {
  expect(
    liveEfrText({ ...head, target: { ...target, parts: [] }, total: null }),
  ).toEqual({
    label: "vs Rathalos",
    detail: "No hitzone data yet",
    value: null,
  });
});
