import { ConfirmDeleteDialog } from "@/components/feedback/confirm-delete-dialog";
import { EmptyState } from "@/components/feedback/empty-state";
import { SignInGate } from "@/components/feedback/sign-in-gate";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Hammer, ShieldOff } from "lucide-react";
import { useState } from "react";
import type { BuildsHubController } from "../../hooks/use-builds-hub";
import type { BuildSummary } from "../../types";
import { BuildCard } from "./build-card";
import { BuildCardListSkeleton } from "./build-skeletons";
import { MyBuildActions } from "./my-build-actions";

type MyBuildsProps = {
  controller: BuildsHubController;
};

/** The signed-in hunter's equipment box, with share and delete on each record. */
export const MyBuilds = ({ controller }: MyBuildsProps) => {
  const { mine, session, signInWithDiscord, toggleShare, removeBuild } =
    controller;
  const [pendingDelete, setPendingDelete] = useState<BuildSummary | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (!session && !mine.authLoading) {
    return (
      <SignInGate
        title="Your equipment box is sealed"
        description="Sign in with Discord to save, revise, and share your personal loadouts."
        onSignIn={signInWithDiscord}
      />
    );
  }
  // Session still resolving: keep the skeleton up rather than flashing "no loadouts".
  if (mine.authLoading || mine.isLoading) return <BuildCardListSkeleton />;
  if (mine.error) {
    return (
      <EmptyState
        icon={ShieldOff}
        tone="error"
        title="Equipment records unavailable"
        description="The Guild could not retrieve your saved loadouts. Reload the page to try again."
      />
    );
  }
  if (!mine.builds.length) {
    return (
      <EmptyState
        icon={Hammer}
        title="No loadouts forged yet"
        description="Assemble your first armor set and keep it ready for the next hunt."
        action={
          <Button asChild>
            <Link to="/builds/new">
              <Hammer className="size-4" /> Forge first loadout
            </Link>
          </Button>
        }
      />
    );
  }

  const confirmRemove = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      const wasDeleted = await removeBuild(pendingDelete);
      if (wasDeleted) setPendingDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="grid gap-5">
        {mine.builds.map((build) => (
          <BuildCard
            key={build.id}
            summary={build}
            actions={
              <MyBuildActions
                build={build}
                onToggleShare={() => void toggleShare(build)}
                onDelete={() => setPendingDelete(build)}
              />
            }
          />
        ))}
      </div>
      <ConfirmDeleteDialog
        name={pendingDelete?.name ?? null}
        description="This permanently removes the loadout from your equipment box and invalidates its shared link."
        confirmLabel="Delete loadout"
        isDeleting={isDeleting}
        onConfirm={() => void confirmRemove()}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
};
