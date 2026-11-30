import { CommandItem } from "@/components/ui/command";
import { Check } from "lucide-react";
import type { GearOption } from "@/features/builds/types";
import { GearSkillLine } from "../../gear/gear-skill-line";
import { SlotPips } from "@/components/gear/slot-pips";

type GearPickerOptionProps = {
  option: GearOption;
  isSelected: boolean;
  icon: React.ReactNode;
  onSelect: () => void;
};

/** One result in the item search: glyph, name, stat summary, skills and slots. */
export const GearPickerOption = ({
  option,
  isSelected,
  icon,
  onSelect,
}: GearPickerOptionProps) => (
  <CommandItem
    value={option.id}
    keywords={[option.name, ...(option.keywords ?? [])]}
    onSelect={onSelect}
    className="mb-2 items-start gap-3 border border-border/70 bg-card/30 px-3 py-3 last:mb-0 data-[selected=true]:border-primary/50 data-[selected=true]:bg-primary/10 sm:gap-4 sm:px-4"
  >
    <div className="grid size-10 shrink-0 place-items-center rounded-sm border border-border bg-background/60">
      {icon}
    </div>
    <div className="min-w-0 flex-1">
      <span className="block text-sm font-medium text-foreground sm:text-base">
        {option.name}
      </span>
      {option.summary && (
        <span className="mt-0.5 block text-xs tabular-nums text-muted-foreground">
          {option.summary}
        </span>
      )}
      <GearSkillLine
        skills={option.skills ?? []}
        bonuses={option.bonuses ?? []}
        stacked
        className="mt-1.5"
      />
    </div>
    <div className="flex shrink-0 flex-col items-end gap-2">
      {option.slots !== undefined && <SlotPips slots={option.slots} />}
      {isSelected && (
        <span className="flex items-center gap-1 text-xs font-medium text-primary">
          <Check className="size-4" aria-hidden="true" />
          Equipped
        </span>
      )}
    </div>
  </CommandItem>
);
