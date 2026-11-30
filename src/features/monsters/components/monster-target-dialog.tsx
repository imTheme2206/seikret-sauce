import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Crosshair } from "lucide-react";
import { useEffect, useState } from "react";
import { useHuntTarget } from "../hooks/use-hunt-target";
import { useMonsterBrowser } from "../hooks/use-monster-browser";
import { MonsterBrowser } from "./monster-browser";

const COPY = {
  emptyTitle: "Choose a monster",
  emptyDescription:
    "Select a monster above to review its weaknesses and choose a part.",
  hitzoneDescription:
    "Choose a part to use its damage multipliers in the build.",
};

/** Monster catalogue picker that keeps target selection inside the build flow. */
export const MonsterTargetDialog = () => {
  const [open, setOpen] = useState(false);
  const [selectedMonsterId, setSelectedMonsterId] = useState<string | null>(
    null,
  );
  const { target, selectMonster, selectPart } = useHuntTarget();
  const browser = useMonsterBrowser(selectedMonsterId);

  // Browsing is a draft: the stored target only changes once a part is chosen.
  useEffect(() => {
    if (open) setSelectedMonsterId(target?.monsterId ?? null);
  }, [open, target?.monsterId]);

  const commitPart = (partId: string | null) => {
    if (!partId || !browser.monsterId) return;
    selectMonster(browser.monsterId);
    selectPart(partId);
    setOpen(false);
  };

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Crosshair className="size-4" />
        {target?.partId ? "Change target" : "Choose target"}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex max-h-[90vh] w-[calc(100%-2rem)] max-w-6xl flex-col gap-5 overflow-hidden p-5 sm:p-6">
          <DialogHeader className="shrink-0">
            <DialogTitle className="font-display">Choose a target</DialogTitle>
            <DialogDescription>
              Pick a monster and one of its parts to calculate effective damage.
            </DialogDescription>
          </DialogHeader>
          <div className="min-h-0 overflow-y-auto pr-1">
            <MonsterBrowser
              state={browser}
              onMonsterChange={setSelectedMonsterId}
              selectedPartId={
                target?.monsterId === browser.monsterId
                  ? (target?.partId ?? null)
                  : null
              }
              onSelectPart={commitPart}
              copy={COPY}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
