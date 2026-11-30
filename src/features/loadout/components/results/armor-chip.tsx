import { SlotIcon } from "@/components/gear/slot-icon";
import { Typography } from "@/components/ui/typography";
import { EQUIPMENT_POSITIONS, rarityColor } from "@/lib/game/mh-wilds";
import { shortArmorName } from "../../lib/utils";

type ArmorChipProps = {
  piece: string;
  slotIndex: number;
  /** Index-aligned rarity from the result. 0 = no rarity (talisman slot). */
  rarity?: number;
};

/** Compact armour-piece summary with a slot glyph, shortened name and rarity. */
export const ArmorChip = ({ piece, slotIndex, rarity }: ArmorChipProps) => {
  const color = rarityColor(rarity ?? 0);
  const position = EQUIPMENT_POSITIONS[slotIndex] ?? "head";

  return (
    // Dividers sit between columns only: every 3rd chip starts a new row on phones.
    <div className="relative flex min-w-0 flex-col items-center justify-start gap-1.5 overflow-hidden border-l border-border/60 px-2 py-1 max-sm:nth-[3n+1]:border-l-0 sm:first:border-l-0">
      <SlotIcon position={position} color={color} size={28} />
      <Typography
        as="span"
        className="line-clamp-2 min-h-[2lh] w-full break-words text-center text-xs leading-tight text-foreground"
        title={piece}
      >
        {shortArmorName(piece)}
      </Typography>
    </div>
  );
};
