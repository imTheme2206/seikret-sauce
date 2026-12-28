import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { mountHook } from "@/features/builds/__fixtures__/mount-hook";
import { findElements } from "@/features/damage/__fixtures__/element-tree";
import type { MonsterPart } from "../types";

const { HitzoneTable } = await import("./hitzone-table");

const part = (slash: number): MonsterPart => ({
  id: "head",
  kind: "head",
  name: "head",
  health: 100,
  kinsectEssence: null,
  multipliers: {
    slash,
    blunt: 0.2,
    pierce: 0.2,
    fire: 0.9,
    water: 0.9,
    thunder: 0.9,
    ice: 0.9,
    dragon: 0.9,
    stun: 1,
  },
});

const weakCells = (slash: number) =>
  renderToStaticMarkup(<HitzoneTable parts={[part(slash)]} />).split(
    "(weak point)",
  ).length - 1;

test("element and stun values are never weak points", () => {
  expect(weakCells(0.2)).toBe(0);
  expect(weakCells(0.65)).toBe(1);
});

test("only the sorted column says how it is sorted", () => {
  const table = mountHook(() => HitzoneTable({ parts: [part(0.3)] }));
  const headers = () =>
    findElements(table.current, (element) => "column" in element.props);
  /** `aria-sort` by column, for the columns that have one. */
  const sorted = () =>
    headers().flatMap((header) => {
      const render = header.type as (props: object) => React.ReactElement;
      const sort = (render(header.props).props as { "aria-sort"?: string })[
        "aria-sort"
      ];
      return sort ? [[header.props.column, sort]] : [];
    });
  const press = (column: string) =>
    table.act(() =>
      headers()
        .find((header) => header.props.column === column)!
        .props.onSort(column),
    );

  expect(sorted()).toEqual([["slash", "descending"]]);
  press("part");
  expect(sorted()).toEqual([["part", "ascending"]]);
  press("part");
  expect(sorted()).toEqual([["part", "descending"]]);
});

test("without parts it says so instead of an empty table", () => {
  const html = renderToStaticMarkup(<HitzoneTable parts={[]} />);
  expect(html).toContain("No hitzone data for this monster yet.");
  expect(html).not.toContain("<table");
});
