import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { readSession, sessionFor, supabase } from "@/lib/supabase";

export type UseAuth = {
  session: Session | null;
  isLoading: boolean;
  discordUser: { name: string | null; avatarUrl: string | null } | null;
  signInWithDiscord: () => Promise<void>;
  signOut: () => Promise<void>;
};

/** Reads the Discord identity fields Supabase's Discord OAuth provider stores on the user. */
const toDiscordUser = (session: Session | null): UseAuth["discordUser"] => {
  const identities = session?.user.identities;
  const identity = Array.isArray(identities)
    ? identities.find((i) => i?.provider === "discord")
    : undefined;
  if (!identity) return null;

  const data = identity.identity_data ?? {};
  return {
    name: (data.full_name as string) ?? (data.name as string) ?? null,
    avatarUrl: (data.avatar_url as string) ?? null,
  };
};

/** Session state backed by Supabase's Discord OAuth provider; see enlightened-fellows-discord-bot docs/adr/0003. */
export const useAuth = (): UseAuth => {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    readSession().then((current) => {
      setSession(current);
      setIsLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(sessionFor(next));
    });

    return () => subscription.subscription.unsubscribe();
  }, []);

  const signInWithDiscord = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "discord",
      options: { redirectTo: window.location.origin },
    });
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return { session, isLoading, discordUser: toDiscordUser(session), signInWithDiscord, signOut };
};
