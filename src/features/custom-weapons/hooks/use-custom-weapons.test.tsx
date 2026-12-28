import { afterEach, expect, spyOn, test } from "bun:test";
import * as swr from "swr";
import * as auth from "@/hooks/use-auth";
import { renderSteps } from "@/features/loadout/__fixtures__/render-steps";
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
