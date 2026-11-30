import { IconTile } from "@/components/gear/icon-tile";
import { Typography } from "@/components/ui/typography";

type RowIdentityCellProps = {
  /** Glyph inside the tile: the position, weapon kind or a fallback icon. */
  icon: React.ReactNode;
  /** Small line above the label, e.g. "Equip" or "Equipped". */
  caption: string;
  label: string;
};

/**
 * Left-hand identity cell of an equipment row — weapon, armor piece or bonus
 * pair — so every row in a build reads with the same rhythm.
 */
export const RowIdentityCell = ({
  icon,
  caption,
  label,
}: RowIdentityCellProps) => (
  <div className="flex items-center gap-3 border-b border-border bg-secondary/40 p-4 sm:border-b-0 sm:border-r">
    <IconTile>{icon}</IconTile>
    <div className="min-w-0">
      <Typography
        as="div"
        className="text-[11px] uppercase tracking-[.2em] text-muted-foreground"
      >
        {caption}
      </Typography>
      <Typography as="div" className="truncate font-semibold">
        {label}
      </Typography>
    </div>
  </div>
);
