import { afterEach, expect, spyOn, test } from "bun:test";
import * as monsters from "@/features/monsters";
import { renderSteps } from "@/features/loadout/__fixtures__/render-steps";
import { useEfrTarget } from "./use-efr-target";

const spies: { mockRestore: () => void }[] = [];
afterEach(() => spies.splice(0).forEach((spy) => spy.mockRestore()));

const read = (
  questHealth: unknown,
  stored: { questId?: string; partId?: string } = {},
) => {
  spies.push(
    spyOn(monsters, "useHuntTarget").mockReturnValue({
      target: {
        monsterId: "29",
        partId: stored.partId ?? null,
        questId: stored.questId,
      },
    } as never),
    spyOn(monsters, "useSelectedTarget").mockReturnValue({
      monster: { name: "Rathalos", parts: [], questHealth } as never,
      part: stored.partId ? ({ id: stored.partId } as never) : null,
      isLoading: false,
      isError: false,
    }),
  );
  return renderSteps(() => useEfrTarget(), []);
};

test("missing, null and empty quest HP all mean no quests", () => {
  for (const questHealth of [
    undefined,
    null,
    { gameVersion: "1.43.0.0", quests: [] },
  ]) {
    expect(read(questHealth)).toMatchObject({
      monsterName: "Rathalos",
      quests: [],
      questId: null,
    });
  }
});

test("the stored quest and pinned part are passed on", () => {
  expect(read(null, { questId: "quest-1", partId: "neck" })).toMatchObject({
    questId: "quest-1",
    partId: "neck",
  });
});

test("quests of an unknown rank or variant never reach the simulation", () => {
  const quests = [
    { questId: "m", rank: "master", variant: "normal" },
    { questId: "f", rank: "high", variant: "frenzied" },
    { questId: "ok", rank: "high", variant: "tempered" },
  ];
  expect(read({ quests })?.quests.map((quest) => quest.questId)).toEqual([
    "ok",
  ]);
});
