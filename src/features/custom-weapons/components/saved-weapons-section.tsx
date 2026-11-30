import { ConfirmDeleteDialog } from "@/components/feedback/confirm-delete-dialog";
import { EmptyState } from "@/components/feedback/empty-state";
import { SectionHeader } from "@/components/layout/section-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { useWeaponCatalog } from "@/features/builds/hooks/use-catalog";
import { useConfirmedDelete } from "@/hooks/use-confirmed-delete";
import { Boxes, CircleAlert, Plus, Swords } from "lucide-react";
import type { UseCustomWeapons } from "../hooks/use-custom-weapons";
import { MAX_CUSTOM_WEAPONS_PER_USER, type CustomWeapon } from "../types";
import { SavedWeaponCard } from "./saved-weapon-card";

type SavedWeaponsSectionProps = {
  catalog: ReturnType<typeof useWeaponCatalog>;
  saved: UseCustomWeapons;
  canForge: boolean;
  onForge: () => void;
};

const GRID = "grid gap-4 lg:grid-cols-2";

/** The hunter's weapon box: count, forge action, and one card per saved roll. */
export const SavedWeaponsSection = ({
  catalog,
  saved,
  canForge,
  onForge,
}: SavedWeaponsSectionProps) => {
  const deletion = useConfirmedDelete<CustomWeapon>({
    remove: saved.remove,
    noun: "weapon",
    place: "your weapon box",
  });
  const isLoading = catalog.isLoading || saved.isLoading;
  const isFull = saved.weapons.length >= MAX_CUSTOM_WEAPONS_PER_USER;

  const content = (() => {
    if (isLoading) {
      return (
        <div className={GRID} aria-busy="true">
          <Skeleton className="h-72 rounded-sm" />
          <Skeleton className="h-72 rounded-sm" />
        </div>
      );
    }
    if (catalog.error) {
      return (
        <EmptyState
          icon={CircleAlert}
          tone="error"
          title="Could not load the weapon catalog"
          description={catalog.error.message}
          compact
        />
      );
    }
    if (saved.error) {
      return (
        <EmptyState
          icon={CircleAlert}
          tone="error"
          title="Could not load saved weapons"
          description={saved.error.message}
          compact
          action={
            <Button variant="outline" onClick={saved.retry}>
              Try again
            </Button>
          }
        />
      );
    }
    if (saved.weapons.length === 0) {
      return (
        <EmptyState
          icon={Swords}
          title="No custom weapons yet"
          description="Forge an Artian or Gogma Artian roll. It will then be available in the build editor."
          compact
          action={
            <Button onClick={onForge}>
              <Plus className="size-4" />
              Forge your first weapon
            </Button>
          }
        />
      );
    }
    return (
      <div className={GRID}>
        {saved.weapons.map((weapon) => (
          <SavedWeaponCard
            key={weapon.id}
            savedWeapon={weapon}
            base={catalog.weapons.find(
              (candidate) => candidate.id === weapon.weaponId,
            )}
            rules={catalog.artianRules}
            skills={catalog.skillCatalog}
            isDeleting={deletion.deletingId === weapon.id}
            onDelete={() => deletion.request(weapon)}
          />
        ))}
      </div>
    );
  })();

  return (
    <section aria-labelledby="saved-weapons-heading">
      <SectionHeader
        id="saved-weapons-heading"
        icon={Boxes}
        eyebrow="Equipment box"
        title="Saved weapons"
        meta={
          isFull
            ? "Box full. Delete a weapon to make room."
            : `${saved.weapons.length} of ${MAX_CUSTOM_WEAPONS_PER_USER} used`
        }
        action={
          <Button disabled={!canForge} onClick={onForge}>
            <Plus className="size-4" />
            Forge weapon
          </Button>
        }
      />
      {content}
      <ConfirmDeleteDialog
        name={deletion.pending?.name ?? null}
        description="This permanently removes the roll from your weapon box. Builds that already use it keep their own snapshot."
        confirmLabel="Delete weapon"
        isDeleting={deletion.isDeleting}
        onConfirm={() => void deletion.confirm()}
        onCancel={deletion.cancel}
      />
    </section>
  );
};
