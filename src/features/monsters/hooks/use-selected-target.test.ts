import { afterEach, expect, spyOn, test } from "bun:test";
import { BuildApiError } from "@/features/builds/lib/errors";
import { renderSteps } from "@/features/loadout/__fixtures__/render-steps";
import * as hunt from "./use-hunt-target";
import * as monsters from "./use-monsters";
import { useSelectedTarget } from "./use-selected-target";

const spies: { mockRestore: () => void }[] = [];
afterEach(() => spies.splice(0).forEach((spy) => spy.mockRestore()));

const read = (monster: unknown, error?: Error, isLoading = false) => {
  spies.push(
    spyOn(hunt, "useHuntTarget").mockReturnValue({
      target: { monsterId: "29", partId: "head" },
    } as never),
    spyOn(monsters, "useMonster").mockReturnValue({
      monster,
      error,
      isLoading,
    } as never),
  );
  return renderSteps(() => useSelectedTarget(), []);
};

const rathalos = { name: "Rathalos", parts: [{ id: "head" }] };

test("a failed refresh keeps the monster already loaded", () => {
  expect(read(rathalos, new Error("offline"))).toMatchObject({
    monster: rathalos,
    part: { id: "head" },
    isError: false,
  });
});

test("a failure with nothing loaded is an error", () => {
  expect(read(undefined, new Error("offline"))).toMatchObject({
    monster: null,
    isError: true,
  });
});

test("a monster the server no longer has is neither failed nor loading", () => {
  const status = (code: number) =>
    read(undefined, new BuildApiError(code, "X", "x"), true);
  expect(status(404)).toMatchObject({ isError: false, isLoading: false });
  expect(status(500)).toMatchObject({ isError: true, isLoading: true });
});
