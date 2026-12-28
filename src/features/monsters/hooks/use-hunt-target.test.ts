import { expect, test } from "bun:test";
import { withMonster, withPart, withQuest } from "./use-hunt-target";

const target = { monsterId: "rathalos", partId: "head", questId: "quest-1" };

test("changing monster clears the part and the quest", () => {
  expect(withMonster(target, "rathian")).toStrictEqual({
    monsterId: "rathian",
    partId: null,
  });
  expect(withMonster(target, "rathalos")).toBe(target);
  expect(withMonster(target, null)).toBeNull();
});

test("pinning and unpinning a part keeps the quest", () => {
  expect(withPart(target, "neck")).toEqual({ ...target, partId: "neck" });
  expect(withPart(target, null)).toEqual({ ...target, partId: null });
  expect(withPart(null, "neck")).toBeNull();
});

test("choosing a quest keeps the monster and the pinned part", () => {
  expect(withQuest(target, "quest-2")).toEqual({
    ...target,
    questId: "quest-2",
  });
  expect(withQuest(null, "quest-2")).toBeNull();
});
