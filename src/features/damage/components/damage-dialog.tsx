import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { CatalogWeaponLike } from "@/features/damage";
import { useHuntTarget, useSelectedTarget } from "@/features/monsters";
import { MonsterPicker } from "@/features/monsters/components/monster-picker";
import { useMonsterBrowser } from "@/features/monsters/hooks/use-monster-browser";
import { Calculator } from "lucide-react";
import { useState } from "react";
import type { HunterStatusSkill } from "@/features/builds/lib/status/hunter-status";
import {
  useDamageSettings,
  type DamageSettings,
} from "../hooks/use-damage-settings";
import { useEfrTarget } from "../hooks/use-efr-target";
import { dialogTargetState } from "../lib/dialog-target-state";
import { EfrPanelView } from "./efr-panel";

type DamageDialogProps = {
  /** Effective weapon stats; `null` shows "equip a weapon" inside the dialog. */
  weapon: CatalogWeaponLike | null;
  skills: HunterStatusSkill[];
  /** What is being simulated, e.g. the build or saved weapon's name. */
  subject: string;
  /** Extra context under the title, e.g. "Weapon only, no armor skills". */
  note?: string;
  /** Icon-only trigger for dense card headers. */
  iconOnly?: boolean;
  /** Custom trigger element, e.g. the live EFR line; replaces the button. */
  trigger?: React.ReactElement;
  /** Settings shared with something outside the dialog; owned here when omitted. */
  settings?: DamageSettings;
  className?: string;
};

type BodyProps = Pick<DamageDialogProps, "weapon" | "skills"> & {
  settings: DamageSettings;
};

/** Mounted only while open, so the target catalogue is fetched on demand. */
const DamageDialogBody = ({ weapon, skills, settings }: BodyProps) => {
  const {
    target: stored,
    selectMonster,
    selectPart,
    selectQuest,
  } = useHuntTarget();
  const browser = useMonsterBrowser(stored?.monsterId ?? null);
  const target = useEfrTarget();
  const selected = useSelectedTarget();
  const { list } = browser;
  const state = dialogTargetState({
    storedId: stored?.monsterId ?? null,
    list,
    selected,
  });

  return (
    <EfrPanelView
      weapon={weapon}
      skills={skills}
      target={target}
      picker={
        <MonsterPicker
          monsters={state.monsters}
          value={stored?.monsterId ?? null}
          isLoading={list.isLoading}
          onChange={selectMonster}
        />
      }
      isLoadingTarget={state.isLoading}
      targetError={state.isError}
      onSelectPart={selectPart}
      onSelectQuest={selectQuest}
      uptimes={settings.uptimes}
      onUptime={settings.setUptime}
      sharpness={settings.sharpness}
      onSharpness={settings.setSharpness}
    />
  );
};

/**
 * "Simulate damage" for any weapon + skill set: opens the effective damage
 * calculator against the remembered target. Uptime and sharpness tweaks
 * survive closing and reopening the dialog.
 */
export const DamageDialog = ({
  weapon,
  skills,
  subject,
  note,
  iconOnly = false,
  trigger,
  settings,
  className,
}: DamageDialogProps) => {
  const ownSettings = useDamageSettings();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button
            type="button"
            variant={iconOnly ? "ghost" : "outline"}
            size={iconOnly ? "icon" : "sm"}
            aria-label={iconOnly ? `Simulate damage for ${subject}` : undefined}
            title={iconOnly ? "Simulate damage" : undefined}
            className={
              iconOnly
                ? "text-muted-foreground hover:text-foreground"
                : className
            }
          >
            <Calculator className="size-4" />
            {!iconOnly && "Simulate damage"}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto p-4 sm:max-w-[min(56rem,calc(100%-2rem))] sm:p-6">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            Damage simulation
          </DialogTitle>
          {/* A build name can be one long unbroken word. */}
          <DialogDescription className="[overflow-wrap:anywhere]">
            {subject}
            {note ? ` · ${note}` : ""}
          </DialogDescription>
        </DialogHeader>
        {open && (
          <DamageDialogBody
            weapon={weapon}
            skills={skills}
            settings={settings ?? ownSettings}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
