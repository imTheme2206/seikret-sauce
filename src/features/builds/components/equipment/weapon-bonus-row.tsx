import { SkillBonusSelect } from "@/features/skills/components/skill-bonus-select";
import { Label } from "@/components/ui/label";
import { Swords } from "lucide-react";
import type { EditorWeaponSelection, SkillCatalog } from "../../types";
import { HunterPanel } from "@/components/layout/hunter-panel";
import { RowIdentityCell } from "../gear/row-identity-cell";

export type BonusOption = SkillCatalog["bonuses"][number];

type BonusKey = "setBonusId" | "groupBonusId";

type BonusSelectProps = {
  label: string;
  placeholder: string;
  value: string | null;
  options: BonusOption[];
  onChange: (bonusId: string | null) => void;
  category: "set" | "group";
};

/** One labelled Select for a single kind of weapon bonus contribution, by id. */
export const BonusSelect = ({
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
  /** Placeholder wording: "Choose a" for a Gogma roll, "No" when the pair is optional. */
  placeholderPrefix: "Choose a" | "No";
};

/** The Set Bonus + Group Bonus pair, side by side. */
export const BonusPair = ({
  setBonusId,
  groupBonusId,
  setBonusOptions,
  groupBonusOptions,
  onChange,
  placeholderPrefix,
}: BonusPairProps) => (
  <div className="grid gap-3 sm:grid-cols-2">
    <BonusSelect
      label="Set Bonus"
      placeholder={`${placeholderPrefix} set bonus`}
      value={setBonusId}
      options={setBonusOptions}
      category="set"
      onChange={(bonusId) => onChange("setBonusId", bonusId)}
    />
    <BonusSelect
      label="Group Bonus"
      placeholder={`${placeholderPrefix} group bonus`}
      value={groupBonusId}
      options={groupBonusOptions}
      category="group"
      onChange={(bonusId) => onChange("groupBonusId", bonusId)}
    />
  </div>
);

type WeaponBonusRowProps = {
  value: EditorWeaponSelection;
  setBonusOptions: BonusOption[];
  groupBonusOptions: BonusOption[];
  onChange: (kind: BonusKey, bonusId: string | null) => void;
};

/**
 * Editable bonus-only weapon row. A Gogma Artian's rolled bonuses now live in
 * its customization panel (backend ADR-0014); this row only remains for a
 * bonus-only selection with no catalog weapon (a legacy saved build or an
 * optimizer import), so it can still be read and cleared. It selects catalog
 * bonuses by id (the composition's currency) instead of by name (the
 * optimizer's `WeaponSkills` currency).
 */
export const WeaponBonusRow = ({
  value,
  setBonusOptions,
  groupBonusOptions,
  onChange,
}: WeaponBonusRowProps) => (
  <HunterPanel className="grid sm:grid-cols-[150px_minmax(0,1fr)]">
    <RowIdentityCell
      icon={<Swords className="size-5 text-primary" />}
      caption="Equip"
      label="Weapon bonuses"
    />
    <div className="p-4">
      <BonusPair
        setBonusId={value.setBonusId}
        groupBonusId={value.groupBonusId}
        setBonusOptions={setBonusOptions}
        groupBonusOptions={groupBonusOptions}
        onChange={onChange}
        placeholderPrefix="No"
      />
    </div>
  </HunterPanel>
);
