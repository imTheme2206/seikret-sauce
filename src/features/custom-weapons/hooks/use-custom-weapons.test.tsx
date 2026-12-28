import { afterEach, expect, spyOn, test } from "bun:test";
import * as swr from "swr";
import * as apiHook from "@/hooks/use-api";
import * as auth from "@/hooks/use-auth";
import { withInfusion } from "@/features/builds/lib/artian/artian";
import { renderSteps } from "@/features/loadout/__fixtures__/render-steps";
import { matchingSavedWeapon } from "../lib/picker-options";
import type { CustomWeapon } from "../types";
import { useCustomWeapons } from "./use-custom-weapons";

const spies: { mockRestore: () => void }[] = [];
afterEach(() => spies.splice(0).forEach((spy) => spy.mockRestore()));

const read = (
  session: unknown,
  options?: Parameters<typeof useCustomWeapons>[0],
) => {
  let swrOptions: unknown;
  spies.push(
    spyOn(auth, "useAuth").mockImplementation(
      () => ({ session, isLoading: false }) as unknown as auth.UseAuth,
    ),
    spyOn(swr, "default").mockImplementation(((
      _key: unknown,
      _fetcher: unknown,
      config: unknown,
    ) => {
      swrOptions = config;
      return { isLoading: false, isValidating: true };
    }) as never),
  );
  const hook = renderSteps(() => useCustomWeapons(options), []);
  return { hook, swrOptions };
};

test("reports who is signed in and whether a refetch is running", () => {
  expect(read(null).hook).toMatchObject({
    isSignedIn: false,
    isValidating: true,
  });
  expect(read({ user: { id: "u" } }).hook.isSignedIn).toBe(true);
});

test("refetches on focus only when asked", () => {
  expect(read(null).swrOptions).toEqual({ revalidateOnFocus: false });
  expect(read(null, { revalidateOnFocus: true }).swrOptions).toEqual({
    revalidateOnFocus: true,
  });
});

test("a roll saved without infusion is read as infused and still matches", async () => {
  const stored: CustomWeapon = {
    id: "r",
    userId: "u",
    name: "Old roll",
    weaponId: "w",
    customization: {
      element: "fire",
      attackParts: 3,
      affinityParts: 0,
      elementInfusion: false,
      reinforcements: [],
    },
    setBonusId: null,
    groupBonusId: null,
    createdAt: "",
  };
  let fetcher!: () => Promise<CustomWeapon[]>;
  let added: CustomWeapon[] = [];
  spies.push(
    spyOn(auth, "useAuth").mockImplementation(
      () =>
        ({
          session: { user: { id: "u" } },
          isLoading: false,
        }) as unknown as auth.UseAuth,
    ),
    spyOn(apiHook, "useApi").mockImplementation(
      () =>
        ({
          api: () => ({
            method: (method: string) => ({
              create: () => async () => ({
                data: method === "get" ? [stored] : stored,
              }),
            }),
          }),
        }) as unknown as ReturnType<typeof apiHook.useApi>,
    ),
    spyOn(swr, "default").mockImplementation(((
      _key: unknown,
      fetch: typeof fetcher,
    ) => {
      fetcher = fetch;
      return {
        isLoading: false,
        isValidating: false,
        mutate: async (update: (previous: CustomWeapon[]) => CustomWeapon[]) => {
          added = update([]);
        },
      };
    }) as never),
  );
  const hook = renderSteps(() => useCustomWeapons(), []);

  const rolls = await fetcher();
  expect(rolls[0]!.customization.elementInfusion).toBe(true);
  // An old Build's selection is read the same way, so the two still match.
  expect(
    matchingSavedWeapon(
      {
        weaponId: "w",
        decorations: [],
        setBonusId: null,
        groupBonusId: null,
        customization: withInfusion(stored.customization),
      },
      rolls,
    ),
  ).toBe(rolls[0]);

  // The create response enters the cache the same way.
  await hook.create(stored);
  expect(added).toEqual(rolls);
});
