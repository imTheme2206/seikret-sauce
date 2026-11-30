import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Spinner } from "@/components/ui/spinner";
import { FormAlert } from "@/components/form/form-alert";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import { Save } from "lucide-react";
import type { BuildEditorController } from "../../hooks/editor/use-build-editor";
import { POSITION_KEYS } from "../../config";
import { HunterPanel } from "@/components/layout/hunter-panel";
import { PanelHeading } from "@/components/layout/panel-heading";
import { equippedCount } from "./equipped-count";

type SaveControlsProps = {
  controller: BuildEditorController;
  onSave: () => Promise<void>;
};

const SaveButton = ({
  controller,
  onSave,
  className,
}: SaveControlsProps & { className?: string }) => (
  <Button
    onClick={() => void onSave()}
    aria-keyshortcuts="Meta+S Control+S"
    disabled={controller.isSaving || controller.isLoadingCatalog}
    className={cn("h-10 font-semibold", className)}
  >
    {controller.isSaving ? (
      <Spinner aria-hidden="true" />
    ) : (
      <Save className="size-4" />
    )}
    {controller.isSaving
      ? "Saving…"
      : controller.isEditing
        ? "Save revision"
        : "Save loadout"}
  </Button>
);

/** "Unsaved changes" / "All changes saved" line shared by the desktop panel and mobile bar. */
const SaveStateLine = ({
  controller,
}: {
  controller: BuildEditorController;
}) =>
  controller.isDirty ? (
    <Typography
      as="span"
      className="flex items-center gap-1.5 text-xs font-medium text-warning"
    >
      <span className="size-1.5 rotate-45 bg-warning" aria-hidden="true" />
      Unsaved changes
    </Typography>
  ) : (
    <Typography as="span" className="text-xs text-muted-foreground">
      {controller.isEditing ? "No unsaved changes" : "Nothing to save yet"}
    </Typography>
  );

/** Desktop sidebar: what saving needs, progress toward it, and the save action. */
export const SavePanel = ({ controller, onSave }: SaveControlsProps) => (
  <HunterPanel className="frame-corners p-5">
    <PanelHeading icon={Save} className="mb-2">
      Save equipment record
    </PanelHeading>
    <Typography
      as="h2"
      className="font-display text-lg font-semibold tracking-wide"
    >
      {controller.isEditing ? "Commit this revision" : "Ready to forge?"}
    </Typography>
    <Typography className="mt-1 text-xs leading-relaxed text-muted-foreground">
      A name and at least one equipped piece are required.
    </Typography>
    <div className="mt-4 flex items-center justify-between border-y border-border py-3">
      <Typography as="span" className="text-xs text-muted-foreground">
        Equipment
      </Typography>
      <Typography
        as="span"
        className="text-xs font-semibold tabular-nums text-primary"
      >
        {equippedCount(controller.rows)}/{POSITION_KEYS.length} equipped
      </Typography>
    </div>
    <SaveButton
      controller={controller}
      onSave={onSave}
      className="mt-4 w-full"
    />
    <div
      className="mt-3 flex items-center justify-between gap-2"
      aria-live="polite"
    >
      <SaveStateLine controller={controller} />
      <KbdGroup aria-hidden="true">
        <Kbd>⌘S</Kbd>
        <Kbd>Ctrl+S</Kbd>
      </KbdGroup>
    </div>
    {controller.message && (
      <FormAlert className="mt-3">{controller.message}</FormAlert>
    )}
  </HunterPanel>
);

/** Mobile: a fixed bottom bar so saving is always one tap away. */
export const MobileSaveBar = ({ controller, onSave }: SaveControlsProps) => (
  <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:hidden">
    {controller.message && (
      <FormAlert className="mb-2">{controller.message}</FormAlert>
    )}
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1" aria-live="polite">
        <SaveStateLine controller={controller} />
      </div>
      <SaveButton controller={controller} onSave={onSave} />
    </div>
  </div>
);
