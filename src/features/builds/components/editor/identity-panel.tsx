import { CountedTextField } from "@/components/form/counted-text-field";
import { Toggle } from "@/components/ui/toggle";
import { Typography } from "@/components/ui/typography";
import { Share2, Sparkles } from "lucide-react";
import { DRAFT_LIMITS } from "../../config";
import type { BuildEditorController } from "../../hooks/editor/use-build-editor";
import { HunterPanel } from "@/components/layout/hunter-panel";
import { PanelHeading } from "@/components/layout/panel-heading";

type IdentityPanelProps = {
  controller: BuildEditorController;
  nameInputRef: React.RefObject<HTMLInputElement | null>;
};

/** Step 1: the record's name, notes and whether it's shared. */
export const IdentityPanel = ({
  controller,
  nameInputRef,
}: IdentityPanelProps) => {
  const { draft, patchDraft, errors } = controller;

  return (
    <HunterPanel className="p-5">
      <PanelHeading icon={Sparkles} className="mb-4">
        1 · Record details
      </PanelHeading>

      <div className="grid gap-5 md:grid-cols-2">
        <CountedTextField
          id="build-name"
          label="Name"
          required
          inputRef={nameInputRef}
          value={draft.name}
          maxLength={DRAFT_LIMITS.name}
          placeholder="e.g. Scarlet Arkveld"
          error={errors.name}
          onChange={(name) => patchDraft({ name })}
        />
        <CountedTextField
          id="build-notes"
          label="Field notes"
          value={draft.description}
          maxLength={DRAFT_LIMITS.description}
          placeholder="e.g. Burst build for Arkveld"
          onChange={(description) => patchDraft({ description })}
        />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 md:col-span-2">
          <Toggle
            variant="outline"
            pressed={draft.isShared}
            onPressedChange={(isShared) => patchDraft({ isShared })}
            aria-describedby="build-share-help"
            className="gap-2 data-[state=on]:border-primary/50 data-[state=on]:bg-primary/15 data-[state=on]:text-primary"
          >
            <Share2 className="size-4" />
            Share in Gathering Hub
          </Toggle>
          <Typography
            id="build-share-help"
            as="span"
            className="text-xs text-muted-foreground"
          >
            {draft.isShared
              ? "Other hunters can find this loadout on the home page."
              : "Only you can see this loadout."}
          </Typography>
        </div>
      </div>
    </HunterPanel>
  );
};
