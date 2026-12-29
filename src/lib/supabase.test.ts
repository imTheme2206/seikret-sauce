import { afterEach, expect, test } from "bun:test";
import { createClient } from "@supabase/supabase-js";
import { safeStorage } from "./safe-storage";
import { sessionFor, supabase } from "./supabase";

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

type Internals = {
  storage: unknown;
  storageKey: string;
  _notifyAllSubscribers: (
    event: string,
    session: null,
    broadcast: boolean,
  ) => Promise<void>;
};
const auth = supabase.auth as unknown as Internals;

test("the client stores through safeStorage under the supabase-js default key", () => {
  const untouched = createClient(
    process.env.BUN_PUBLIC_SUPABASE_URL!,
    process.env.BUN_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  ).auth as unknown as Internals;
  expect(auth.storage).toBe(safeStorage);
  expect(auth.storageKey).toBe(untouched.storageKey);
});

test("another tab's sign-out releases the session held in memory", async () => {
  const removed: string[] = [];
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: () => null,
      setItem: () => {
        throw new DOMException("full", "QuotaExceededError");
      },
      removeItem: (key: string) => void removed.push(key),
    },
  };
  safeStorage.setItem(auth.storageKey, "session");

  // How auth-js replays a BroadcastChannel message.
  await auth._notifyAllSubscribers("SIGNED_OUT", null, false);

  expect(safeStorage.getItem(auth.storageKey)).toBeNull();
  expect(removed).toEqual([]);
});

const denied = () => {
  throw new DOMException("denied", "SecurityError");
};

const own = { access_token: "own", user: { id: "u" } } as never;
const relayed = { access_token: "relayed", user: { id: "u" } } as never;

test("with working storage an event's own session is shown", () => {
  (globalThis as { window?: unknown }).window = {
    localStorage: { getItem: () => null },
  };
  expect(sessionFor(relayed)).toBe(relayed);
  expect(sessionFor({ access_token: "t" } as never)).toBeNull();
  expect(sessionFor(null)).toBeNull();
});

test("with storage blocked only this tab's own session counts", () => {
  (globalThis as { window?: unknown }).window = Object.defineProperty(
    {},
    "localStorage",
    { get: denied },
  );
  safeStorage.removeItem(auth.storageKey);
  expect(sessionFor(relayed)).toBeNull();

  safeStorage.setItem(auth.storageKey, JSON.stringify(own));
  expect(sessionFor(relayed)).toEqual(own);
  safeStorage.setItem(auth.storageKey, JSON.stringify({ access_token: "t" }));
  expect(sessionFor(relayed)).toBeNull();
});
