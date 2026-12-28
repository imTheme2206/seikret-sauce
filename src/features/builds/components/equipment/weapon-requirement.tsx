import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import { TriangleAlert } from "lucide-react";
import { weaponKindConfig } from "../../config";
import type { BuildEditorController } from "../../hooks/editor/use-build-editor";
import {
  missingBonuses,
  savedMatchStatus,
  savedWeaponsProviding,
  type BonusKey,
  type BonusRequirement,
} from "../../lib/weapon/weapon-requirement";
import { GearSkillLine } from "../gear/gear-skill-line";
import { WeaponKindImage } from "../gear/weapon-kind-image";

type WeaponRequirementProps = {
  controller: Pick<
    BuildEditorController,
    | "draft"
    | "requirement"
    | "bonusOptions"
    | "savedWeapons"
    | "weaponCatalog"
    | "isSignedIn"
    | "isAuthLoading"
    | "isLoadingSavedWeapons"
    | "isLoadingCatalog"
    | "isValidatingSavedWeapons"
    | "savedWeaponsError"
    | "catalogError"
    | "retrySavedWeapons"
    | "undoWeapon"
    | "setSavedWeapon"
    | "removeRequirement"
    | "restoreRequirement"
  >;
  /** Name of the equipped weapon or saved roll, once the catalog knows it. */
  weaponName?: string;
};

const requiredBonuses = (
  required: BonusRequirement,
  options: BuildEditorController["bonusOptions"],
  keys: BonusKey[] = ["setBonusId", "groupBonusId"],
) =>
  keys.flatMap((key) => {
    const id = required[key];
    if (!id) return [];
    const kind: "set" | "group" = key === "setBonusId" ? "set" : "group";
    const name =
      options[kind].find((bonus) => bonus.id === id)?.name ??
      `Unknown ${kind} bonus`;
    return [{ name, kind }];
  });

/**
 * These buttons disappear once used. Focus moves to the block itself, which
 * stays, so it doesn't fall to the page body.
 */
const keepingFocus =
  (action: () => void) => (event: React.MouseEvent<HTMLElement>) => {
    const block = event.currentTarget.closest<HTMLElement>(
      "[data-weapon-requirement]",
    );
    action();
    block?.focus({ preventScroll: true });
  };

/** The saved rolls that provide the requirement, or why none can be listed. */
const SavedMatches = ({
  controller,
  required,
}: Pick<WeaponRequirementProps, "controller"> & {
  required: BonusRequirement;
}) => {
  const bonuses = requiredBonuses(required, controller.bonusOptions);
  const matches = savedWeaponsProviding(
    required,
    controller.savedWeapons,
    controller.weaponCatalog,
  );
  const status = savedMatchStatus({
    matchCount: matches.length,
    isAuthLoading: controller.isAuthLoading,
    isSignedIn: controller.isSignedIn,
    isLoading: controller.isLoadingSavedWeapons || controller.isLoadingCatalog,
    isValidating: controller.isValidatingSavedWeapons,
    hasError: Boolean(controller.savedWeaponsError || controller.catalogError),
  });
  const text = "text-xs leading-relaxed text-muted-foreground";

  if (status === "signed-out") {
    return (
      <Typography className={text}>
        Sign in with Discord to check your saved weapons.
      </Typography>
    );
  }
  if (status === "loading") {
    return (
      <Typography className={text}>Checking your saved weapons…</Typography>
    );
  }
  if (status === "error") {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Typography className={text}>
          Couldn&apos;t check your saved weapons.
        </Typography>
        {controller.savedWeaponsError && (
          <Button
            type="button"
            variant="outline"
            className="h-10"
            onClick={keepingFocus(controller.retrySavedWeapons)}
          >
            Try again
          </Button>
        )}
      </div>
    );
  }
  if (status === "none") {
    return (
      <Typography className={text}>
        {bonuses.length > 1
          ? "None of your saved weapons has both."
          : `None of your saved weapons has ${bonuses[0]!.name}.`}{" "}
        {/* A new tab keeps the unsaved edits here. */}
        <a
          href="/custom-weapons"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block py-2 font-medium text-primary underline-offset-4 hover:underline"
        >
          Open My Weapons<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </Typography>
    );
  }

  return (
    <div className="space-y-1.5">
      <Typography className={text}>
        {bonuses.length > 1
          ? "Your saved weapons with both"
          : "Your saved weapons with it"}
      </Typography>
      <ul className="max-h-60 divide-y divide-border overflow-y-auto rounded-sm border border-border">
        {matches.map(({ saved, base }) => {
          const kind = weaponKindConfig(base.kind).label;
          return (
            <li key={saved.id} className="flex items-center gap-3 p-2">
              <WeaponKindImage kind={base.kind} className="size-6 shrink-0" />
              <div className="min-w-0 flex-1">
                <Typography className="text-sm font-medium [overflow-wrap:anywhere]">
                  {saved.name}
                </Typography>
                <Typography className="text-xs text-muted-foreground [overflow-wrap:anywhere]">
                  {kind} · {base.name}
                </Typography>
              </div>
              <Button
                type="button"
                variant="outline"
                className="h-10"
                aria-label={`Equip ${saved.name}, ${kind}`}
                onClick={keepingFocus(() =>
                  controller.setSavedWeapon(saved.id),
                )}
              >
                Equip
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/**
 * The weapon card's top block while a Build has a bonus requirement: what it
 * needs, the saved rolls that provide it, and notices with Undo when an equip or
 * removal would lose it. Its live region stays mounted so changes are announced.
 */
export const WeaponRequirement = ({
  controller,
  weaponName = "This weapon",
}: WeaponRequirementProps) => {
  const { required, removed } = controller.requirement;
  if (!required && !removed) return null;

  const selection = controller.draft.composition.weapon;
  const equipped = Boolean(selection.weaponId);
  const missing =
    required && equipped
      ? requiredBonuses(
          required,
          controller.bonusOptions,
          missingBonuses(required, selection),
        )
      : [];
  const bonuses = required
    ? requiredBonuses(required, controller.bonusOptions)
    : [];

  const notice =
    missing.length > 0
      ? {
          text: `${weaponName} can't provide ${missing.map((bonus) => bonus.name).join(" or ")}. Skills that count on ${missing.length > 1 ? "them" : "it"} may turn off. Saving with this weapon removes the requirement.`,
          undoLabel: `Undo equipping ${weaponName}`,
          undo: controller.undoWeapon,
        }
      : removed
        ? {
            text: "Requirement removed.",
            undoLabel: "Undo removing the requirement",
            undo: controller.restoreRequirement,
          }
        : null;
  const needsWeapon = Boolean(required) && !equipped;
  // Read out only: a weapon that fits needs no visible notice.
  const fits =
    required && equipped && missing.length === 0
      ? `${weaponName} provides ${bonuses.length > 1 ? "both bonuses" : bonuses[0]!.name}.`
      : null;

  return (
    <div
      data-weapon-requirement
      role="group"
      aria-label="Weapon requirement"
      tabIndex={-1}
      className={cn(
        // The top line shows keyboard focus even while nothing else is visible.
        "outline-none focus-visible:border-t-2 focus-visible:border-t-ring",
        (notice || needsWeapon) && "border-b border-border",
      )}
    >
      <div
        className={cn(
          notice && "flex flex-wrap items-center gap-3 px-4 py-3",
          missing.length > 0 && "bg-warning/10",
        )}
      >
        {missing.length > 0 && (
          <TriangleAlert
            className="size-4 shrink-0 text-warning"
            aria-hidden="true"
          />
        )}
        <Typography
          role="status"
          className={cn(
            "min-w-0 text-sm leading-relaxed [overflow-wrap:anywhere]",
            notice && "flex-1 basis-48",
            fits && "sr-only",
          )}
        >
          {notice?.text ?? fits}
        </Typography>
        {notice && (
          <Button
            type="button"
            variant="outline"
            className="h-10"
            aria-label={notice.undoLabel}
            onClick={keepingFocus(notice.undo)}
          >
            Undo
          </Button>
        )}
      </div>

      {needsWeapon && (
        <div className="space-y-3 p-4">
          <div className="space-y-2">
            <Typography as="h3" className="text-sm font-semibold">
              Needs a Gogma Artian weapon
            </Typography>
            <GearSkillLine skills={[]} bonuses={bonuses} stacked />
            <Typography className="text-xs leading-relaxed text-muted-foreground">
              {bonuses.length > 1
                ? "This loadout counts one piece of each."
                : "This loadout counts one piece of it."}
            </Typography>
          </div>
          <SavedMatches controller={controller} required={required!} />
          <Button
            type="button"
            variant="ghost"
            className="h-10 px-2 text-muted-foreground"
            onClick={keepingFocus(controller.removeRequirement)}
          >
            Remove requirement
          </Button>
        </div>
      )}
    </div>
  );
};
