import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import fixture from "../__fixtures__/quest-health.json";
import type { MonsterQuest } from "../types";
import { QuestSummary } from "./quest-summary";

test("only a quest with several targets is marked as one", () => {
  const quests = fixture.Rathalos as MonsterQuest[];
  const render = (multiMonster: boolean) =>
    renderToStaticMarkup(
      <QuestSummary
        quest={quests.find((quest) => quest.multiMonster === multiMonster)!}
      />,
    );
  expect(render(true)).toContain("Multi-monster quest");
  expect(render(false)).not.toContain("Multi-monster quest");
});
