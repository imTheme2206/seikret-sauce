import { createClient, type Session } from "@supabase/supabase-js";
import { safeStorage } from "@/lib/safe-storage";

const url = process.env.BUN_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.BUN_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !publishableKey) {
  throw new Error(
    "Missing BUN_PUBLIC_SUPABASE_URL or BUN_PUBLIC_SUPABASE_PUBLISHABLE_KEY in the environment.",
  );
}

/**
 * Must point at the same Supabase project as the enlightened-fellows-discord-bot
 * API — that project's Auth Hook stamps `app_metadata.discord_id` into the JWT
 * (see that repo's docs/adr/0003), which the API requires on every `/api/talismans`
 * request.
 *
 * The session goes through `safeStorage` because auth-js only probes storage
 * once, at startup: a later quota or access error would otherwise reject
 * `getSession` and every API request with it.
 *
 * `storageKey` spells out the supabase-js default. Changing it signs everyone out.
 */
const storageKey = `sb-${new URL(url).hostname.split(".")[0]}-auth-token`;

export const supabase = createClient(url, publishableKey, {
  auth: { storage: safeStorage, storageKey },
});

// auth-js only relays another tab's sign-out; a session held here in memory
// would sign both tabs back in. Release, not remove: a late event must not
// delete a newer stored session.
supabase.auth.onAuthStateChange((event) => {
  if (event === "SIGNED_OUT") safeStorage.release(storageKey);
});

/** The client returns whatever session is stored; one with no user is corrupt, so signed out. */
const withUser = (session: Session | null) =>
  session?.user ? session : null;

/**
 * The session to show for an auth event, which may come from another tab. With
 * storage blocked this tab cannot use that one: only its own counts, the one
 * its requests send.
 */
export const sessionFor = (event: Session | null) =>
  withUser(
    safeStorage.isBlocked()
      ? JSON.parse(safeStorage.getItem(storageKey) ?? "null")
      : event,
  );

/** The current session. `getSession` rejects on some stored ones: also signed out. */
export const readSession = (): Promise<Session | null> =>
  supabase.auth.getSession().then(
    ({ data }) => withUser(data.session),
    () => null,
  );
