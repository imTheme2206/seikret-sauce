import { FieldError } from "@/components/form/field-error";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { SkillLevelControl } from "@/features/loadout/components/skills/skill-level-stepper";
import { CATEGORY_CONFIG } from "@/features/loadout/config";
import type { CatalogSkill } from "@/features/skills/skill-catalog";
import { X } from "lucide-react";
import type { TalismanSkillInput } from "../../types";
import { SkillCombobox } from "../skill-combobox";

type SkillRowProps = {
  id: string;
  index: number;
  row: TalismanSkillInput;
  skills: CatalogSkill[];
  skill: CatalogSkill | undefined;
  takenIds: ReadonlySet<string>;
  error?: string;
  isLoadingSkills: boolean;
  canRemove: boolean;
  onChange: (patch: Partial<TalismanSkillInput>) => void;
  onRemove: () => void;
};

/** One talisman skill: which skill, then its level once chosen. */
export const SkillRow = ({
  id,
  index,
  row,
  skills,
  skill,
  takenIds,
  error,
  isLoadingSkills,
  canRemove,
  onChange,
  onRemove,
}: SkillRowProps) => {
  const errorId = `${id}-error`;

  return (
    <div className="rounded-sm border border-border bg-background/30 p-3">
      <div className="flex items-center gap-2">
        <SkillCombobox
          id={id}
          skills={skills}
          value={row.skillId}
          takenIds={takenIds}
          disabled={isLoadingSkills}
          invalid={Boolean(error)}
          describedBy={error ? errorId : undefined}
          ariaLabel={`Skill ${index + 1}`}
          onChange={(skillId) => onChange({ skillId, level: 1 })}
        />
        <Button
          variant="ghost"
          size="icon-sm"
          type="button"
          aria-label={`Remove skill ${index + 1}`}
          title="Remove skill"
          disabled={!canRemove}
          onClick={onRemove}
          className="text-muted-foreground hover:text-destructive"
        >
          <X />
        </Button>
      </div>
      {skill && (
        <div className="mt-2 flex items-center justify-between gap-2">
          <Typography as="span" className="text-xs text-muted-foreground">
            Level
          </Typography>
          <SkillLevelControl
            skillName={skill.name}
            level={row.level}
            maxLevel={skill.maxLevel}
            color={CATEGORY_CONFIG[skill.category].color}
            onChange={(level) => onChange({ level })}
          />
        </div>
      )}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
};
