import { SlotIcon } from "@/components/gear/slot-icon";
import { POSITION_LABELS, rarityColor } from "@/lib/game/mh-wilds";
import { POSITION_KEYS } from "../../config";
import type { BuildSnapshot } from "../../types";
import { slotSizes } from "../../lib/utils";
import { DecorationChips } from "../gear/decoration-chips";
import { EquipmentCell } from "../gear/equipment-cell";
import { EquippedWeaponCell } from "../gear/equipped-weapon-row";

type BuildEquipmentGridProps = {
  positions: BuildSnapshot["positions"];
};

/** Weapon plus the six gear positions as a dense two-column grid of cells. */
export const BuildEquipmentGrid = ({ positions }: BuildEquipmentGridProps) => (
  <div className="grid gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-2">
    <EquippedWeaponCell weapon={positions.weapon} />
    {POSITION_KEYS.map((position) => {
      const piece = positions[position];
      const rarity = piece && "rarity" in piece ? piece.rarity : undefined;

      return (
        <EquipmentCell
          key={position}
          icon={
            <SlotIcon
              position={position}
              color={rarityColor(rarity ?? 0)}
              size={18}
            />
          }
          caption={POSITION_LABELS[position]}
          name={piece?.name}
        >
          {piece && (
            <DecorationChips
              decorations={piece.decorations}
              sockets={slotSizes(piece.slots)}
              variant="inline"
              className="mt-2"
            />
          )}
        </EquipmentCell>
      );
    })}
  </div>
);
