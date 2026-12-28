import { afterEach, expect, spyOn, test } from "bun:test";
import * as monsters from "@/features/monsters";
import { renderToStaticMarkup } from "react-dom/server";
import type { Weapon } from "@/features/builds/types";

const { LiveEfrLine } = await import("./live-efr-line");

const spies: { mockRestore: () => void }[] = [];
afterEach(() => spies.splice(0).forEach((spy) => spy.mockRestore()));

const render = (state: { isLoading: boolean; isError: boolean }) => {
  spies.push(
    spyOn(monsters, "useSelectedTarget").mockReturnValue({
      monster: null,
      part: null,
      ...state,
    }),
  );
  return renderToStaticMarkup(
    <LiveEfrLine
      weapon={
        {
          kind: "great-sword",
          damage: { raw: 200 },
          affinity: 0,
          specials: [],
          sharpness: null,
        } as unknown as Weapon
      }
      skills={[]}
      settings={{
        uptimes: {},
        sharpness: null,
        setSharpness: () => {},
        setUptime: () => {},
      }}
    />,
  );
};

test("the live line says when the chosen monster is loading or failed", () => {
  expect(render({ isLoading: true, isError: false })).toContain(
    "Loading monster data",
  );
  expect(render({ isLoading: false, isError: true })).toContain(
    "Monster data unavailable",
  );
});
