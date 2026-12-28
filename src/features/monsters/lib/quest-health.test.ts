import { expect, test } from "bun:test";
import fixture from "../__fixtures__/quest-health.json";
import type { MonsterQuest } from "../types";
import {
  defaultQuest,
  knownQuests,
  questLabel,
  questsByRank,
  selectedQuest,
} from "./quest-health";

const data = fixture as Record<keyof typeof fixture, MonsterQuest[]>;
const rathalos = data.Rathalos;
const uthDuna = data["Uth Duna"];

test("quests group by rank, hardest first, with higher HP first in a tier", () => {
  const groups = questsByRank(uthDuna);
  expect(groups.map((group) => group.label)).toEqual(["High Rank", "Low Rank"]);
  expect(groups[0]!.quests.map((quest) => quest.stars)).toEqual([10, 9, 8, 6]);
  expect(questsByRank(rathalos)).toHaveLength(1);
  expect(
    questsByRank(rathalos)[0]!.quests.map((quest) => quest.health),
  ).toEqual([39600, 27675, 21375, 18450, 19350, 13500]);
  expect(questsByRank([])).toEqual([]);
});

test("the default is the hardest tempered quest", () => {
  expect(rathalos).toHaveLength(6);
  expect(defaultQuest(rathalos)?.health).toBe(39600);
  // Two 8★ tempered quests: the higher HP wins.
  expect(
    defaultQuest(rathalos.filter((quest) => quest.stars < 9))?.health,
  ).toBe(27675);
});

test("without a tempered quest the default is the hardest one", () => {
  expect(defaultQuest(data.Gogmazios)?.stars).toBe(10);
  expect(defaultQuest(data["Guardian Arkveld"])?.questId).toBe(
    data["Guardian Arkveld"][0]!.questId,
  );
  expect(defaultQuest([])).toBeNull();
});

test("arch-tempered is never the default", () => {
  // Uth Duna's 10★ is arch-tempered and outranks the 9★ tempered quest.
  expect(defaultQuest(uthDuna)).toMatchObject({
    stars: 9,
    variant: "tempered",
  });
  const noTempered = uthDuna.filter((quest) => quest.variant !== "tempered");
  expect(defaultQuest(noTempered)).toMatchObject({ variant: "normal" });
  expect(
    defaultQuest(uthDuna.filter((quest) => quest.variant === "arch-tempered")),
  ).toBeNull();
});

test("a stored quest is used when the monster has it, else the default", () => {
  const arch = uthDuna.find((quest) => quest.stars === 10)!;
  expect(selectedQuest(uthDuna, arch.questId)).toBe(arch);
  expect(selectedQuest(uthDuna, "gone")?.health).toBe(44000);
  expect(selectedQuest(uthDuna, null)?.health).toBe(44000);
});

test("labels name stars, version and HP", () => {
  expect(questLabel(defaultQuest(rathalos)!)).toBe("9★ Tempered · 39,600 HP");
  expect(questLabel(data.Gogmazios[0]!)).toBe("9★ · 410,000 HP");
});

test("quests of an unknown rank or variant are left out", () => {
  const [first] = rathalos;
  const future = [
    { ...first!, questId: "m", rank: "master" },
    { ...first!, questId: "f", variant: "frenzied" },
  ] as unknown as MonsterQuest[];
  expect(knownQuests([...future, ...rathalos])).toEqual(rathalos);
});
