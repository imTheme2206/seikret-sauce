import { useTalismans } from "@/features/talismans/hooks/use-talismans";
import { useCustomWeapons } from "@/features/custom-weapons/hooks/use-custom-weapons";
import { toast } from "@/hooks/use-toast";
import { useBlocker, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { EMPTY_DRAFT } from "../../config";
import { snapshotFromDraft } from "../../lib/draft/draft";
import { newerBuild, openBuild } from "../../lib/draft/open-build";
import { buildErrorMessage, isRevisionConflict } from "../../lib/errors";
import { buildGearRows } from "../../lib/gear/gear-rows";
import { createHunterStatus } from "../../lib/status/hunter-status";
import {
  dropStrayBonuses,
  weaponProblem,
  withWeaponBonus,
  withWeaponCustomization,
} from "../../lib/weapon/weapon-selection";
import {
  equipInEditor,
  fittingSelection,
  openedRequirement,
  rememberFitting,
  withRequiredBonuses,
  type RequirementState,
} from "../../lib/weapon/weapon-requirement";
import { buildWeaponRow } from "../../lib/weapon/weapon-rows";
import {
  clearWorkingBuild,
  loadWorkingBuild,
  saveWorkingBuild,
} from "../../lib/draft/working-build";
import type {
  ArmorPosition,
  ArtianCustomization,
  BuildDraft,
  DecorationAssignment,
  PositionKey,
  SavedBuild,
  WeaponKind,
} from "../../types";
import { decodeTalismanValue, toCreateBody } from "../../lib/utils";
import { useBuildApi } from "../use-build-api";
import { validateDraft, type DraftErrors } from "../../lib/draft/draft-schema";

import { useCatalog } from "../use-catalog";
import { useSavedBuild } from "../use-saved-build";

export const useBuildEditor = (buildId?: string) => {
  const navigate = useNavigate();
  const catalog = useCatalog();
  const talismans = useTalismans();
  // A roll forged in another tab (the My Weapons link) shows up on return.
  const customWeapons = useCustomWeapons({ revalidateOnFocus: true });
  const existing = useSavedBuild(buildId);
  const { createBuild, replaceBuild } = useBuildApi();

  // A new build resumes the locally persisted Working Build; an existing one is hydrated from the server.
  const [draft, setDraft] = useState<BuildDraft>(() =>
    buildId ? EMPTY_DRAFT : loadWorkingBuild(),
  );
  // The bonus-only pair the Build was opened with; kept beside the draft, so it never dirties it.
  const [requirement, setRequirement] = useState(() =>
    openedRequirement(draft.composition.weapon),
  );
  // Weapon type picked in the UI. Only matters while no weapon is equipped (see `buildWeaponRow`).
  const [chosenWeaponKind, setChosenWeaponKind] = useState<WeaponKind | null>(
    null,
  );
  // The last saved (or freshly opened) draft; edits are "unsaved" until they match it again.
  const [baseline, setBaseline] = useState<BuildDraft>(EMPTY_DRAFT);
  // Errors stay hidden until the first save attempt, then track the draft live so they clear when fixed.
  const [showErrors, setShowErrors] = useState(false);
  // The Saved Build revision the draft was opened from, which a save replaces.
  const [opened, setOpened] = useState<{
    id: string;
    revision: number;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [hasRevisionConflict, setHasRevisionConflict] = useState(false);
  // Kept across retries of this logical create action; replaced only after success.
  const idempotencyKey = useRef(crypto.randomUUID());

  useEffect(() => {
    if (!buildId) saveWorkingBuild(draft);
  }, [buildId, draft]);

  const isOpened = Boolean(buildId) && opened?.id === buildId;
  const isDirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(baseline),
    [draft, baseline],
  );

  const hydrate = (build: SavedBuild) => {
    const next = openBuild(build, {
      armors: catalog.armors,
      decorations: catalog.decorations,
      weapons: catalog.weapons,
      bonuses: catalog.skillCatalog?.response.bonuses,
    });
    setDraft(next.draft);
    setBaseline(next.draft);
    setRequirement(next.requirement);
    setOpened({ id: next.id, revision: next.revision });
    // A conflict raised against the replaced revision no longer applies.
    setHasRevisionConflict(false);
  };

  useEffect(() => {
    if (
      existing.build &&
      !catalog.isLoading &&
      !catalog.error &&
      (opened?.id !== existing.build.id ||
        // A later revision replaces an untouched draft. Not while saving: our own
        // write reaches the cache before `opened` catches up.
        (!isDirty && !isSaving && existing.build.revision > opened.revision))
    ) {
      hydrate(existing.build);
    }
  }, [
    existing.build,
    opened,
    isDirty,
    isSaving,
    catalog.isLoading,
    catalog.error,
    catalog.armors,
    catalog.decorations,
    catalog.weapons,
    catalog.skillCatalog,
  ]);

  // Drafts and saved builds from before the Gogma-only bonus rule may pair bonuses with another weapon.
  useEffect(() => {
    const cleaned = dropStrayBonuses(draft.composition.weapon, catalog.weapons);
    if (cleaned === draft.composition.weapon) return;
    setDraft((current) => ({
      ...current,
      composition: {
        ...current.composition,
        weapon: dropStrayBonuses(current.composition.weapon, catalog.weapons),
      },
    }));
  }, [draft.composition.weapon, catalog.weapons]);

  useEffect(() => {
    // Once opened, a failed background refetch leaves the hunter's edits on screen.
    if (buildId && existing.error && !isOpened) {
      toast({
        variant: "destructive",
        title: "Could not open loadout",
        description: buildErrorMessage(
          existing.error,
          "The equipment record is unavailable.",
        ),
      });
    }
  }, [buildId, existing.error]);

  // ── Draft edits ───────────────────────────────────────────────────────────
  const patchDraft = (patch: Partial<Omit<BuildDraft, "composition">>) =>
    setDraft((current) => ({ ...current, ...patch }));

  const setArmor = (position: ArmorPosition, armorId: string) =>
    setDraft((current) => ({
      ...current,
      composition: {
        ...current.composition,
        [position]: armorId ? { armorId, decorations: [] } : null,
      },
    }));

  const setTalisman = (value: string) =>
    setDraft((current) => {
      const decoded = decodeTalismanValue(value);
      return {
        ...current,
        composition: {
          ...current.composition,
          talisman: decoded ? { ...decoded, decorations: [] } : null,
        },
      };
    });

  /** Empty `decorationId` clears the slot. */
  const assignDecoration = (
    position: PositionKey,
    assignment: DecorationAssignment,
  ) =>
    setDraft((current) => {
      const piece = current.composition[position];
      if (!piece) return current;
      const decorations = piece.decorations.filter(
        (item) => item.slotIndex !== assignment.slotIndex,
      );
      if (assignment.decorationId) decorations.push(assignment);
      return {
        ...current,
        composition: {
          ...current.composition,
          [position]: { ...piece, decorations },
        },
      };
    });

  /** Routes a row's `Select` change to the right setter. */
  const selectGear = (position: PositionKey, value: string) =>
    position === "talisman" ? setTalisman(value) : setArmor(position, value);

  /** Set (or clear, with `null`) the weapon's Set or Group Bonus, by id. */
  const setWeaponBonus = (
    kind: "setBonusId" | "groupBonusId",
    bonusId: string | null,
  ) =>
    setDraft((current) => ({
      ...current,
      composition: {
        ...current.composition,
        weapon: withWeaponBonus(current.composition.weapon, kind, bonusId),
      },
    }));

  /** Switching weapon type drops an equipped weapon of another type. */
  const setWeaponKind = (kind: WeaponKind) => {
    setChosenWeaponKind(kind);
    const equipped = catalog.weapons.find(
      (weapon) => weapon.id === draft.composition.weapon.weaponId,
    );
    if (equipped && equipped.kind !== kind) setWeapon("");
  };

  const rememberWeapon = () =>
    setRequirement((state) => rememberFitting(state, draft.composition.weapon));

  /** Empty `weaponId` unequips the weapon (see `equipInEditor` for what carries over). */
  const setWeapon = (weaponId: string) => {
    rememberWeapon();
    setDraft((current) => ({
      ...current,
      composition: {
        ...current.composition,
        weapon: equipInEditor(
          current.composition.weapon,
          weaponId,
          requirement.required,
          catalog.weapons,
          catalog.artianRules,
        ),
      },
    }));
  };

  /** Puts back the last selection that provided the requirement, jewels and all. */
  const undoWeapon = () => {
    const weapon = fittingSelection(requirement);
    if (!weapon) return;
    setDraft((current) => ({
      ...current,
      composition: { ...current.composition, weapon },
    }));
  };

  /** Move the requirement between active and removed, updating a weapon-less draft to match. */
  const swapRequirement = (next: Omit<RequirementState, "fitting">) => {
    // A weapon remembered before the swap is not something to undo back to.
    setRequirement({ ...next, fitting: null });
    setDraft((current) => ({
      ...current,
      composition: {
        ...current.composition,
        weapon: withRequiredBonuses(current.composition.weapon, next.required),
      },
    }));
  };

  const removeRequirement = () => {
    if (requirement.required) {
      swapRequirement({ required: null, removed: requirement.required });
    }
  };

  const restoreRequirement = () => {
    if (requirement.removed) {
      swapRequirement({ required: requirement.removed, removed: null });
    }
  };

  /** Copy a saved Artian roll into this build as a snapshot. */
  const setSavedWeapon = (savedWeaponId: string) => {
    const saved = customWeapons.weapons.find(
      (weapon) => weapon.id === savedWeaponId,
    );
    if (!saved) return;
    rememberWeapon();
    const base = catalog.weapons.find((weapon) => weapon.id === saved.weaponId);
    if (base) setChosenWeaponKind(base.kind);
    setDraft((current) => ({
      ...current,
      composition: {
        ...current.composition,
        weapon: {
          weaponId: saved.weaponId,
          decorations: [],
          setBonusId: saved.setBonusId,
          groupBonusId: saved.groupBonusId,
          customization: saved.customization,
        },
      },
    }));
  };

  /** Replace the Artian / Gogma Artian configuration of the equipped weapon. */
  const setWeaponCustomization = (customization: ArtianCustomization) =>
    setDraft((current) => ({
      ...current,
      composition: {
        ...current.composition,
        weapon: withWeaponCustomization(
          current.composition.weapon,
          customization,
        ),
      },
    }));

  /** Empty `decorationId` clears the weapon slot. */
  const assignWeaponDecoration = (assignment: DecorationAssignment) =>
    setDraft((current) => {
      const { weapon } = current.composition;
      if (!weapon.weaponId) return current;
      const decorations = weapon.decorations.filter(
        (item) => item.slotIndex !== assignment.slotIndex,
      );
      if (assignment.decorationId) decorations.push(assignment);
      return {
        ...current,
        composition: {
          ...current.composition,
          weapon: { ...weapon, decorations },
        },
      };
    });

  // A weapon can carry any Set or Group Skill; the shared catalog owns grouping.
  const bonusOptions = catalog.skillCatalog?.bonuses ?? { set: [], group: [] };

  // ── Derived view data ─────────────────────────────────────────────────────
  const snapshot = useMemo(
    () =>
      snapshotFromDraft(
        draft,
        catalog.armors,
        catalog.decorations,
        catalog.skillCatalog?.response,
        talismans.talismans,
        catalog.weapons,
        catalog.artianRules,
      ),
    [
      draft,
      catalog.armors,
      catalog.decorations,
      catalog.skillCatalog,
      talismans.talismans,
      catalog.weapons,
      catalog.artianRules,
    ],
  );

  const rows = useMemo(
    () =>
      buildGearRows(
        draft,
        catalog.armors,
        catalog.decorations,
        talismans.talismans,
        catalog.skillCatalog?.response,
      ),
    [
      draft,
      catalog.armors,
      catalog.decorations,
      catalog.skillCatalog,
      talismans.talismans,
    ],
  );

  const weaponRow = useMemo(
    () =>
      buildWeaponRow(
        draft,
        catalog.weapons,
        chosenWeaponKind,
        catalog.decorations,
        catalog.artianRules,
      ),
    [
      draft,
      catalog.weapons,
      chosenWeaponKind,
      catalog.decorations,
      catalog.artianRules,
    ],
  );

  const hunterStatus = useMemo(
    () => createHunterStatus(snapshot, catalog.skillCatalog),
    [snapshot, catalog.skillCatalog],
  );

  // ── Dirty state & leave guard ─────────────────────────────────────────────
  const errors = showErrors ? validateDraft(draft) : {};

  // Read through refs: a successful save navigates before React re-renders.
  const isDirtyRef = useRef(isDirty);
  isDirtyRef.current = isDirty;
  const isLeavingAfterSave = useRef(false);
  const leaveGuard = useBlocker({
    shouldBlockFn: () => isDirtyRef.current && !isLeavingAfterSave.current,
    enableBeforeUnload: () => isDirtyRef.current,
    withResolver: true,
  });

  // ── Save ──────────────────────────────────────────────────────────────────
  const findWeaponProblem = (): string | null =>
    weaponProblem(weaponRow.artian, draft.composition.weapon);

  /** Resolves to the first invalid field, if any, so the page can move focus to it. */
  const save = async (): Promise<keyof DraftErrors | null> => {
    // A saved Build can only be replaced once its own revision is in the draft.
    if (isSaving || (buildId && !isOpened)) return null;
    const validation = validateDraft(draft);
    if (validation.name || validation.equipment) {
      setShowErrors(true);
      setMessage(null);
      return validation.name ? "name" : "equipment";
    }

    const weaponProblem = findWeaponProblem();
    if (weaponProblem) {
      setMessage(weaponProblem);
      toast({
        variant: "destructive",
        title: "Check the weapon",
        description: weaponProblem,
      });
      return null;
    }

    setIsSaving(true);
    setMessage(null);
    try {
      const saved = buildId
        ? await replaceBuild(buildId, opened!.revision, toCreateBody(draft))
        : await createBuild(toCreateBody(draft), idempotencyKey.current);
      if (buildId) setOpened({ id: buildId, revision: saved.revision });
      idempotencyKey.current = crypto.randomUUID();
      isLeavingAfterSave.current = true;
      setBaseline(draft);
      if (!buildId) clearWorkingBuild();
      toast({
        variant: "success",
        title: buildId ? "Loadout updated" : "Loadout forged",
        description: `${draft.name.trim()} was saved to your equipment box.`,
      });
      await navigate({ to: "/b/$buildId", params: { buildId: saved.id } });
    } catch (error) {
      if (isRevisionConflict(error)) {
        // The conflict dialog explains the choice; a toast on top would repeat it.
        setHasRevisionConflict(true);
        return null;
      }
      const errorMessage = buildErrorMessage(
        error,
        "The forge could not save this loadout.",
      );
      setMessage(errorMessage);
      toast({
        variant: "destructive",
        title: "Could not save loadout",
        description: errorMessage,
      });
    } finally {
      setIsSaving(false);
    }
    return null;
  };

  const reloadNewest = async () => {
    if (!opened) return;
    setHasRevisionConflict(false);
    // Nothing is replaced until a newer revision is actually in hand.
    const newest = newerBuild(
      await existing.reload().catch(() => undefined),
      opened.revision,
    );
    if (!newest) {
      const failure =
        "Couldn't load the newest revision. Your edits are still here.";
      setMessage(failure);
      toast({
        variant: "destructive",
        title: "Newest revision not loaded",
        description: failure,
      });
      return;
    }
    hydrate(newest);
    const conflictMessage =
      "Loaded the newest revision. Review it before saving again.";
    setMessage(conflictMessage);
    toast({
      title: "Newest revision loaded",
      description: conflictMessage,
    });
  };

  return {
    isEditing: Boolean(buildId),
    draft,
    rows,
    weaponRow,
    hunterStatus,
    message,
    errors,
    isDirty,
    leaveGuard,
    hasRevisionConflict,
    isSaving,
    isLoadingCatalog: catalog.isLoading,
    isLoadingBuild:
      Boolean(buildId) &&
      !isOpened &&
      !existing.error &&
      !catalog.error &&
      (existing.isLoading || catalog.isLoading || Boolean(existing.build)),
    loadError: buildId && !isOpened ? (existing.error ?? catalog.error) : null,
    bonusOptions,
    savedWeapons: customWeapons.weapons,
    isLoadingSavedWeapons: customWeapons.isLoading,
    savedWeaponsError: customWeapons.error,
    retrySavedWeapons: customWeapons.retry,
    isSignedIn: customWeapons.isSignedIn,
    isAuthLoading: customWeapons.isAuthLoading,
    isValidatingSavedWeapons: customWeapons.isValidating,
    catalogError: catalog.error,
    requirement,
    removeRequirement,
    restoreRequirement,
    excludedWeaponIds: catalog.weapons
      .filter((weapon) => weapon.artian)
      .map((weapon) => weapon.id),
    weaponCatalog: catalog.weapons,
    artianRules: catalog.artianRules,
    patchDraft,
    selectGear,
    assignDecoration,
    setWeaponBonus,
    setWeaponKind,
    setWeapon,
    setSavedWeapon,
    undoWeapon,
    setWeaponCustomization,
    assignWeaponDecoration,
    setHasRevisionConflict,
    reloadNewest,
    save,
  };
};

export type BuildEditorController = ReturnType<typeof useBuildEditor>;
