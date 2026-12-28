import { IconTile } from "@/components/gear/icon-tile";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

type EquipmentCellProps = React.PropsWithChildren<{
  icon: React.ReactNode;
  caption: string;
  /** Equipped name; `undefined` renders the slot as empty. */
  name?: string;
  /** Wrap `name` when it is a sentence that must be read whole. */
  wrapName?: boolean;
  className?: string;
}>;

/** One slot in a build card's equipment grid: glyph, slot name, piece and jewels. */
export const EquipmentCell = ({
  icon,
  caption,
  name,
  wrapName = false,
  className,
  children,
}: EquipmentCellProps) => (
  <div className={cn("flex min-h-24 gap-3 bg-card p-3", className)}>
    <IconTile size="sm">{icon}</IconTile>
    <div className="min-w-0 flex-1">
      <Typography
        as="div"
        className="text-[11px] uppercase tracking-[.18em] text-muted-foreground"
      >
        {caption}
      </Typography>
      <Typography
        as="div"
        className={cn(
          "mt-0.5 text-sm font-medium",
          !wrapName && "truncate",
          !name && "text-muted-foreground",
        )}
        title={name}
      >
        {name ?? "Empty"}
      </Typography>
      {children}
    </div>
  </div>
);
