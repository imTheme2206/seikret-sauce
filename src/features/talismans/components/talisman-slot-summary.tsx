import { DecorationSlotIcon } from "@/components/gear/decoration-slot-icon";
import { Typography } from "@/components/ui/typography";
import type { TalismanSlot } from "../types";

const SLOT_TYPES = ["weapon", "armor"] as const;

/** Decoration slots as in-game sockets, weapon slots first and labelled by type. */
export const TalismanSlotSummary = ({ slots }: { slots: TalismanSlot[] }) => {
  if (slots.length === 0) {
    return (
      <Typography className="text-xs text-muted-foreground">
        No decoration slots
      </Typography>
    );
  }

  const groups = SLOT_TYPES.map((type) => ({
    type,
    slots: slots.filter((slot) => slot.type === type),
  })).filter((group) => group.slots.length > 0);

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {groups.map((group) => (
        <div key={group.type} className="flex items-center gap-1.5">
          <Typography as="span" className="text-xs text-muted-foreground">
            {group.type === "weapon" ? "Weapon" : "Armor"}
          </Typography>
          {group.slots.map((slot, i) => (
            <span key={i} title={`Level ${slot.size} ${group.type} slot`}>
              <DecorationSlotIcon level={slot.size} size={20} />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
};
