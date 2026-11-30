import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import type { CatalogWeaponLike } from "@/features/damage";
import { cn } from "@/lib/utils";
import { ChevronRight, Crosshair } from "lucide-react";
import { liveEfrText } from "../lib/efr-format";
import type { HunterStatusSkill } from "@/features/builds/lib/status/hunter-status";
import type { DamageSettings } from "../hooks/use-damage-settings";
import { useEfrResult } from "../hooks/use-efr-result";
import { useEfrTarget } from "../hooks/use-efr-target";

type LiveEfrLineProps = Omit<
  React.ComponentProps<typeof Button>,
  "children"
> & {
  weapon: CatalogWeaponLike;
  skills: HunterStatusSkill[];
  settings: DamageSettings;
};

/**
 * One live number while building: damage per hit against the remembered
 * target, recomputed on every gear change. It is the trigger for the full
 * simulation, so it forwards the dialog trigger's props. Fixed height in every
 * state, so swapping gear never moves the panel.
 */
export const LiveEfrLine = ({
  weapon,
  skills,
  settings,
  className,
  ...buttonProps
}: LiveEfrLineProps) => {
  const target = useEfrTarget();
  const { adapted, result } = useEfrResult({
    weapon,
    skills,
    target,
    uptimes: settings.uptimes,
    sharpness: settings.sharpness,
  });

  const { label, value } = liveEfrText({
    target,
    isModelled: !adapted || adapted.ok,
    total: result?.total ?? null,
  });

  return (
    <Button
      type="button"
      variant="ghost"
      className={cn(
        "h-14 w-full justify-start gap-3 rounded-sm border border-primary/25 bg-primary/[.06] px-3 text-left font-normal hover:bg-primary/10",
        className,
      )}
      {...buttonProps}
    >
      <Crosshair className="size-4 shrink-0 text-primary" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <Typography
          as="span"
          className="block truncate text-xs text-muted-foreground"
        >
          {label}
        </Typography>
        <Typography
          as="span"
          className="block text-[11px] text-muted-foreground/80"
        >
          {value
            ? "At 100 MV · open the full simulation"
            : "Open the damage simulation"}
        </Typography>
      </span>
      {value && (
        <Typography
          as="span"
          aria-live="polite"
          className="font-display text-2xl font-semibold tabular-nums text-primary"
        >
          {value}
        </Typography>
      )}
      <ChevronRight
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
    </Button>
  );
};
