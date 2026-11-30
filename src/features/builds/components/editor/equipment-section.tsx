import { Typography } from "@/components/ui/typography";
import { savedWeaponIdFromOptionValue } from "@/features/custom-weapons/lib/picker-options";
import { Link } from "@tanstack/react-router";
import type { BuildEditorController } from "../../hooks/editor/use-build-editor";
import { useWeaponPickerRow } from "../../hooks/editor/use-weapon-picker-row";
import { EditorGearRowCard } from "../equipment/editor-gear-row";
import { EditorWeaponCard } from "../equipment/editor-weapon-card";
import { WeaponBonusRow } from "../equipment/weapon-bonus-row";
import { EquipmentHeading } from "./equipment-heading";

type EquipmentSectionProps = {
  controller: BuildEditorController;
  errorRef: React.RefObject<HTMLParagraphElement | null>;
};

/** Step 2: the weapon row, then one row per gear position. */
export const EquipmentSection = ({
  controller,
  errorRef,
}: EquipmentSectionProps) => {
  const weaponPicker = useWeaponPickerRow(controller);
  const weapon = controller.draft.composition.weapon;
  const isBonusOnly =
    !weapon.weaponId && Boolean(weapon.setBonusId || weapon.groupBonusId);

  return (
    <section aria-labelledby="equipment-heading">
      <EquipmentHeading controller={controller} errorRef={errorRef} />
      <div className="grid gap-3">
        <EditorWeaponCard
          row={weaponPicker.row}
          selection={weapon}
          customizationEditable={false}
          excludedWeaponIds={controller.excludedWeaponIds}
          selectedName={weaponPicker.selectedSavedWeapon?.name}
          setBonusOptions={controller.bonusOptions.set}
          groupBonusOptions={controller.bonusOptions.group}
          onKindChange={controller.setWeaponKind}
          onSelect={(value) => {
            const savedWeaponId = savedWeaponIdFromOptionValue(value);
            if (savedWeaponId) controller.setSavedWeapon(savedWeaponId);
            else controller.setWeapon(value);
          }}
          onDecoration={controller.assignWeaponDecoration}
          onCustomize={controller.setWeaponCustomization}
          onBonus={controller.setWeaponBonus}
        />
        {controller.weaponRow.artian && (
          <Typography className="px-1 text-xs leading-relaxed text-muted-foreground">
            This Artian roll is saved in this build as a snapshot. To apply a
            different saved roll, choose it above; saved weapons are managed in{" "}
            <Link
              to="/custom-weapons"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              My Weapons
            </Link>
            .
          </Typography>
        )}
        {/* Bonuses now belong to a Gogma Artian's panel; the row only serves a bonus-only selection. */}
        {isBonusOnly && (
          <WeaponBonusRow
            value={weapon}
            setBonusOptions={controller.bonusOptions.set}
            groupBonusOptions={controller.bonusOptions.group}
            onChange={controller.setWeaponBonus}
          />
        )}
        {controller.rows.map((row) => (
          <EditorGearRowCard
            key={row.position}
            row={row}
            onSelect={(value) => controller.selectGear(row.position, value)}
            onDecoration={(assignment) =>
              controller.assignDecoration(row.position, assignment)
            }
          />
        ))}
      </div>
    </section>
  );
};
