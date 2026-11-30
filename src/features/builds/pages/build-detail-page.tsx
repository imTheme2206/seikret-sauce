import { PageHeader } from "@/components/layout/page-header";
import { PageContainer } from "@/components/layout/page-layout";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { Link } from "@tanstack/react-router";
import {
  CalendarDays,
  Copy,
  Edit3,
  FileQuestion,
  History,
  ScrollText,
} from "lucide-react";
import { BuildStatusTags } from "../components/hub/build-meta";
import { DamageDialog } from "@/features/damage/components/damage-dialog";
import { damageWeaponFromSnapshot } from "@/features/damage/lib/efr-view";
import { ScreenError, ScreenLoader } from "@/components/feedback/screen-states";
import { CopyBuildLinkButton } from "../components/hub/copy-build-link-button";
import { EquippedGearRow } from "../components/gear/equipped-gear-row";
import { EquippedWeaponRow } from "../components/gear/equipped-weapon-row";
import { HunterStatusPanel } from "../components/status/hunter-status-panel";
import { POSITION_KEYS } from "../config";
import { useBuildDetail } from "../hooks/use-build-detail";
import { formatBuildDate } from "../lib/utils";

type BuildDetailPageProps = {
  buildId: string;
};

/** `/b/$buildId`: the public permalink for one saved build. */
export const BuildDetailPage = ({ buildId }: BuildDetailPageProps) => {
  const { build, isLoading, error, isOwner, hunterStatus, message, duplicate } =
    useBuildDetail(buildId);

  if (isLoading) return <ScreenLoader />;
  if (error || !build || !hunterStatus) {
    return (
      <ScreenError
        icon={FileQuestion}
        title="Equipment record not found"
        body="It may be private, deleted, or the link may be incomplete."
        action={
          <Button asChild variant="outline">
            <Link to="/builds">Return to loadouts</Link>
          </Button>
        }
      />
    );
  }

  const damageWeapon = damageWeaponFromSnapshot(
    build.composition.positions.weapon,
  );

  return (
    <>
      <PageHeader
        icon={ScrollText}
        eyebrow="Hunter equipment record"
        title={build.name}
        description={
          build.description || "A loadout forged for the Forbidden Lands."
        }
        action={
          <div className="flex flex-wrap gap-2">
            <CopyBuildLinkButton buildId={build.id} buildName={build.name} />
            <Button
              variant={isOwner ? "outline" : "default"}
              onClick={() => void duplicate()}
            >
              <Copy className="size-4" /> Duplicate
            </Button>
            {isOwner && (
              <Button asChild>
                <Link to="/builds/$buildId/edit" params={{ buildId }}>
                  <Edit3 className="size-4" /> Reforge
                </Link>
              </Button>
            )}
          </div>
        }
      />

      <PageContainer>
        <main className="space-y-5 py-5 md:py-10">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <Typography
              as="span"
              className="flex items-center gap-1 text-[11px] uppercase tracking-[.18em] text-muted-foreground"
            >
              <History className="size-3" /> Revision {build.revision}
            </Typography>
            <Typography
              as="span"
              className="flex items-center gap-1 text-[11px] uppercase tracking-[.18em] text-muted-foreground"
            >
              <CalendarDays className="size-3" />{" "}
              {formatBuildDate(build.updatedAt)}
            </Typography>
            <BuildStatusTags
              isShared={build.isShared}
              isStale={build.isStale}
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
            <div className="grid gap-3">
              <EquippedWeaponRow weapon={build.composition.positions.weapon} />
              {POSITION_KEYS.map((position) => (
                <EquippedGearRow
                  key={position}
                  position={position}
                  piece={build.composition.positions[position]}
                />
              ))}
            </div>
            <HunterStatusPanel
              status={hunterStatus}
              subtitle="Verified snapshot totals"
              action={
                damageWeapon && (
                  <DamageDialog
                    weapon={damageWeapon}
                    skills={hunterStatus.skills}
                    subject={build.name}
                  />
                )
              }
              className="lg:sticky lg:top-5"
            />
          </div>
        </main>
      </PageContainer>
    </>
  );
};
