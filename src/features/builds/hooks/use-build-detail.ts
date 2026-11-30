/**
 * Controller for a build permalink: loads the record, decides whether the
 * viewer owns it, and duplicates it into their own equipment box.
 */

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useSkillCatalog } from "@/features/skills/skill-catalog";
import { toast } from "@/hooks/use-toast";
import { draftFromBuild } from "../lib/draft/draft";
import { buildErrorMessage } from "../lib/errors";
import { createHunterStatus } from "../lib/status/hunter-status";
import { toCreateBody } from "../lib/utils";
import { useBuildApi } from "./use-build-api";
import { useMyBuilds } from "./use-my-builds";
import { useSavedBuild } from "./use-saved-build";

export const useBuildDetail = (buildId: string) => {
  const navigate = useNavigate();
  const { build, isLoading, error } = useSavedBuild(buildId);
  const { catalog } = useSkillCatalog();
  const mine = useMyBuilds();
  const { createBuild } = useBuildApi();
  const [message, setMessage] = useState<string | null>(null);
  const hunterStatus = useMemo(
    () => (build ? createHunterStatus(build.composition, catalog) : null),
    [build, catalog],
  );

  useEffect(() => {
    if (error) {
      toast({
        variant: "destructive",
        title: "Could not open loadout",
        description: buildErrorMessage(
          error,
          "The equipment record is unavailable.",
        ),
      });
    }
  }, [error]);

  const duplicate = async () => {
    if (!build) return;
    const draft = draftFromBuild(build);
    setMessage(null);
    try {
      const copy = await createBuild({
        ...toCreateBody(draft),
        name: `${draft.name} — Copy`,
        isShared: false,
      });
      toast({
        variant: "success",
        title: "Loadout duplicated",
        description: "A private copy is ready to edit.",
      });
      await navigate({
        to: "/builds/$buildId/edit",
        params: { buildId: copy.id },
      });
    } catch (error) {
      const errorMessage = buildErrorMessage(
        error,
        "Could not duplicate this loadout.",
      );
      setMessage(errorMessage);
      toast({
        variant: "destructive",
        title: "Could not duplicate loadout",
        description: errorMessage,
      });
    }
  };

  return {
    build,
    isLoading,
    error,
    isOwner: mine.builds.some((item) => item.id === buildId),
    hunterStatus,
    message,
    duplicate,
  };
};

export type BuildDetailController = ReturnType<typeof useBuildDetail>;
