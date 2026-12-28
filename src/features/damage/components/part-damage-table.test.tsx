import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { partLabels } from "@/features/monsters/lib/hitzone";
import type { MonsterPart } from "@/features/monsters/types";
import { findElements } from "../__fixtures__/element-tree";
import { rankParts } from "../lib/rank-parts";

const { PartDamageTable } = await import("./part-damage-table");

const part = (kind: string, slash: number): MonsterPart => ({
  id: kind,
  kind,
  name: kind,
  health: 100,
  kinsectEssence: null,
  multipliers: {
    slash,
    blunt: 0,
    pierce: 0,
    fire: 0,
    water: 0,
    thunder: 0,
    ice: 0,
    dragon: 0,
    stun: 0,
  },
});

const parts = [part("head", 0.65), part("tail", 0.3), part("tongue", 0.9)];

const ranking = rankParts(
  {
    weapon: {
      kind: "great-sword",
      trueRaw: 200,
      affinity: 0,
      element: null,
      sharpness: "white",
    },
    skills: {},
  },
  parts,
);

const props = {
  ranking,
  labels: partLabels(parts),
  shownPartId: "head",
  isPinned: false,
  onSelectPart: () => {},
  element: null,
};

/** Whether each radio is checked, in page order. */
const radios = (html: string) =>
  (html.match(/<input[^>]*>/g) ?? []).map((input) =>
    /\schecked=""/.test(input),
  );

test("situational parts form their own group, named for screen readers", () => {
  const html = renderToStaticMarkup(<PartDamageTable {...props} />);
  expect(html).toContain("Situational parts");
  expect(html).toContain("(situational)");
  expect(html.indexOf("Situational parts")).toBeGreaterThan(
    html.indexOf(">Tail<"),
  );
  expect(html.indexOf("Situational parts")).toBeLessThan(
    html.indexOf(">Tongue<"),
  );
});

test("with nothing pinned only Best part is checked", () => {
  const html = renderToStaticMarkup(<PartDamageTable {...props} />);
  // Best part is the first radio, then one per row.
  expect(radios(html)).toEqual([true, false, false, false]);
});

test("a pinned part is the only radio checked", () => {
  const html = renderToStaticMarkup(
    <PartDamageTable {...props} isPinned shownPartId="tail" />,
  );
  expect(radios(html)).toEqual([false, false, true, false]);
});

test("a row's radio pins that part and Best part unpins", () => {
  const picked: (string | null)[] = [];
  let tree: React.ReactNode;
  const Probe = () => {
    tree = PartDamageTable({
      ...props,
      onSelectPart: (id) => picked.push(id),
    });
    return null;
  };
  renderToStaticMarkup(<Probe />);
  for (const input of findElements(tree, (element) => element.type === "input"))
    input.props.onChange();
  expect(picked).toEqual([null, "head", "tail", "tongue"]);
});
