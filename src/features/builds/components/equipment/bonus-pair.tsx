import { SkillBonusSelect } from "@/features/skills/components/skill-bonus-select";
import { Label } from "@/components/ui/label";
import type { BonusKey } from "../../lib/weapon/weapon-requirement";
import type { SkillCatalog } from "../../types";

export type BonusOption = SkillCatalog["bonuses"][number];

type BonusSelectProps = {
  label: string;
  placeholder: string;
  value: string | null;
  options: BonusOption[];
  onChange: (bonusId: string | null) => void;
  category: "set" | "group";
};

/** One labelled Select for a single kind of weapon bonus contribution, by id. */
const BonusSelect = ({
  label,
  placeholder,
  value,
  options,
  onChange,
  category,
}: BonusSelectProps) => (
  <Label className="block min-w-0 font-normal">
    <span className="mb-1.5 block text-[11px] uppercase tracking-widest text-muted-foreground">
      {label}
    </span>
    <SkillBonusSelect
      label={label}
      placeholder={placeholder}
      value={value}
      options={options.map((bonus) => ({
        value: bonus.id,
        label: bonus.name,
        icon: bonus.icon,
      }))}
      category={category}
      onChange={onChange}
      className="rounded-none"
    />
  </Label>
);

type BonusPairProps = {
  setBonusId: string | null;
  groupBonusId: string | null;
  setBonusOptions: BonusOption[];
  groupBonusOptions: BonusOption[];
  onChange: (kind: BonusKey, bonusId: string | null) => void;
};

/** A Gogma Artian roll's Set Bonus + Group Bonus pair, side by side. */
export const BonusPair = ({
  setBonusId,
  groupBonusId,
  setBonusOptions,
  groupBonusOptions,
  onChange,
}: BonusPairProps) => (
  <div className="grid gap-3 sm:grid-cols-2">
    <BonusSelect
      label="Set Bonus"
      placeholder="Choose a set bonus"
      value={setBonusId}
      options={setBonusOptions}
      category="set"
      onChange={(bonusId) => onChange("setBonusId", bonusId)}
    />
    <BonusSelect
      label="Group Bonus"
      placeholder="Choose a group bonus"
      value={groupBonusId}
      options={groupBonusOptions}
      category="group"
      onChange={(bonusId) => onChange("groupBonusId", bonusId)}
    />
  </div>
);
