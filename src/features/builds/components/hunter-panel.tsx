import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type HunterPanelProps = React.ComponentProps<typeof Card>;

/**
 * The feature's panel surface. Built on the shared shadcn `Card`, styled to
 * match the loadout optimizer's `ResultCard` (quiet border, no
 * drop shadow) so build cards and result cards read as one system.
 */
export const HunterPanel = ({ className, ...props }: HunterPanelProps) => (
  <Card
    className={cn(
      "overflow-hidden rounded-sm border-border bg-card shadow-none",
      className,
    )}
    {...props}
  />
);
