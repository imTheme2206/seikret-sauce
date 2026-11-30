import { DecorationSlotIcon } from "@/components/gear/decoration-slot-icon";
import { SEGMENT_ITEM_CLASS } from "@/components/form/segment-styles";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { SLOT_SIZES } from "../../lib/talisman-form";
import type { TalismanSlot } from "../../types";

type SlotRowProps = {
  index: number;
  slot: TalismanSlot;
  onChange: (patch: Partial<TalismanSlot>) => void;
  onRemove: () => void;
};

/** One decoration slot: armor or weapon (first slot only), then its level. */
export const SlotRow = ({ index, slot, onChange, onRemove }: SlotRowProps) => (
  <div
    role="group"
    aria-label={`Slot ${index + 1}`}
    className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-sm border border-border bg-background/30 p-3"
  >
    <ToggleGroup
      type="single"
      value={slot.type}
      aria-label={`Slot ${index + 1} type`}
      // Radix allows clearing the active item; keep a type selected.
      onValueChange={(type) =>
        type && onChange({ type: type as TalismanSlot["type"] })
      }
      className="gap-1"
    >
      <ToggleGroupItem value="armor" className={SEGMENT_ITEM_CLASS}>
        Armor
      </ToggleGroupItem>
      {/* Only the first slot may be a weapon slot. */}
      {index === 0 && (
        <ToggleGroupItem value="weapon" className={SEGMENT_ITEM_CLASS}>
          Weapon
        </ToggleGroupItem>
      )}
    </ToggleGroup>

    <ToggleGroup
      type="single"
      value={String(slot.size)}
      aria-label={`Slot ${index + 1} level`}
      onValueChange={(size) => size && onChange({ size: Number(size) })}
      className="gap-1"
    >
      {SLOT_SIZES.map((size) => (
        <ToggleGroupItem
          key={size}
          value={String(size)}
          aria-label={`Level ${size}`}
          title={`Level ${size} slot`}
          className={cn(SEGMENT_ITEM_CLASS, "px-1")}
        >
          <DecorationSlotIcon level={size} size={20} decorative />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>

    <Button
      variant="ghost"
      size="icon-sm"
      type="button"
      aria-label={`Remove slot ${index + 1}`}
      title="Remove slot"
      onClick={onRemove}
      className="ml-auto text-muted-foreground hover:text-destructive"
    >
      <X />
    </Button>
  </div>
);
