import { EMPTY_DRAFT } from "@/features/builds/config";
import type { useWeaponCatalog } from "@/features/builds/hooks/use-catalog";
import type {
  ArtianCustomization,
  EditorWeaponSelection,
  WeaponKind,
} from "@/features/builds/types";
import { buildWeaponRowFor } from "@/features/builds/lib/weapon/weapon-rows";
import {
  equipWeapon,
  withWeaponCustomization,
} from "@/features/builds/lib/weapon/weapon-selection";
import { toast } from "@/hooks/use-toast";
import { useMemo, useState } from "react";
import { forgeIssue } from "../lib/forge-issue";
import type { CreateCustomWeaponInput } from "../types";

type WeaponCatalog = ReturnType<typeof useWeaponCatalog>;

type UseForgeWeaponOptions = {
  catalog: WeaponCatalog;
  isAtLimit: boolean;
  create: (input: CreateCustomWeaponInput) => Promise<void>;
  /** Called after a successful save, e.g. to close the dialog. */
  onCreated: () => void;
};

const EMPTY_SELECTION = EMPTY_DRAFT.composition.weapon;

/**
 * Form state for forging one saved Artian roll: its name, the base weapon and
 * its configuration, what (if anything) blocks saving, and the save itself.
 */
export const useForgeWeapon = ({
  catalog,
  isAtLimit,
  create,
  onCreated,
}: UseForgeWeaponOptions) => {
  const [name, setName] = useState("");
  const [selection, setSelection] =
    useState<EditorWeaponSelection>(EMPTY_SELECTION);
  const [chosenKind, setChosenKind] = useState<WeaponKind | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const row = useMemo(
    () =>
      buildWeaponRowFor(
        selection,
        catalog.weapons,
        chosenKind,
        [],
        catalog.artianRules,
      ),
    [selection, catalog.weapons, chosenKind, catalog.artianRules],
  );

  // The forge only offers Artian bases; everything else enters builds from the catalog.
  const forgeRow = useMemo(() => {
    const artianIds = new Set(
      catalog.weapons
        .filter((weapon) => weapon.artian)
        .map((weapon) => weapon.id),
    );
    return {
      ...row,
      groups: row.groups
        .map((group) => ({
          ...group,
          options: group.options.filter((option) => artianIds.has(option.id)),
        }))
        .filter((group) => group.options.length > 0),
    };
  }, [row, catalog.weapons]);

  const issue = forgeIssue({
    name,
    weapon: row.weapon,
    panel: row.artian,
    setBonusId: selection.setBonusId,
    groupBonusId: selection.groupBonusId,
    isCatalogLoading: catalog.isLoading,
    hasCatalogError: Boolean(catalog.error),
    isAtLimit,
  });

  const reset = () => {
    setName("");
    setSelection(EMPTY_SELECTION);
    setChosenKind(null);
  };

  const submit = async () => {
    if (isSaving || issue || !row.weapon || !row.artian) return;
    const input: CreateCustomWeaponInput = {
      name: name.trim(),
      weaponId: row.weapon.id,
      customization: row.artian.config,
      setBonusId: selection.setBonusId,
      groupBonusId: selection.groupBonusId,
    };
    setIsSaving(true);
    try {
      await create(input);
      toast({
        variant: "success",
        title: "Weapon saved",
        description: `${input.name} is ready for your builds.`,
      });
      reset();
      onCreated();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Could not save weapon",
        description:
          error instanceof Error ? error.message : "Failed to save weapon.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return {
    name,
    setName,
    selection,
    row,
    forgeRow,
    issue,
    isSaving,
    submit,
    setKind: (kind: WeaponKind) => {
      setChosenKind(kind);
      setSelection((current) =>
        equipWeapon(current, "", catalog.weapons, catalog.artianRules),
      );
    },
    setWeapon: (weaponId: string) =>
      setSelection((current) =>
        equipWeapon(current, weaponId, catalog.weapons, catalog.artianRules),
      ),
    setCustomization: (customization: ArtianCustomization) =>
      setSelection((current) =>
        withWeaponCustomization(current, customization),
      ),
    setBonus: (kind: "setBonusId" | "groupBonusId", bonusId: string | null) =>
      setSelection((current) => ({ ...current, [kind]: bonusId })),
  };
};

export type ForgeWeaponController = ReturnType<typeof useForgeWeapon>;
