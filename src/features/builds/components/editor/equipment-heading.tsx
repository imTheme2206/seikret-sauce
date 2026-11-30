import { SectionHeader } from "@/components/layout/section-header";
import { CircleAlert, ListChecks } from "lucide-react";
import { cn } from "@/lib/utils";
import { POSITION_KEYS } from "../../config";
import type { BuildEditorController } from "../../hooks/editor/use-build-editor";
import { equippedCount } from "./equipped-count";

type EquipmentHeadingProps = {
  controller: BuildEditorController;
  errorRef: React.RefObject<HTMLParagraphElement | null>;
};

/** Step 2 heading, with the equipped tally and the "equip something" error. */
export const EquipmentHeading = ({
  controller,
  errorRef,
}: EquipmentHeadingProps) => {
  const count = equippedCount(controller.rows);
  const error = controller.errors.equipment;

  return (
    <SectionHeader
      id="equipment-heading"
      icon={ListChecks}
      eyebrow="2 · Equipment"
      title={
        <>
          Choose each piece{" "}
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        </>
      }
      meta={
        <span className={cn(count > 0 && "text-primary")}>
          {count}/{POSITION_KEYS.length} equipped
        </span>
      }
      className="mb-3 pb-3"
    >
      {error && (
        // Raw <p>: Typography doesn't forward refs, and the page focuses this on a failed save.
        <p
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          className="mt-1 flex items-center gap-1.5 text-xs text-destructive outline-none"
        >
          <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </SectionHeader>
  );
};
