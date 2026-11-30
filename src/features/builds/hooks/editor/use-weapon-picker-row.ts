import {
  matchingSavedWeapon,
  savedWeaponPickerGroups,
  savedWeaponOptionValue,
} from "@/features/custom-weapons/lib/picker-options";
import type { BuildEditorController } from "./use-build-editor";

/**
 * The editor's weapon row with the hunter's saved Artian rolls added as a
 * picker group, and the matching saved roll (if any) shown as the selection.
 */
export const useWeaponPickerRow = (controller: BuildEditorController) => {
  const { weaponRow, savedWeapons, weaponCatalog, artianRules } = controller;
  const selectedSavedWeapon = matchingSavedWeapon(
    controller.draft.composition.weapon,
    savedWeapons,
  );

  return {
    selectedSavedWeapon,
    row: {
      ...weaponRow,
      value: selectedSavedWeapon
        ? savedWeaponOptionValue(selectedSavedWeapon.id)
        : weaponRow.value,
      groups: [
        ...weaponRow.groups,
        ...savedWeaponPickerGroups(
          savedWeapons,
          weaponCatalog,
          weaponRow.kind,
          artianRules,
        ),
      ],
    },
  };
};
