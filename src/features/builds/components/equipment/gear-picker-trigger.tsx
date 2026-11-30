import { IconTile } from "@/components/gear/icon-tile";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import { RarityPips } from "@/components/gear/rarity-pips";

type GearPickerTriggerProps = React.ComponentProps<"button"> & {
  icon: React.ReactNode;
  /** Small line above the name, e.g. "Head equipment". */
  caption?: string;
  /** Equipped name, or `undefined` while the slot is empty. */
  name?: string;
  emptyLabel: string;
  /** Visible call to action, e.g. "Change weapon" or "Browse equipment". */
  actionLabel: string;
  rarity?: number;
  /** Extra detail under the rarity, e.g. the piece's slots. */
  children?: React.ReactNode;
};

/**
 * Full-area trigger that opens the item search for an equipment row. It shows
 * what is equipped and says plainly what clicking does.
 */
export const GearPickerTrigger = ({
  icon,
  caption,
  name,
  emptyLabel,
  actionLabel,
  rarity,
  children,
  className,
  ...buttonProps
}: GearPickerTriggerProps) => (
  <Button
    type="button"
    variant="ghost"
    className={cn(
      "h-auto min-h-24 w-full items-start justify-start gap-3 whitespace-normal rounded-none p-4 text-left font-normal hover:bg-accent/60 focus-visible:ring-inset",
      className,
    )}
    {...buttonProps}
  >
    <IconTile>{icon}</IconTile>
    <span className="min-w-0 flex-1">
      {caption && (
        <Typography as="span" className="block text-xs text-muted-foreground">
          {caption}
        </Typography>
      )}
      <Typography
        as="span"
        className={cn(
          "block break-words text-sm font-semibold leading-snug",
          caption && "mt-1",
          name ? "text-foreground" : "text-muted-foreground",
        )}
      >
        {name ?? emptyLabel}
      </Typography>
      {rarity !== undefined && (
        <span className="mt-2 block">
          <RarityPips value={rarity} />
        </span>
      )}
      {children}
      <span className="mt-3 flex items-center gap-1.5 text-xs font-medium text-primary">
        <Search className="size-3.5" aria-hidden="true" />
        {actionLabel}
      </span>
    </span>
  </Button>
);
