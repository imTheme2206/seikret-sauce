import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import { CircleSlash, Swords } from "lucide-react";
import { artianFamilyLabel } from "../../lib/artian/artian-labels";
import type { SnapshotWeapon } from "../../types";
import {
  formatAffinity,
  formatSpecial,
  titleCase,
} from "../../lib/weapon/weapon-rows";
import { ArtianConfigBadges } from "./artian-config-badges";
import { DecorationChips } from "./decoration-chips";
import { EquipmentCell } from "./equipment-cell";
import { GearSkillLine } from "./gear-skill-line";
import { HunterPanel } from "@/components/layout/hunter-panel";
import { RarityPips } from "@/components/gear/rarity-pips";
import { RowIdentityCell } from "./row-identity-cell";
import { SharpnessBar } from "./sharpness-bar";
import { SlotPips } from "@/components/gear/slot-pips";
import { WeaponKindImage } from "./weapon-kind-image";

type EquippedWeaponRowProps = {
  weapon: SnapshotWeapon | null;
};

const weaponBonuses = (weapon: SnapshotWeapon | null) =>
  [weapon?.setBonus, weapon?.groupBonus].flatMap((bonus) =>
    bonus ? [{ name: bonus.name }] : [],
  );

/** "Raw 220 (1056) · Affinity 10% · Fire 300" — the saved weapon's headline stats. */
const statLine = (weapon: SnapshotWeapon): string =>
  [
    weapon.damage
      ? `Raw ${weapon.damage.raw} (${weapon.damage.display})`
      : null,
    weapon.affinity !== undefined
      ? `Affinity ${formatAffinity(weapon.affinity)}`
      : null,
    ...(weapon.specials ?? []).map(
      (special) => `${titleCase(special.name)} ${formatSpecial(special)}`,
    ),
  ]
    .filter(Boolean)
    .join(" · ");

const NEEDS_GOGMA = "Needs a Gogma Artian weapon";

/** A bonus-only weapon has no item, only bonuses that a Gogma Artian has to provide. */
const needsGogma = (weapon: SnapshotWeapon | null) =>
  !weapon?.weaponId && weaponBonuses(weapon).length > 0;

const WeaponBonusSummary = ({ weapon }: EquippedWeaponRowProps) => {
  const bonuses = weaponBonuses(weapon);

  return bonuses.length > 0 ? (
    <GearSkillLine skills={[]} bonuses={bonuses} />
  ) : (
    <Typography
      as="div"
      className="flex items-center gap-2 text-xs uppercase tracking-[.16em] text-muted-foreground"
    >
      <CircleSlash className="size-3.5" aria-hidden="true" /> No bonus
      contribution
    </Typography>
  );
};

const WeaponGlyph = ({
  weapon,
  small = false,
}: EquippedWeaponRowProps & { small?: boolean }) =>
  weapon?.kind ? (
    <WeaponKindImage
      kind={weapon.kind}
      className={small ? "size-5" : "size-7"}
    />
  ) : (
    <Swords
      className={small ? "size-[18px] text-primary" : "size-5 text-primary"}
    />
  );

/** Full saved-weapon detail: stats, sharpness, skills, bonuses and seated jewels. */
const WeaponDetail = ({ weapon }: { weapon: SnapshotWeapon }) => (
  <div className="grid gap-4 p-4 md:grid-cols-[1fr_auto]">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-3">
        <Typography as="h3" className="font-medium">
          {weapon.name}
        </Typography>
        {weapon.rarity !== undefined && <RarityPips value={weapon.rarity} />}
      </div>
      <Typography
        as="div"
        className="mt-2 text-sm tabular-nums text-muted-foreground"
      >
        {statLine(weapon)}
      </Typography>
      {weapon.sharpness && (
        <div className="mt-2 max-w-xs">
          <SharpnessBar sharpness={weapon.sharpness} />
        </div>
      )}
      {weapon.customization && (
        <ArtianConfigBadges
          config={weapon.customization.config}
          family={artianFamilyLabel(weapon.customization)}
          sharpnessBonus={weapon.customization.sharpnessBonus}
          ammoBonus={weapon.customization.ammoBonus}
          className="mt-3"
        />
      )}
      <GearSkillLine
        skills={weapon.skills ?? []}
        bonuses={weaponBonuses(weapon)}
        className="mt-3"
      />
      <DecorationChips
        decorations={weapon.decorations ?? []}
        sockets={weapon.slots ?? []}
        className="mt-3"
      />
    </div>
    <SlotPips slots={weapon.slots ?? []} />
  </div>
);

/**
 * Read-only counterpart of the editor's weapon card, rendered from a saved
 * snapshot. A snapshot with a `weaponId` shows the full weapon; a bonus-only
 * one (ADR-0005) shows its bonuses and that they need a Gogma Artian.
 */
export const EquippedWeaponRow = ({ weapon }: EquippedWeaponRowProps) => (
  <HunterPanel className="grid min-h-28 sm:grid-cols-[145px_1fr]">
    <RowIdentityCell
      icon={<WeaponGlyph weapon={weapon} />}
      caption="Equipped"
      label={weapon?.kind ? titleCase(weapon.kind) : "Weapon"}
    />

    {weapon?.weaponId ? (
      <WeaponDetail weapon={weapon} />
    ) : (
      <div
        className={cn(
          "flex flex-col justify-center gap-1.5 p-4 sm:items-start",
          needsGogma(weapon) ? "items-start" : "items-center",
        )}
      >
        {needsGogma(weapon) && (
          <Typography className="text-sm font-medium">{NEEDS_GOGMA}</Typography>
        )}
        <WeaponBonusSummary weapon={weapon} />
      </div>
    )}
  </HunterPanel>
);

/** Compact saved-weapon presentation used inside the expanded Build card. */
export const EquippedWeaponCell = ({ weapon }: EquippedWeaponRowProps) => (
  <EquipmentCell
    icon={<WeaponGlyph weapon={weapon} small />}
    caption={weapon?.kind ? titleCase(weapon.kind) : "Weapon"}
    name={weapon?.name ?? (needsGogma(weapon) ? NEEDS_GOGMA : undefined)}
    wrapName={needsGogma(weapon)}
    className="sm:col-span-2"
  >
    {weapon?.weaponId && (
      <DecorationChips
        decorations={weapon.decorations ?? []}
        sockets={weapon.slots ?? []}
        variant="inline"
        className="mt-2"
      />
    )}
    <div className="mt-2">
      <WeaponBonusSummary weapon={weapon} />
    </div>
  </EquipmentCell>
);
