import { afterEach, describe, expect, spyOn, test } from "bun:test";
import * as swr from "swr";
import { renderSteps } from "@/features/loadout/__fixtures__/render-steps";
import rulesJson from "../__fixtures__/artian-rules.json";
import type { ArtianCustomization, SavedBuild } from "../types";
import { buildKeys } from "./keys";
import { useSavedBuild } from "./use-saved-build";

const spies: { mockRestore: () => void }[] = [];
afterEach(() => spies.splice(0).forEach((spy) => spy.mockRestore()));

const RULES_KEY = buildKeys.catalog("artian-rules");

const buildWith = (weapon: unknown) =>
  ({
    id: "b1",
    composition: { positions: { weapon } },
  }) as unknown as SavedBuild;

const artianBuild = (elementInfusion: boolean) => {
  const config: ArtianCustomization = {
    element: "fire",
    attackParts: 3,
    affinityParts: 0,
    elementInfusion,
    reinforcements: [],
  };
  return buildWith({
    weaponId: "w",
    kind: "great-sword",
    specials: [
      {
        kind: "element",
        name: "fire",
        damage: { raw: 45, display: 450 },
        hidden: false,
      },
    ],
    customization: { config },
  });
};

type Response = { data?: unknown; isLoading?: boolean; error?: Error };

/** Runs the hook with SWR answering per key; a `null` key gets nothing. */
const read = (build: SavedBuild, rules: Response = {}) => {
  const keys: unknown[] = [];
  spies.push(
    spyOn(swr, "default").mockImplementation(((key: unknown) => {
      keys.push(key);
      if (key === buildKeys.detail("b1"))
        return { data: build, isLoading: false };
      if (key === RULES_KEY) return { isLoading: false, ...rules };
      return { isLoading: false };
    }) as never),
  );
  const hook = renderSteps(() => useSavedBuild("b1"), []);
  return { hook, requestsRules: keys.includes(RULES_KEY) };
};

describe("useSavedBuild", () => {
  test("adds the infusion a Build was saved without", () => {
    const { hook, requestsRules } = read(artianBuild(false), {
      data: rulesJson,
    });
    const weapon = hook.build!.composition.positions.weapon!;
    expect(requestsRules).toBe(true);
    expect(weapon.specials![0]!.damage).toEqual({ raw: 48, display: 480 });
    expect(weapon.customization!.config.elementInfusion).toBe(true);
  });

  test("leaves an infused Build alone and requests no rules", () => {
    const build = artianBuild(true);
    const { hook, requestsRules } = read(build);
    expect(hook.build).toBe(build);
    expect(requestsRules).toBe(false);
  });

  test.each([
    ["a plain weapon", { weaponId: "w", kind: "great-sword" }],
    ["a bonus-only weapon", { weaponId: null }],
  ])("requests no rules for %s", (_, weapon) => {
    expect(read(buildWith(weapon)).requestsRules).toBe(false);
  });

  test("waits for the first load of the rules", () => {
    expect(read(artianBuild(false), { isLoading: true }).hook.isLoading).toBe(
      true,
    );
  });

  test("shows the stored Build while a failed rules request retries", () => {
    const build = artianBuild(false);
    const { hook } = read(build, {
      isLoading: true,
      error: new Error("down"),
    });
    expect(hook.isLoading).toBe(false);
    expect(hook.build).toBe(build);
  });
});
