import { afterEach, expect, spyOn, test } from "bun:test";
import { supabase } from "@/lib/supabase";
import { useApi } from "./use-api";

const spies: { mockRestore: () => void }[] = [];
afterEach(() => spies.splice(0).forEach((spy) => spy.mockRestore()));

/** Sends one request and returns the Authorization header it carried. */
const authorization = async (read: () => Promise<unknown>) => {
  const sent: (string | null)[] = [];
  spies.push(
    spyOn(supabase.auth, "getSession").mockImplementation(read as never),
    spyOn(globalThis, "fetch").mockImplementation((async (
      _url: string,
      init: RequestInit,
    ) => {
      sent.push(new Headers(init.headers).get("Authorization"));
      return Response.json([]);
    }) as never),
  );
  await useApi().api("/api/mh-wilds/builds").method("get").create()({});
  expect(sent).toHaveLength(1);
  return sent[0];
};

const stored = (session: unknown) => async () => ({
  data: { session },
  error: null,
});

test("a signed-in request carries the token", async () => {
  const session = { access_token: "t", user: { id: "u" } };
  expect(await authorization(stored(session))).toBe("Bearer t");
});

test("a session with no user sends no token", async () => {
  expect(await authorization(stored({ access_token: "t" }))).toBeNull();
});

test("a rejected getSession still sends the request, without a token", async () => {
  const rejected = async () => {
    throw new Error("Auth session missing!");
  };
  expect(await authorization(rejected)).toBeNull();
});
