import { Skeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import { useSkillCatalog } from "@/features/skills/skill-catalog";
import { ShieldOff, Swords } from "lucide-react";
import { createHunterStatus } from "../../lib/status/hunter-status";
import { useSavedBuild } from "../../hooks/use-saved-build";
import type { BuildSummary } from "../../types";
import { BuildEquipmentGrid } from "./build-equipment-grid";
import {
  BuildNameLink,
  BuildStatusTags,
  InspectLink,
  RevisedAt,
} from "./build-meta";
import { BuildOwner } from "./build-owner";
import { DamageDialog } from "@/features/damage/components/damage-dialog";
import { damageWeaponFromSnapshot } from "@/features/damage/lib/efr-view";
import { HunterPanel } from "@/components/layout/hunter-panel";
import { HunterSkills } from "../status/hunter-skills";
import { PanelHeading } from "@/components/layout/panel-heading";

type BuildCardProps = {
  summary: BuildSummary;
  actions?: React.ReactNode;
};

/** Same footprint as a resolved card, so the feed doesn't jump as cards load. */
export const BuildCardSkeleton = () => (
  <HunterPanel className="min-h-96" aria-busy="true">
    <div className="space-y-3 border-b border-border p-5">
      <Skeleton className="h-6 w-1/3" />
      <Skeleton className="h-4 w-2/3" />
    </div>
    <div className="grid gap-5 p-5 lg:grid-cols-[1.15fr_.85fr]">
      <Skeleton className="h-64" />
      <Skeleton className="h-64" />
    </div>
  </HunterPanel>
);

/**
 * Expanded Build card shared by the Gathering Hub and the hunter's equipment
 * box. Feed entries contain metadata, so the card resolves the saved snapshot.
 */
export const BuildCard = ({ summary, actions }: BuildCardProps) => {
  const { build, isLoading, error } = useSavedBuild(summary.id);
  const { catalog, isLoading: isLoadingSkills } = useSkillCatalog();

  if (isLoading || isLoadingSkills) return <BuildCardSkeleton />;

  if (error || !build) {
    return (
      <HunterPanel className="flex min-h-52 flex-col items-center justify-center gap-3 p-6 text-center">
        <ShieldOff className="size-6 text-destructive" aria-hidden="true" />
        <Typography as="h3" className="font-semibold">
          {summary.name}
        </Typography>
        <Typography className="text-sm text-muted-foreground">
          This equipment set could not be inspected.
        </Typography>
        <InspectLink buildId={summary.id} buildName={summary.name} />
      </HunterPanel>
    );
  }

  const status = createHunterStatus(build.composition, catalog);
  const damageWeapon = damageWeaponFromSnapshot(
    build.composition.positions.weapon,
  );

  return (
    <HunterPanel className="group">
      <div className="flex flex-col gap-4 border-b border-border p-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <BuildStatusTags isShared={build.isShared} isStale={build.isStale} />
          <BuildNameLink buildId={build.id} buildName={build.name} />
          <Typography className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {build.description || "A hunter's complete equipment record."}
          </Typography>
          {summary.owner && <BuildOwner owner={summary.owner} />}
        </div>
        <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
          <RevisedAt updatedAt={build.updatedAt} />
          <div className="flex items-center gap-2">
            <InspectLink buildId={build.id} buildName={build.name} />
            {damageWeapon && (
              <DamageDialog
                weapon={damageWeapon}
                skills={status.skills}
                subject={build.name}
                iconOnly
              />
            )}
            {actions}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.15fr_.85fr]">
        <section className="border-b border-border p-5 lg:border-r lg:border-b-0">
          <PanelHeading icon={Swords}>Complete equipment set</PanelHeading>
          <BuildEquipmentGrid positions={build.composition.positions} />
        </section>
        <section className="space-y-5 p-5">
          <HunterSkills status={status} />
        </section>
      </div>
    </HunterPanel>
  );
};
