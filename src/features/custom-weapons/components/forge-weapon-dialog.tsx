import { Spinner } from "@/components/ui/spinner";
import { CountedTextField } from "@/components/form/counted-text-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Typography } from "@/components/ui/typography";
import { EditorWeaponCard } from "@/features/builds/components/equipment/editor-weapon-card";
import { HunterPanel } from "@/components/layout/hunter-panel";
import { WeaponStatusDetail } from "@/features/builds/components/status/weapon-status-detail";
import type { BonusOption } from "@/features/builds/components/equipment/weapon-bonus-row";
import type { ForgeWeaponController } from "../hooks/use-forge-weapon";
import { FORGE_NAME_LIMIT } from "../lib/forge-issue";

type ForgeWeaponDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  forge: ForgeWeaponController;
  setBonusOptions: BonusOption[];
  groupBonusOptions: BonusOption[];
};

/** Configure an Artian roll, preview its live stats, and save it under a name. */
export const ForgeWeaponDialog = ({
  open,
  onOpenChange,
  forge,
  setBonusOptions,
  groupBonusOptions,
}: ForgeWeaponDialogProps) => (
  <Dialog
    open={open}
    onOpenChange={(next) => {
      if (!forge.isSaving) onOpenChange(next);
    }}
  >
    <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-4xl">
      <DialogHeader>
        <DialogTitle className="font-display text-xl">
          Forge a weapon
        </DialogTitle>
        <DialogDescription>
          Configure an Artian or Gogma Artian roll and save it to your equipment
          box.
        </DialogDescription>
      </DialogHeader>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void forge.submit();
        }}
        className="min-w-0 space-y-4"
      >
        <CountedTextField
          id="custom-weapon-name"
          label="Saved weapon name"
          required
          value={forge.name}
          maxLength={FORGE_NAME_LIMIT}
          placeholder="e.g. Fire Focus GS"
          onChange={forge.setName}
        />
        <EditorWeaponCard
          row={forge.forgeRow}
          selection={forge.selection}
          setBonusOptions={setBonusOptions}
          groupBonusOptions={groupBonusOptions}
          onKindChange={forge.setKind}
          onSelect={forge.setWeapon}
          onCustomize={forge.setCustomization}
          onBonus={forge.setBonus}
        />
        {forge.row.weapon && (
          <HunterPanel className="p-4">
            <Typography as="h3" className="mb-3 text-sm font-semibold">
              Live weapon stats
            </Typography>
            <WeaponStatusDetail weapon={forge.row.weapon} />
          </HunterPanel>
        )}
        <div className="sticky bottom-0 -mx-6 -mb-6 flex flex-col-reverse items-stretch gap-2 border-t border-border bg-background px-6 py-4 sm:flex-row sm:items-center sm:justify-end">
          <Typography
            id="forge-weapon-issue"
            aria-live="polite"
            className="min-h-4 flex-1 text-xs text-muted-foreground"
          >
            {!forge.isSaving && forge.issue}
          </Typography>
          <Button
            type="button"
            variant="outline"
            disabled={forge.isSaving}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={forge.isSaving || Boolean(forge.issue)}
            aria-describedby={forge.issue ? "forge-weapon-issue" : undefined}
            className="font-semibold"
          >
            {forge.isSaving && <Spinner aria-hidden="true" />}
            {forge.isSaving ? "Saving weapon…" : "Save custom weapon"}
          </Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>
);
