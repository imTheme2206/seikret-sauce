import { ConfirmDeleteDialog } from "@/components/feedback/confirm-delete-dialog";
import { EmptyState } from "@/components/feedback/empty-state";
import { SectionHeader } from "@/components/layout/section-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { SkillCatalog } from "@/features/skills/skill-catalog";
import { useConfirmedDelete } from "@/hooks/use-confirmed-delete";
import { Boxes, Sparkles, TriangleAlert } from "lucide-react";
import type { UseTalismans } from "../hooks/use-talismans";
import { MAX_TALISMANS_PER_USER, type CustomTalisman } from "../types";
import { TalismanCard } from "./talisman-card";

type SavedTalismansSectionProps = {
  talismans: UseTalismans;
  catalog: SkillCatalog | undefined;
};

const GRID = "grid gap-3 sm:grid-cols-2 xl:grid-cols-3";

/** The hunter's talisman box: count and one card per saved talisman. */
export const SavedTalismansSection = ({
  talismans,
  catalog,
}: SavedTalismansSectionProps) => {
  const deletion = useConfirmedDelete<CustomTalisman>({
    remove: talismans.remove,
    noun: "talisman",
    place: "your equipment box",
  });
  const { talismans: items, isLoading, error, retry } = talismans;

  const content = (() => {
    if (isLoading) {
      return (
        <div className={GRID} aria-busy="true">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-44 rounded-sm" />
          ))}
        </div>
      );
    }
    if (error) {
      return (
        <EmptyState
          icon={TriangleAlert}
          tone="error"
          title="Could not load your talismans"
          description={error.message || "Failed to load talismans."}
          compact
          action={
            <Button variant="outline" onClick={retry}>
              Try again
            </Button>
          }
        />
      );
    }
    if (items.length === 0) {
      return (
        <EmptyState
          icon={Sparkles}
          title="No custom talismans yet"
          description="Use the forge to copy a talisman you own. It will then be available in the set builder."
          compact
        />
      );
    }
    return (
      <div className={GRID}>
        {items.map((talisman) => (
          <TalismanCard
            key={talisman.id}
            talisman={talisman}
            skillMetaById={catalog?.byId}
            isDeleting={deletion.deletingId === talisman.id}
            onDelete={() => deletion.request(talisman)}
          />
        ))}
      </div>
    );
  })();

  return (
    <section aria-labelledby="saved-talismans-heading" className="min-w-0">
      <SectionHeader
        id="saved-talismans-heading"
        icon={Boxes}
        eyebrow="Equipment box"
        title="Saved talismans"
        meta={`${items.length} of ${MAX_TALISMANS_PER_USER} used`}
      />
      {content}
      <ConfirmDeleteDialog
        name={deletion.pending?.name ?? null}
        description="This permanently removes the talisman from your equipment box and can't be undone. Saved loadouts that use it will show it as missing."
        confirmLabel="Delete talisman"
        isDeleting={deletion.isDeleting}
        onConfirm={() => void deletion.confirm()}
        onCancel={deletion.cancel}
      />
    </section>
  );
};
