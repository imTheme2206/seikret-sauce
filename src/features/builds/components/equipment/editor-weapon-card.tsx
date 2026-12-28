import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import { Swords } from "lucide-react";
import { WEAPON_KINDS, weaponKindConfig } from "../../config";
import type {
  ArtianCustomization,
  DecorationAssignment,
  EditorWeaponRow,
  EditorWeaponSelection,
  GearOptionGroup,
  WeaponKind,
} from "../../types";
import { ArtianCustomizationPanel } from "./artian-customization-panel";
import { DecorationSlotGrid } from "./decoration-slot-grid";
import { EditorRowSection } from "./editor-row-section";
import { GearPicker } from "./gear-picker";
import { GearPickerTrigger } from "./gear-picker-trigger";
import { HunterPanel } from "@/components/layout/hunter-panel";
import type { BonusOption } from "./bonus-pair";
import { WeaponKindImage } from "../gear/weapon-kind-image";

type EditorWeaponCardProps = {
  row: EditorWeaponRow;
  /** The draft's weapon selection, for a Gogma Artian's rolled bonuses. */
  selection: EditorWeaponSelection;
  setBonusOptions: BonusOption[];
  groupBonusOptions: BonusOption[];
  onKindChange: (kind: WeaponKind) => void;
  onSelect: (weaponId: string) => void;
  /** Omit to show the weapon's slots read-only (the optimizer does not seat jewels in the weapon). */
  onDecoration?: (assignment: DecorationAssignment) => void;
  /** Stack the weapon picker above its stats at any width, for narrow containers. */
  compact?: boolean;
  /** The forge page edits rolls; build editors apply saved rolls as presets. */
  customizationEditable?: boolean;
  /** Artian bases must enter the build through the saved weapon preset picker. */
  excludedWeaponIds?: string[];
  /** Saved preset name when the equipped build snapshot matches a preset. */
  selectedName?: string;
  /** Full-width block above the picker, for the editor's bonus requirement. */
  banner?: React.ReactNode;
  onCustomize: (config: ArtianCustomization) => void;
  onBonus: (
    kind: "setBonusId" | "groupBonusId",
    bonusId: string | null,
  ) => void;
};

/** Drops excluded weapons from the picker, except the one already equipped. */
const withoutExcluded = (
  row: EditorWeaponRow,
  excludedWeaponIds: string[],
): GearOptionGroup[] => {
  const excluded = new Set(excludedWeaponIds);
  return row.groups
    .map((group) => ({
      ...group,
      options: group.options.filter(
        (option) =>
          !excluded.has(option.id) ||
          (option.id === row.weapon?.id && row.value === option.id),
      ),
    }))
    .filter((group) => group.options.length > 0);
};

type WeaponKindSelectProps = {
  value: WeaponKind | null;
  onChange: (kind: WeaponKind) => void;
};

const WeaponKindSelect = ({ value, onChange }: WeaponKindSelectProps) => (
  <div>
    <Typography as="div" className="mb-1.5 text-xs text-muted-foreground">
      Weapon type
    </Typography>
    <Select
      value={value ?? ""}
      onValueChange={(next) => onChange(next as WeaponKind)}
    >
      <SelectTrigger
        aria-label="Weapon type"
        className="w-full rounded-none bg-background/70"
      >
        <SelectValue placeholder="Choose a weapon type" />
      </SelectTrigger>
      <SelectContent>
        {WEAPON_KINDS.map((config) => (
          <SelectItem key={config.kind} value={config.kind}>
            <WeaponKindImage kind={config.kind} className="size-4" />
            {config.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
);

/** The weapon row: choose a weapon, then manage its build settings and decorations. */
export const EditorWeaponCard = ({
  row,
  selection,
  setBonusOptions,
  groupBonusOptions,
  onKindChange,
  onSelect,
  onDecoration,
  compact = false,
  customizationEditable = true,
  excludedWeaponIds = [],
  selectedName,
  banner,
  onCustomize,
  onBonus,
}: EditorWeaponCardProps) => {
  const { weapon, kind } = row;
  const noun = (kind ? weaponKindConfig(kind).label : "weapon").toLowerCase();

  return (
    <HunterPanel
      className={cn(
        "grid",
        !compact && "md:grid-cols-[minmax(150px,.5fr)_minmax(300px,1.2fr)]",
      )}
    >
      {banner && (
        <div
          data-slot="weapon-banner"
          className={cn("min-w-0", !compact && "md:col-span-2")}
        >
          {banner}
        </div>
      )}
      <div
        className={cn(
          "min-w-0 space-y-3 border-b border-border p-4",
          !compact && "md:border-b-0 md:border-r",
          !compact && !weapon && "md:col-span-2 md:border-r-0",
        )}
      >
        <WeaponKindSelect value={kind} onChange={onKindChange} />

        {kind ? (
          <GearPicker
            value={row.value}
            groups={withoutExcluded(row, excludedWeaponIds)}
            placeholder={`Select ${noun}`}
            emptyLabel="Unequip weapon"
            searchPlaceholder={`Search ${noun}, skill or element…`}
            ariaLabel={`Select ${noun}`}
            renderIcon={() => <WeaponKindImage kind={kind} />}
            onChange={onSelect}
            trigger={
              <GearPickerTrigger
                aria-label={`${weapon ? "Change" : "Browse"} ${noun}`}
                icon={<WeaponKindImage kind={kind} className="size-7" />}
                name={selectedName ?? weapon?.name}
                emptyLabel={`No ${noun} equipped`}
                actionLabel={weapon ? "Change weapon" : "Browse weapons"}
                rarity={weapon?.rarity}
                className="min-h-20 rounded-sm border border-border/70 p-3"
              />
            }
          />
        ) : (
          <Button
            type="button"
            variant="outline"
            disabled
            className="h-auto min-h-20 w-full justify-start rounded-sm p-3 text-left"
          >
            <Swords className="size-5" aria-hidden="true" />
            Choose a weapon type first
          </Button>
        )}
      </div>

      {weapon && (
        <div className="min-w-0 space-y-4 p-4 sm:p-5">
          {row.artian && customizationEditable && (
            <ArtianCustomizationPanel
              panel={row.artian}
              setBonusId={selection.setBonusId}
              groupBonusId={selection.groupBonusId}
              setBonusOptions={setBonusOptions}
              groupBonusOptions={groupBonusOptions}
              onChange={onCustomize}
              onBonus={onBonus}
            />
          )}
          <EditorRowSection
            label="Weapon decoration slots"
            title="Decoration slots"
          >
            {onDecoration ? (
              <DecorationSlotGrid
                slots={row.slots}
                label="Weapon"
                onDecoration={onDecoration}
              />
            ) : (
              <Typography className="text-sm text-muted-foreground">
                {row.slots.length} available slots
              </Typography>
            )}
          </EditorRowSection>
        </div>
      )}
    </HunterPanel>
  );
};
