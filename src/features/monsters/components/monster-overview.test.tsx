import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import fixture from "../__fixtures__/quest-health.json";
import type { MonsterDetail } from "../types";

const { MonsterOverview } = await import("./monster-overview");

const render = (questHealth: unknown) =>
  renderToStaticMarkup(
    <MonsterOverview
      monster={
        {
          name: "Rathalos",
          species: "flying-wyvern",
          baseHealth: 4500,
          iconUrl: "/icon.png",
          description: "",
          weaknesses: [],
          questHealth,
        } as unknown as MonsterDetail
      }
    />,
  );

test("the quest list appears only when there are quests", () => {
  expect(
    render({ gameVersion: "1.43.0.0", quests: fixture.Rathalos }),
  ).toContain("Quest HP");
  for (const questHealth of [
    undefined,
    null,
    { gameVersion: "1.43.0.0", quests: [] },
  ]) {
    expect(render(questHealth)).not.toContain("Quest HP");
  }
});

test("unknown ranks and variants are not listed", () => {
  const [first] = fixture.Rathalos;
  const future = [
    { ...first!, name: "Future Rank", rank: "master" },
    { ...first!, name: "Future Variant", variant: "frenzied" },
  ];
  expect(render({ quests: future })).not.toContain("Quest HP");
  const html = render({ quests: [...future, ...fixture.Rathalos] });
  expect(html).toContain("Quest HP");
  expect(html).not.toContain("Future");
});
