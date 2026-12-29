import { afterEach, expect, spyOn, test } from "bun:test";
import { mountHook } from "@/features/builds/__fixtures__/mount-hook";
import { supabase } from "@/lib/supabase";
import { useAuth } from "./use-auth";

const spies: { mockRestore: () => void }[] = [];
afterEach(() => {
  spies.splice(0).forEach((spy) => spy.mockRestore());
  delete (globalThis as { window?: unknown }).window;
});

type Listener = (event: string, session: unknown) => void;

/** Mounts the hook over a client whose `getSession` answers with `read`. */
const mount = async (read: () => Promise<unknown>) => {
  let emit: Listener = () => {};
  // Working storage, so events are shown as they arrive.
  (globalThis as { window?: unknown }).window = {
    localStorage: { getItem: () => null },
  };
  spies.push(
    spyOn(supabase.auth, "getSession").mockImplementation(read as never),
    spyOn(supabase.auth, "onAuthStateChange").mockImplementation(((
      listener: Listener,
    ) => {
      emit = listener;
      return { data: { subscription: { unsubscribe: () => {} } } };
    }) as never),
  );
  const hook = mountHook(useAuth);
  await hook.actAsync(() => Bun.sleep(0));
  return {
    hook,
    emit: (session: unknown) => hook.act(() => emit("SIGNED_IN", session)),
  };
};

const stored = (session: unknown) => async () => ({
  data: { session },
  error: null,
});

test("a stored session with no user counts as signed out", async () => {
  const { hook } = await mount(stored({ access_token: "t" }));
  expect(hook.current.session).toBeNull();
  expect(hook.current.isLoading).toBe(false);
});

test("an auth event with no user signs out too", async () => {
  const { hook, emit } = await mount(stored({ user: { id: "u" } }));
  expect(hook.current.session).not.toBeNull();
  emit({ access_token: "t" });
  expect(hook.current.session).toBeNull();
});

test("a rejected getSession ends loading, signed out", async () => {
  const { hook } = await mount(async () => {
    throw new Error("Auth session missing!");
  });
  expect(hook.current.session).toBeNull();
  expect(hook.current.isLoading).toBe(false);
});

test("malformed identities leave the session without a Discord profile", async () => {
  const { hook } = await mount(stored({ user: { id: "u", identities: {} } }));
  expect(hook.current.session).not.toBeNull();
  expect(hook.current.discordUser).toBeNull();
});
