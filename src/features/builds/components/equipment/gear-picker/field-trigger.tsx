import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { shortArmorName } from "@/features/loadout/lib/utils";
import { cn } from "@/lib/utils";
import { ChevronsUpDown } from "lucide-react";

type FieldTriggerProps = React.ComponentProps<"button"> & {
  icon: React.ReactNode;
  /** Selected name, or `undefined` to show the placeholder. */
  selectedName?: string;
  placeholder: string;
};

/** Default input-sized trigger for the item search, used by decoration slots. */
export const FieldTrigger = ({
  icon,
  selectedName,
  placeholder,
  className,
  ...buttonProps
}: FieldTriggerProps) => (
  <Button
    variant="outline"
    type="button"
    className={cn(
      "h-10 w-full min-w-0 justify-start gap-2 rounded-sm bg-background/70 px-3 text-left font-normal hover:border-primary/50",
      className,
    )}
    {...buttonProps}
  >
    {icon}
    <Typography
      as="span"
      className={cn(
        "min-w-0 flex-1 truncate",
        !selectedName && "text-muted-foreground",
      )}
    >
      {shortArmorName(selectedName ?? placeholder)}
    </Typography>
    <ChevronsUpDown
      className="size-3.5 shrink-0 text-muted-foreground"
      aria-hidden="true"
    />
  </Button>
);
