import { Button } from "@/components/ui/button";
import { LockKeyhole } from "lucide-react";
import { EmptyState } from "./empty-state";

type SignInGateProps = {
  title: string;
  description: string;
  onSignIn: () => void;
};

/** Shown in place of a hunter's personal box until they sign in with Discord. */
export const SignInGate = ({
  title,
  description,
  onSignIn,
}: SignInGateProps) => (
  <EmptyState
    icon={LockKeyhole}
    title={title}
    description={description}
    action={
      <Button onClick={onSignIn}>
        <LockKeyhole className="size-4" />
        Sign in with Discord
      </Button>
    }
  />
);
