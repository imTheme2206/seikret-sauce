import { Typography } from "@/components/ui/typography";
import { SkillBonusSelect } from "@/features/skills/components/skill-bonus-select";
import { useId } from "react";
import type { LoadoutOptimizerController } from "../../hooks/use-loadout-optimizer";

type WeaponSelectorProps = {
  controller: LoadoutOptimizerController;
  disabled?: boolean;
};

const KINDS = [
  { kind: "set", label: "Set Skill" },
  { kind: "group", label: "Group Skill" },
] as const;

/** Starting Set/Group Skill pieces the optimizer should count from the weapon. */
export const WeaponSelector = ({
  controller: c,
  disabled = false,
}: WeaponSelectorProps) => {
  const helpId = useId();

  return (
    <section aria-label="Weapon skills" className="min-w-0 space-y-2">
      <Typography as="h2" className="text-sm font-medium text-foreground">
        Weapon
      </Typography>
      <Typography
        id={helpId}
        className="text-xs leading-relaxed text-muted-foreground"
      >
        Each counts as one piece. Only a Gogma Artian weapon can provide these.
      </Typography>
      <div className="grid gap-3 sm:grid-cols-2">
        {KINDS.map(({ kind, label }) => {
          const options = c.weaponBonusOptions[kind];
          return (
            <div key={kind} className="min-w-0 space-y-1.5">
              <Typography as="div" className="text-xs text-muted-foreground">
                {label}
              </Typography>
              <SkillBonusSelect
                label={`Weapon ${label}`}
                placeholder={`No ${label}`}
                category={kind}
                value={c.weaponSkills[kind]}
                options={options.map((skill) => ({
                  value: skill.name,
                  label: skill.name,
                  icon: skill.icon,
                }))}
                onChange={(value) => c.setWeaponSkill(kind, value)}
                disabled={disabled || options.length === 0}
                describedBy={helpId}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
};
