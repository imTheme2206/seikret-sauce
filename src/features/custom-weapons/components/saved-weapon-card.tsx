import { Spinner } from "@/components/ui/spinner";
import { IconTile } from "@/components/gear/icon-tile";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import {
  buildArtianPanel,
  effectiveWeapon,
} from "@/features/builds/lib/artian/artian";
import { artianFamilyLabel } from "@/features/builds/lib/artian/artian-labels";
import { ArtianConfigBadges } from "@/features/builds/components/gear/artian-config-badges";
import { DamageDialog } from "@/features/damage/components/damage-dialog";
import { HunterPanel } from "@/components/layout/hunter-panel";
import { RarityPips } from "@/components/gear/rarity-pips";
import { WeaponKindImage } from "@/features/builds/components/gear/weapon-kind-image";
import { WeaponStatusDetail } from "@/features/builds/components/status/weapon-status-detail";
import type { ArtianRules, Weapon } from "@/features/builds/types";
import type { SkillCatalog } from "@/features/skills/skill-catalog";
import { Swords, Trash2 } from "lucide-react";
import type { CustomWeapon } from "../types";

type SavedWeaponCardProps = {
  savedWeapon: CustomWeapon;
  base: Weapon | undefined;
  rules: ArtianRules | undefined;
  skills: SkillCatalog | undefined;
  isDeleting: boolean;
  onDelete: () => void;
};

/** The rolled Set / Group Bonus names, resolved from the catalog by id. */
const rolledBonuses = (
  savedWeapon: CustomWeapon,
  skills: SkillCatalog | undefined,
) =>
  [
    { id: savedWeapon.setBonusId, kind: "set" as const },
    { id: savedWeapon.groupBonusId, kind: "group" as const },
  ].flatMap(({ id, kind }) => {
    const bonus = skills?.bonuses[kind].find((entry) => entry.id === id);
    return bonus ? [{ name: bonus.name, kind }] : [];
  });

/** One saved Artian roll: identity, live stats, and the forge configuration. */
export const SavedWeaponCard = ({
  savedWeapon,
  base,
  rules,
  skills,
  isDeleting,
  onDelete,
}: SavedWeaponCardProps) => {
  const weapon =
    base && rules
      ? effectiveWeapon(base, savedWeapon.customization, rules)
      : undefined;
  const artian =
    base && buildArtianPanel(base, savedWeapon.customization, rules);

  return (
    <HunterPanel className="space-y-4 p-4 transition-colors hover:border-gold/60 sm:p-5">
      <div className="flex items-start gap-3">
        <IconTile>
          {base ? (
            <WeaponKindImage kind={base.kind} className="size-7" />
          ) : (
            <Swords className="size-5 text-primary" />
          )}
        </IconTile>
        <div className="min-w-0 flex-1">
          <Typography
            as="h3"
            className="break-words font-display text-lg font-semibold leading-tight"
          >
            {savedWeapon.name}
          </Typography>
          <Typography className="mt-1 text-xs text-muted-foreground">
            {base?.name ?? "Artian weapon"}
          </Typography>
          {base && (
            <div className="mt-2">
              <RarityPips value={base.rarity} />
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {weapon && (
            <DamageDialog
              weapon={weapon}
              skills={weapon.skills.map((skill) => ({
                ...skill,
                icon: null,
                category: "weapon" as const,
              }))}
              subject={savedWeapon.name}
              note="Weapon skills only, no armor"
              iconOnly
            />
          )}
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Delete ${savedWeapon.name}`}
            title="Delete weapon"
            disabled={isDeleting}
            onClick={onDelete}
            className="shrink-0 text-muted-foreground hover:text-destructive"
          >
            {isDeleting ? (
              <Spinner aria-hidden="true" />
            ) : (
              <Trash2 className="size-4" />
            )}
          </Button>
        </div>
      </div>

      {weapon ? (
        <WeaponStatusDetail
          weapon={weapon}
          showName={false}
          showEmptyValues
          showSkills
          bonuses={rolledBonuses(savedWeapon, skills)}
          sharpnessBonus={artian?.sharpnessBonus}
          className="border-y border-border/70 py-3"
        />
      ) : (
        <Typography className="text-xs text-muted-foreground">
          Weapon details are unavailable until the catalog loads.
        </Typography>
      )}

      <div className="space-y-2">
        <Typography as="h4" className="text-xs font-medium">
          Forge setup
        </Typography>
        <ArtianConfigBadges
          config={savedWeapon.customization}
          family={artian ? artianFamilyLabel(artian) : undefined}
        />
      </div>
    </HunterPanel>
  );
};
