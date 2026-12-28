import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import questFixture from "@/features/monsters/__fixtures__/quest-health.json";
import type { MonsterQuest } from "@/features/monsters/types";
import type { Weapon } from "@/features/builds/types";
import type { HunterStatusSkill } from "@/features/builds/lib/status/hunter-status";

const quests = questFixture.Rathalos as MonsterQuest[];

const { SharpnessSelect } = await import("./sharpness-select");
const { findElements } = await import("../__fixtures__/element-tree");
const { EfrPanelView } = await import("./efr-panel");

const weapon = {
  kind: "long-sword",
  damage: { raw: 200, display: 660 },
  affinity: 0,
  specials: [
    {
      kind: "element",
      name: "fire",
      damage: { raw: 35, display: 350 },
      hidden: false,
    },
  ],
  sharpness: {
    red: 50,
    orange: 50,
    yellow: 50,
    green: 50,
    blue: 50,
    white: 0,
    purple: 0,
  },
} as unknown as Weapon;

const skills: HunterStatusSkill[] = [
  { name: "Attack Boost", level: 5, icon: null, category: "weapon" },
  { name: "Agitator", level: 5, icon: null, category: "armor" },
  { name: "Mind's Eye", level: 3, icon: null, category: "weapon" },
];

const head = {
  id: "head",
  kind: "head",
  name: "head",
  health: 500,
  kinsectEssence: null,
  multipliers: {
    slash: 0.65,
    blunt: 0.7,
    pierce: 0.6,
    fire: 0.1,
    water: 0.3,
    thunder: 0.3,
    ice: 0.3,
    dragon: 0.3,
    stun: 1,
  },
};
const neck = {
  ...head,
  id: "neck",
  kind: "neck",
  name: "neck",
  multipliers: { ...head.multipliers, slash: 0.35 },
};

const target = {
  monsterName: "Rathalos",
  parts: [neck, head],
  partId: null as string | null,
  quests: [] as MonsterQuest[],
  questId: null as string | null,
};

const render = (overrides: Partial<Parameters<typeof EfrPanelView>[0]> = {}) =>
  renderToStaticMarkup(
    <EfrPanelView
      weapon={weapon}
      skills={skills}
      target={target}
      picker={<span>picker</span>}
      onSelectPart={() => {}}
      onSelectQuest={() => {}}
      uptimes={{}}
      onUptime={() => {}}
      sharpness={null}
      onSharpness={() => {}}
      {...overrides}
    />,
  );

test("without a weapon it shows an empty state and no numbers", () => {
  const html = render({ weapon: null });
  expect(html).toContain("Equip a weapon");
  expect(html).not.toContain("Effective raw");
});

test("without a monster it asks for one and shows no numbers", () => {
  const html = render({ target: null });
  expect(html).toContain("Choose a monster");
  expect(html).toContain("picker");
  expect(html).not.toContain("Effective raw");
});

test("a pinned part takes over the headline and says so", () => {
  const html = render({ target: { ...target, partId: "neck" } });
  expect(html).toContain("Rathalos · Neck");
  expect(html).toContain("Pinned: Neck");
});

test("a pinned part the monster doesn't have falls back to the best one", () => {
  const html = render({ target: { ...target, partId: "gone" } });
  expect(html).toContain("Rathalos · Head");
  expect(html).not.toContain("Pinned:");
});

test("with weapon and target it renders the numbers, sliders and the not-modelled list", () => {
  const html = render();
  // Long Sword blue (raw 1.2), head slash 0.65, Attack Boost 5 (+4% +9), Agitator at the
  // default 50% (+10 attack, +7.5% affinity): attack 200 x 1.04 + 9 + 10 = 227,
  // crit 1 + 0.075 x 0.25 = 1.01875, 227 x 1.2 x 1.01875 x 0.65 = 180.4
  expect(html).toContain("Rathalos · Head");
  expect(html).toContain("(weak point)");
  expect(html).toContain("Effective raw");
  expect(html).toContain("180.4");
  expect(html).toContain('aria-label="Agitator uptime"');
  expect(html).toContain("Always on");
  expect(html).toContain("Not modelled");
  expect(html).toContain("Mind&#x27;s Eye");
});

test("with quest HP it offers the quest and counts hits on the shown part", () => {
  const html = render({ target: { ...target, quests } });
  expect(html).toContain('aria-label="Quest"');
  expect(html).toContain("9★ Tempered · 39,600 HP");
  expect(html).toContain("Hunting Exercise: Tempered Rathalos");
  // Head: 180.4 raw + 3.7 element = 184.1, and ceil(39600 / 184.1) = 216.
  expect(html).toContain("39,600 HP · about 216 hits at 100 MV on Head");
  expect(html).toContain("not a hunt time");

  const pinned = render({ target: { ...target, quests, partId: "neck" } });
  expect(pinned).toMatch(/about \d+ hits at 100 MV on Neck/);
});

test("without quest HP there is no select and no HP line", () => {
  const html = render();
  expect(html).not.toContain('aria-label="Quest"');
  expect(html).not.toContain("hits at 100 MV");
  expect(html).not.toContain("hunt time");
});

test("a stored quest is the one shown", () => {
  const other = quests.find((quest) => quest.health === 13500)!;
  const html = render({
    target: { ...target, quests, questId: other.questId },
  });
  expect(html).toContain("13,500 HP · about");
  expect(html).not.toContain("39,600 HP · about");
});

test("an override above the weapon's colour reaches the select clamped", () => {
  const green = {
    ...weapon,
    sharpness: { ...weapon.sharpness!, blue: 0 },
  } as Weapon;
  let tree: React.ReactNode;
  const Probe = () => {
    tree = EfrPanelView({
      weapon: green,
      skills: [],
      target,
      picker: null,
      onSelectPart: () => {},
      onSelectQuest: () => {},
      uptimes: {},
      onUptime: () => {},
      sharpness: "white",
      onSharpness: () => {},
    });
    return null;
  };
  renderToStaticMarkup(<Probe />);
  const [select] = findElements(
    tree,
    (element) => element.type === SharpnessSelect,
  );
  expect(select!.props.value).toBe("green");
  expect(select!.props.maxSharpness).toBe("green");
});

test("loaded numbers stay up when a refresh has failed", () => {
  const html = render({ targetError: true });
  expect(html).toContain("Effective raw");
  expect(html).not.toContain("Could not load monster data");
  expect(render({ target: null, targetError: true })).toContain(
    "Could not load monster data",
  );
});

test("the version is labelled as the skill data's", () => {
  expect(render()).toContain("Skill data ");
});

test("a monster without parts says it has no hitzone data", () => {
  const html = render({ target: { ...target, parts: [] } });
  expect(html).toContain("No hitzone data for this monster yet.");
});
