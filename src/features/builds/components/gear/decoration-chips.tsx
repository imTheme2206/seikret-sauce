import { DecorationSlotIcon } from "@/components/gear/decoration-slot-icon";
import { decorationColor } from "@/lib/game/decoration-sprite";
import { cn } from "@/lib/utils";

type SeatedDecoration = {
  slotIndex: number;
  decorationId: string;
  slotSize: number;
  name: string;
};

type DecorationChipsProps = {
  decorations: SeatedDecoration[];
  /** Socket level per slot index, so each jewel is drawn in its actual socket. */
  sockets: number[];
  /** `chip` frames each jewel (detail rows); `inline` packs them tight (cards). */
  variant?: "chip" | "inline";
  className?: string;
};

/** The jewels seated in a piece, each in its socket and in its in-game colour. */
export const DecorationChips = ({
  decorations,
  sockets,
  variant = "chip",
  className,
}: DecorationChipsProps) => {
  if (decorations.length === 0) return null;

  return (
    <ul
      aria-label="Decorations"
      className={cn(
        "flex flex-wrap",
        variant === "chip" ? "gap-2" : "gap-x-3 gap-y-1",
        className,
      )}
    >
      {decorations.map((decoration) => (
        <li
          key={`${decoration.slotIndex}-${decoration.decorationId}`}
          className={cn(
            "flex min-w-0 items-center text-xs text-foreground/85",
            variant === "chip"
              ? "gap-1.5 rounded-sm border border-border bg-background/40 py-0.5 pl-1 pr-2"
              : "gap-1",
          )}
        >
          <DecorationSlotIcon
            level={sockets[decoration.slotIndex] ?? decoration.slotSize}
            jewel={{
              level: decoration.slotSize,
              color: decorationColor(decoration.name),
            }}
            size={18}
            decorative
          />
          <span className="truncate">{decoration.name}</span>
        </li>
      ))}
    </ul>
  );
};
