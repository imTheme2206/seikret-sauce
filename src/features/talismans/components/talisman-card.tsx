import { Spinner } from "@/components/ui/spinner";
import { IconTile } from "@/components/gear/icon-tile";
import { SlotIcon } from "@/components/gear/slot-icon";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { HunterPanel } from "@/components/layout/hunter-panel";
import { CATEGORY_CONFIG } from "@/features/loadout/config";
import type { CatalogSkill } from "@/features/skills/skill-catalog";
import { SkillGlyph } from "@/features/skills/components/skill-glyph";
import { Trash2 } from "lucide-react";
import type { CustomTalisman } from "../types";
import { LevelGauge } from "./level-gauge";
import { TalismanSlotSummary } from "./talisman-slot-summary";

type TalismanCardProps = {
  talisman: CustomTalisman;
  skillMetaById: ReadonlyMap<string, CatalogSkill> | undefined;
  onDelete: () => void;
  isDeleting: boolean;
};

/** One saved custom talisman: name, its skills with level gauges, and its decoration slots. */
export const TalismanCard = ({
  talisman,
  skillMetaById,
  onDelete,
  isDeleting,
}: TalismanCardProps) => (
  <HunterPanel className="flex min-w-0 flex-col transition-colors hover:border-gold/60">
    <div className="flex items-center gap-3 border-b border-border px-4 py-3">
      <IconTile size="sm">
        <SlotIcon position="talisman" color="var(--primary)" size={18} />
      </IconTile>
      <Typography
        as="h3"
        className="min-w-0 flex-1 truncate text-sm font-semibold"
        title={talisman.name}
      >
        {talisman.name}
      </Typography>
      <Button
        variant="ghost"
        size="icon-sm"
        type="button"
        aria-label={`Delete ${talisman.name}`}
        title="Delete talisman"
        disabled={isDeleting}
        onClick={onDelete}
        className="shrink-0 text-muted-foreground hover:text-destructive"
      >
        {isDeleting ? <Spinner aria-hidden="true" /> : <Trash2 />}
      </Button>
    </div>

    <div className="flex min-h-36 flex-1 flex-col gap-3 p-4">
      <ul className="flex flex-col gap-2.5" aria-label="Skills">
        {talisman.skills.map((skill) => {
          const meta = skillMetaById?.get(skill.skillId);
          return (
            <li key={skill.skillId} className="flex items-center gap-2">
              <SkillGlyph
                icon={meta?.icon ?? null}
                category={meta?.category ?? "armor"}
                label=""
                className="size-5"
              />
              <Typography as="span" className="min-w-0 flex-1 truncate text-sm">
                {meta?.name ?? "Unknown skill"}
              </Typography>
              <LevelGauge
                level={skill.level}
                maxLevel={meta?.maxLevel ?? skill.level}
                color={CATEGORY_CONFIG[meta?.category ?? "armor"].color}
              />
              <Typography
                as="span"
                className="w-9 shrink-0 text-right text-xs tabular-nums text-muted-foreground"
              >
                Lv {skill.level}
              </Typography>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto border-t border-border pt-3">
        <TalismanSlotSummary slots={talisman.slots} />
      </div>
    </div>
  </HunterPanel>
);
