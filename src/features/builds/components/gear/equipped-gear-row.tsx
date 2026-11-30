import { SlotIcon } from "@/components/gear/slot-icon";
import { Typography } from "@/components/ui/typography";
import { POSITION_LABELS, rarityColor } from "@/lib/game/mh-wilds";
import { CircleSlash } from "lucide-react";
import type { PositionKey, SnapshotPositions } from "../../types";
import { slotSizes } from "../../lib/utils";
import { DecorationChips } from "./decoration-chips";
import { GearSkillLine } from "./gear-skill-line";
import { HunterPanel } from "@/components/layout/hunter-panel";
import { RarityPips } from "@/components/gear/rarity-pips";
import { RowIdentityCell } from "./row-identity-cell";
import { SlotPips } from "@/components/gear/slot-pips";

type EquippedGearRowProps = {
  position: PositionKey;
  piece: SnapshotPositions[PositionKey];
};

/** Read-only counterpart of the editor row, rendered from a saved snapshot. */
export const EquippedGearRow = ({ position, piece }: EquippedGearRowProps) => {
  const rarity = piece && "rarity" in piece ? piece.rarity : undefined;
  const sockets = piece ? slotSizes(piece.slots) : [];

  return (
    <HunterPanel className="grid min-h-28 sm:grid-cols-[145px_1fr]">
      <RowIdentityCell
        icon={
          <SlotIcon
            position={position}
            color={rarityColor(rarity ?? 0)}
            size={20}
          />
        }
        caption="Equipped"
        label={POSITION_LABELS[position]}
      />

      {piece ? (
        <div className="grid gap-4 p-4 md:grid-cols-[1fr_auto]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <Typography as="h3" className="font-medium">
                {piece.name}
              </Typography>
              {rarity !== undefined && <RarityPips value={rarity} />}
            </div>
            <GearSkillLine
              skills={piece.skills}
              bonuses={piece.bonuses}
              className="mt-2"
            />
            <DecorationChips
              decorations={piece.decorations}
              sockets={sockets}
              className="mt-3"
            />
          </div>
          <SlotPips slots={sockets} />
        </div>
      ) : (
        <Typography
          as="div"
          className="flex items-center justify-center gap-2 p-4 text-xs uppercase tracking-[.16em] text-muted-foreground sm:justify-start"
        >
          <CircleSlash className="size-3.5" aria-hidden="true" /> Empty
        </Typography>
      )}
    </HunterPanel>
  );
};
